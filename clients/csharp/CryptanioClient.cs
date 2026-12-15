using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Runtime.CompilerServices;
using System.Text.Json;
using System.Text.RegularExpressions;
using System.Text.Unicode;
using System.Threading;
using System.Threading.Tasks;

namespace Cryptanio;

public sealed class ApiException : Exception
{
    public int Status { get; }
    public string Code { get; }
    public string? RetryAfter { get; }

    internal ApiException(int status, string code, string message, string? retryAfter = null) : base(message)
    {
        Status = status;
        Code = code;
        RetryAfter = retryAfter;
    }
}

/// <summary>Server-side Cryptanio REST v1 client for .NET 10.</summary>
public sealed class CryptanioClient
{
    private const int MaxJson = 8 * 1024 * 1024;
    private static readonly string[] WatchFilters = ["project", "chain", "limit", "before"];
    private static readonly string[] EventFilters = ["project", "watch_id", "chain", "type", "address", "tx_id", "limit", "before"];
    private static readonly string[] InvoiceFilters = ["project", "chain", "status", "limit", "before"];
    private static readonly HttpClient Http = new(new SocketsHttpHandler
    {
        AllowAutoRedirect = false,
        UseCookies = false,
        PooledConnectionLifetime = TimeSpan.Zero
    }) { Timeout = Timeout.InfiniteTimeSpan };

    private readonly string apiKey;
    private readonly Uri baseUri;
    private readonly TimeSpan timeout;

    public CryptanioClient(string apiKey = "", string origin = "https://api.cryptanio.com", TimeSpan? timeout = null)
    {
        if (apiKey is null || apiKey.Any(c => c < '!' || c > '~'))
            throw new ArgumentException("The API key must use printable ASCII without spaces.");
        this.timeout = timeout ?? TimeSpan.FromSeconds(30);
        if (this.timeout < TimeSpan.FromMilliseconds(1) || this.timeout > TimeSpan.FromMinutes(5))
            throw new ArgumentOutOfRangeException(nameof(timeout), "Use a timeout from 1 ms to 300 seconds.");
        if (!Uri.TryCreate(origin, UriKind.Absolute, out var uri) || !uri.IsWellFormedOriginalString()
            || !Regex.IsMatch(origin, @"\Ahttps?://[^/?#@\\\s]+/?\z", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)
            || uri.Host.Length == 0 || uri.Port <= 0 || uri.UserInfo.Length > 0
            || (uri.Scheme != "https" && !(uri.Scheme == "http" && uri.Host is "localhost" or "127.0.0.1" or "[::1]")))
            throw new ArgumentException("Use an HTTPS origin without credentials, path, query or fragment.");
        this.apiKey = apiKey;
        baseUri = new Uri(uri, "/v1/");
    }

    public Task<JsonElement?> CreateWatchAsync(object body, CancellationToken ct = default)
        => RequestAsync(HttpMethod.Post, "watches", ct, body);
    public Task<JsonElement?> ListWatchesAsync(IReadOnlyDictionary<string, object?>? filters = null, CancellationToken ct = default)
        => RequestAsync(HttpMethod.Get, "watches" + Query(filters, WatchFilters), ct);
    public Task<JsonElement?> GetWatchAsync(string id, CancellationToken ct = default)
        => RequestAsync(HttpMethod.Get, "watches/" + Id(id), ct);
    public Task<JsonElement?> DeleteWatchAsync(string id, CancellationToken ct = default)
        => RequestAsync(HttpMethod.Delete, "watches/" + Id(id), ct);
    public Task<JsonElement?> ListEventsAsync(IReadOnlyDictionary<string, object?>? filters = null, CancellationToken ct = default)
        => RequestAsync(HttpMethod.Get, "events" + Query(filters, EventFilters), ct);
    public Task<JsonElement?> ListPaymentsAsync(IReadOnlyDictionary<string, object?>? filters = null, CancellationToken ct = default)
        => RequestAsync(HttpMethod.Get, "payments" + Query(filters, EventFilters), ct);
    public Task<JsonElement?> CreateInvoiceAsync(object body, string idempotencyKey, CancellationToken ct = default)
        => RequestAsync(HttpMethod.Post, "invoices", ct, body, OperationKey(idempotencyKey));
    public Task<JsonElement?> SimulateAsync(object body, string idempotencyKey, CancellationToken ct = default)
        => RequestAsync(HttpMethod.Post, "simulate", ct, body, OperationKey(idempotencyKey));
    public Task<JsonElement?> ListInvoicesAsync(IReadOnlyDictionary<string, object?>? filters = null, CancellationToken ct = default)
        => RequestAsync(HttpMethod.Get, "invoices" + Query(filters, InvoiceFilters), ct);
    public Task<JsonElement?> GetInvoiceAsync(string id, CancellationToken ct = default)
        => RequestAsync(HttpMethod.Get, "invoices/" + Id(id), ct);
    public Task<JsonElement?> CancelInvoiceAsync(string id, CancellationToken ct = default)
        => RequestAsync(HttpMethod.Post, "invoices/" + Id(id) + "/cancel", ct);
    public Task<JsonElement?> CreateEndpointAsync(object body, CancellationToken ct = default)
        => RequestAsync(HttpMethod.Post, "endpoints", ct, body);
    public Task<JsonElement?> ListEndpointsAsync(CancellationToken ct = default)
        => RequestAsync(HttpMethod.Get, "endpoints", ct);
    public Task<JsonElement?> DeleteEndpointAsync(string id, CancellationToken ct = default)
        => RequestAsync(HttpMethod.Delete, "endpoints/" + Id(id), ct);
    public Task<JsonElement?> GetHealthAsync(CancellationToken ct = default)
        => RequestAsync(HttpMethod.Get, "health", ct);
    public Task<JsonElement?> ListChainsAsync(CancellationToken ct = default)
        => RequestAsync(HttpMethod.Get, "chains", ct);

    /// <summary>Raw SSE bytes. Chunks may split an event. No automatic reconnect or replay.</summary>
    public async IAsyncEnumerable<byte[]> StreamEventsAsync([EnumeratorCancellation] CancellationToken ct = default)
    {
        using var deadline = Deadline(ct);
        using var response = await SendAsync(HttpMethod.Get, "stream", null, null, ct, deadline.Token).ConfigureAwait(false);
        if (!response.IsSuccessStatusCode)
            await ParseAsync(response, ct, deadline.Token).ConfigureAwait(false);
        if (!string.Equals(response.Content.Headers.ContentType?.MediaType, "text/event-stream", StringComparison.OrdinalIgnoreCase))
            throw Failure(response, "unreadable_response", "Expected an event stream.");

        using var input = await response.Content.ReadAsStreamAsync(deadline.Token).ConfigureAwait(false);
        var chunk = new byte[8192];
        while (true)
        {
            int count = await ReadAsync(response, input, chunk, ct, deadline.Token).ConfigureAwait(false);
            if (count == 0) yield break;
            yield return chunk[..count];
        }
    }

    private static string OperationKey(string key)
    {
        if (key is null || !Regex.IsMatch(key, @"\A[A-Za-z0-9_-]{16,80}\z"))
            throw new ArgumentException("Use 16 to 80 ASCII letters, digits, hyphens or underscores for the operation key.");
        return key;
    }

    private static string Id(string id)
    {
        if (string.IsNullOrWhiteSpace(id) || id is "." or "..")
            throw new ArgumentException("Expected a non-empty resource ID other than a dot segment.");
        return Uri.EscapeDataString(id);
    }

    private static string Query(IReadOnlyDictionary<string, object?>? filters, string[] allowed)
    {
        if (filters is null) return "";
        var pairs = new List<string>();
        foreach (var (name, value) in filters)
        {
            if (!allowed.Contains(name)) throw new ArgumentException("Unknown list filter.");
            if (value is null) continue;
            if (name == "limit")
            {
                if (value is not int limit || limit < 1 || limit > 200)
                    throw new ArgumentException("Limit must be an integer between 1 and 200.");
                pairs.Add("limit=" + limit.ToString(CultureInfo.InvariantCulture));
            }
            else if (value is string text) pairs.Add(name + "=" + Uri.EscapeDataString(text));
            else throw new ArgumentException("Expected a string filter.");
        }
        return pairs.Count == 0 ? "" : "?" + string.Join("&", pairs);
    }

    private CancellationTokenSource Deadline(CancellationToken ct)
    {
        var deadline = CancellationTokenSource.CreateLinkedTokenSource(ct);
        deadline.CancelAfter(timeout);
        return deadline;
    }

    private async Task<JsonElement?> RequestAsync(HttpMethod method, string path, CancellationToken ct,
        object? body = null, string? key = null)
    {
        using var deadline = Deadline(ct);
        using var response = await SendAsync(method, path, body, key, ct, deadline.Token).ConfigureAwait(false);
        return await ParseAsync(response, ct, deadline.Token).ConfigureAwait(false);
    }

    private async Task<HttpResponseMessage> SendAsync(HttpMethod method, string path, object? body,
        string? key, CancellationToken ct, CancellationToken deadline)
    {
        using var request = new HttpRequestMessage(method, new Uri(baseUri, path));
        request.Headers.Accept.ParseAdd(path == "stream" ? "text/event-stream" : "application/json");
        if (path is not ("health" or "chains"))
        {
            if (apiKey.Length == 0) throw new ArgumentException("This operation requires an API key.");
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
        }
        if (key is not null) request.Headers.Add("Idempotency-Key", key);
        if (method == HttpMethod.Post && !path.EndsWith("/cancel", StringComparison.Ordinal))
        {
            var data = JsonSerializer.SerializeToElement(body);
            if (data.ValueKind != JsonValueKind.Object) throw new ArgumentException("Expected a JSON object.");
            foreach (var field in data.EnumerateObject())
                if ((field.Name is "amount" or "invoice_amount" or "amount_raw" or "min_amount" or "tolerance")
                    && field.Value.ValueKind != JsonValueKind.String)
                    throw new ArgumentException("Amounts must be strings.");
            request.Content = new ByteArrayContent(JsonSerializer.SerializeToUtf8Bytes(data));
            request.Content.Headers.ContentType = new MediaTypeHeaderValue("application/json");
        }
        try
        {
            return await Http.SendAsync(request, HttpCompletionOption.ResponseHeadersRead, deadline).ConfigureAwait(false);
        }
        catch (OperationCanceledException) when (!ct.IsCancellationRequested)
        {
            throw new ApiException(0, "timeout", "Request timed out.");
        }
        catch (HttpRequestException)
        {
            throw new ApiException(0, "transport_error", "Unable to reach the API.");
        }
    }

    private ApiException Failure(HttpResponseMessage response, string code, string message)
    {
        string Redact(string text) => apiKey.Length == 0 ? text : text.Replace(apiKey, "[redacted]");
        string? retry = response.Headers.TryGetValues("Retry-After", out var values) ? Redact(string.Join(", ", values)) : null;
        return new ApiException((int)response.StatusCode, Redact(code), Redact(message), retry);
    }

    private async Task<int> ReadAsync(HttpResponseMessage response, Stream input, Memory<byte> chunk,
        CancellationToken ct, CancellationToken deadline)
    {
        try
        {
            deadline.ThrowIfCancellationRequested();
            return await input.ReadAsync(chunk, deadline).ConfigureAwait(false);
        }
        catch (OperationCanceledException) when (!ct.IsCancellationRequested)
        {
            throw Failure(response, "timeout", "Request timed out.");
        }
        catch (Exception ex) when (ex is IOException or HttpRequestException)
        {
            throw Failure(response, "transport_error", "Unable to read the API response.");
        }
    }

    private async Task<JsonElement?> ParseAsync(HttpResponseMessage response, CancellationToken ct, CancellationToken deadline)
    {
        int status = (int)response.StatusCode;
        if (status is >= 300 and < 400) throw Failure(response, "redirect_not_followed", "API redirect refused.");
        if (response.Content.Headers.ContentLength > MaxJson)
            throw Failure(response, "response_too_large", "JSON exceeds 8 MiB.");
        using var input = await response.Content.ReadAsStreamAsync(deadline).ConfigureAwait(false);
        using var bytes = new MemoryStream();
        var chunk = new byte[8192];
        int count;
        while ((count = await ReadAsync(response, input, chunk, ct, deadline).ConfigureAwait(false)) != 0)
        {
            if (bytes.Length + count > MaxJson) throw Failure(response, "response_too_large", "JSON exceeds 8 MiB.");
            bytes.Write(chunk, 0, count);
        }
        if (status == 204 && bytes.Length == 0) return null;

        var payload = bytes.GetBuffer().AsSpan(0, (int)bytes.Length);
        JsonElement data;
        try
        {
            if (!Utf8.IsValid(payload)) throw new JsonException();
            data = JsonSerializer.Deserialize<JsonElement>(payload);
            if (data.ValueKind != JsonValueKind.Object) throw new JsonException();
        }
        catch (JsonException)
        {
            throw Failure(response, "unreadable_response", "Expected a JSON object in UTF-8.");
        }
        if (response.IsSuccessStatusCode) return data;

        data.TryGetProperty("error", out var error);
        string Field(string name, string fallback) => error.ValueKind == JsonValueKind.Object
            && error.TryGetProperty(name, out var field) && field.ValueKind == JsonValueKind.String ? field.GetString()! : fallback;
        throw Failure(response, Field("code", "http_error"), Field("message", "The API request failed."));
    }
}
