using Cryptanio;
using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Collections.Specialized;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Text.Json;
using System.Threading;
using System.Threading.Tasks;

static class CryptanioTests
{
    private const string Secret = "fixture-key-123";
    private const string Key = "example_order_0001";
    private const string Id = "id /?&雪";
    private const string Encoded = "id%20%2F%3F%26%E9%9B%AA";
    private const string Amount = "12345678901234567890.000000000000000001";
    private const string Project = "90071992547409931234";
    private const string Ok = "{\"id\":\"" + Project + "\",\"amount\":\"" + Amount + "\"}";
    private const string Sse = "event: payment\ndata: {\"amount\":\"0.01\"}\n\n";
    private const string Error = "{\"error\":{\"code\":\"test_error\",\"message\":\"Unexpected " + Secret + "\"}}";
    private record Call(string Line, NameValueCollection Headers, string Body);
    private record Reply(int Status, string Data, string Type = "application/json", int Delay = 0);
    private static readonly ConcurrentQueue<Call> Calls = new();
    private static volatile Reply reply = new(200, Ok);
    private static int count;

    public static async Task Main()
    {
        int port;
        using (var reserve = new TcpListener(IPAddress.Loopback, 0))
        {
            reserve.Start();
            port = ((IPEndPoint)reserve.LocalEndpoint).Port;
        }
        string origin = $"http://127.0.0.1:{port}";
        using var server = new HttpListener();
        server.Prefixes.Add(origin + "/");
        server.Start();
        var worker = ServeAsync(server);
        try { await TestAsync(origin); }
        finally
        {
            server.Stop();
            await worker;
        }
        Console.WriteLine("C#: 17 operations and error cases passed on localhost.");
    }

    private static async Task ServeAsync(HttpListener server)
    {
        while (server.IsListening)
        {
            try
            {
                var context = await server.GetContextAsync();
                var request = context.Request;
                var r = reply;
                Interlocked.Increment(ref count);
                using var reader = new StreamReader(request.InputStream, Encoding.UTF8);
                Calls.Enqueue(new Call(request.HttpMethod + " " + request.RawUrl, request.Headers, await reader.ReadToEndAsync()));
                using var response = context.Response;
                response.StatusCode = r.Status;
                response.ContentType = r.Type;
                response.AddHeader("Retry-After", "17");
                if (r.Status == 302) response.RedirectLocation = "/v1/chains";
                var bytes = Encoding.UTF8.GetBytes(r.Data);
                response.ContentLength64 = bytes.Length;
                if (r.Delay > 0)
                {
                    await response.OutputStream.WriteAsync(bytes.AsMemory(0, 1));
                    await Task.Delay(r.Delay);
                    await response.OutputStream.WriteAsync(bytes.AsMemory(1));
                }
                else if (bytes.Length != 0) await response.OutputStream.WriteAsync(bytes);
            }
            catch (Exception e) when (e is IOException or HttpListenerException or ObjectDisposedException)
            {
                // A timed-out reader or a rejected oversized body can close the socket first.
                if (!server.IsListening) return;
            }
        }
    }

    private static void Assert(bool value, string reason)
    {
        if (!value) throw new Exception(reason);
    }

    private static Call Next() => Calls.TryDequeue(out var call) ? call : throw new Exception("No request");

    private static async Task Invalid(Func<Task> run)
    {
        try { await run(); throw new Exception("Accepted invalid input"); }
        catch (ArgumentException) {}
    }

    private static async Task Fails(int status, string code, Func<Task> run)
    {
        try { await run(); throw new Exception("Expected API failure"); }
        catch (ApiException e)
        {
            Assert(e.Status == status && e.Code == code, $"Wrong error {e.Status} {e.Code}");
            Assert(!e.Message.Contains(Secret) && e.RetryAfter == "17", "Unsafe error or missing Retry-After");
        }
        Next();
    }

    private static async Task Verify(string line, Task<JsonElement?> task)
    {
        var data = await task ?? throw new Exception("Empty response");
        Assert(data.GetProperty("id").GetString() == Project && data.GetProperty("amount").GetString() == Amount, "Lost precision");
        var call = Next();
        Assert(line == call.Line, "Unexpected method or target " + call.Line);
        bool auth = !line.EndsWith("/health") && !line.EndsWith("/chains");
        Assert(call.Headers["Authorization"] == (auth ? "Bearer " + Secret : null), "Authorization");
        Assert(call.Headers["Accept"] == "application/json", "Accept");
        bool key = line is "POST /v1/invoices" or "POST /v1/simulate";
        Assert(call.Headers["Idempotency-Key"] == (key ? Key : null), "Idempotency-Key");
        if (line.StartsWith("POST ") && !line.EndsWith("/cancel"))
        {
            Assert(call.Headers["Content-Type"] == "application/json", "Content-Type");
            var body = JsonSerializer.Deserialize<JsonElement>(call.Body);
            string field = line.EndsWith("endpoints") ? "url" : line.EndsWith("simulate") ? "invoice_id" :
                line.EndsWith("watches") ? "address" : "amount";
            Assert(body.TryGetProperty(field, out var value) && (field != "amount" || value.GetString() == Amount), "JSON body");
        }
        else Assert(call.Body.Length == 0, "Unexpected body");
    }

    private static async Task<string> ReadEvents(CryptanioClient api)
    {
        using var bytes = new MemoryStream();
        await foreach (var chunk in api.StreamEventsAsync()) bytes.Write(chunk);
        return Encoding.UTF8.GetString(bytes.ToArray());
    }

    private static async Task TestAsync(string origin)
    {
        var api = new CryptanioClient(Secret, origin + "/", TimeSpan.FromSeconds(5));
        var anonymous = new CryptanioClient("", origin);
        static Dictionary<string, object?> Filter(string name, object value) => new() { [name] = value };
        foreach (string bad in new[] { "http://example.org", "https://u:p@example.org", "https://example.org/v1",
            "https://example.org?", "https://example.org#f", "ftp://localhost", "https://example.org:65536", origin + "/x/.." })
            await Invalid(() => Task.FromResult(new CryptanioClient(Secret, bad)));
        await Invalid(() => Task.FromResult(new CryptanioClient("key\r\nInjected: 1")));
        await Invalid(() => Task.FromResult(new CryptanioClient(Secret, origin, TimeSpan.Zero)));
        await Invalid(() => Task.FromResult(new CryptanioClient(Secret, origin, TimeSpan.FromSeconds(301))));
        foreach (string id in new[] { "", " ", ".", ".." }) await Invalid(() => api.GetWatchAsync(id));
        await Invalid(() => anonymous.ListEndpointsAsync());
        await Invalid(() => api.ListEventsAsync(Filter("fake", "1")));
        await Invalid(() => api.ListInvoicesAsync(Filter("limit", 201)));
        await Invalid(() => api.ListPaymentsAsync(Filter("project", 42)));
        await Invalid(() => api.CreateInvoiceAsync(new { amount = 1.1 }, Key));
        await Invalid(() => api.CreateInvoiceAsync(new { }, "short"));
        await Invalid(() => api.SimulateAsync(new { }, "bad_key_________\n"));
        await Invalid(() => api.CreateWatchAsync(null!));
        await Invalid(() => api.CreateEndpointAsync(new[] { 1 }));
        try { await api.GetHealthAsync(new CancellationToken(true)); throw new Exception("Ignored cancellation"); }
        catch (OperationCanceledException) {}
        Assert(count == 0, "Invalid request sent to API");

        await Verify("POST /v1/watches", api.CreateWatchAsync(new { chain = "ethereum", address = Id }));
        await Verify("GET /v1/watches?limit=200", api.ListWatchesAsync(Filter("limit", 200)));
        await Verify("GET /v1/watches/" + Encoded, api.GetWatchAsync(Id));
        await Verify("DELETE /v1/watches/" + Encoded, api.DeleteWatchAsync(Id));
        await Verify("GET /v1/events?before=" + Encoded, api.ListEventsAsync(Filter("before", Id)));
        await Verify("GET /v1/payments?watch_id=1", api.ListPaymentsAsync(Filter("watch_id", "1")));
        await Verify("POST /v1/invoices", api.CreateInvoiceAsync(new { amount = Amount, chain = "ethereum" }, Key));
        await Verify("POST /v1/simulate", api.SimulateAsync(new { invoice_id = Project }, Key));
        await Verify("GET /v1/invoices?status=pending", api.ListInvoicesAsync(Filter("status", "pending")));
        await Verify("GET /v1/invoices/" + Encoded, api.GetInvoiceAsync(Id));
        await Verify("POST /v1/invoices/" + Encoded + "/cancel", api.CancelInvoiceAsync(Id));
        await Verify("POST /v1/endpoints", api.CreateEndpointAsync(new { url = "https://example.org/hook" }));
        await Verify("GET /v1/endpoints", api.ListEndpointsAsync());
        await Verify("DELETE /v1/endpoints/" + Encoded, api.DeleteEndpointAsync(Id));
        await Verify("GET /v1/health", api.GetHealthAsync());
        await Verify("GET /v1/chains", api.ListChainsAsync());
        reply = new(200, Sse, "text/event-stream; charset=utf-8");
        Assert(await ReadEvents(api) == Sse, "SSE bytes");
        var sse = Next();
        Assert(sse.Line == "GET /v1/stream" && sse.Headers["Accept"] == "text/event-stream"
            && sse.Headers["Authorization"] == "Bearer " + Secret, "SSE headers");
        Assert(count == 17, "Expected 17 requests");

        reply = new(200, Ok);
        await Verify("GET /v1/health", anonymous.GetHealthAsync());
        await Verify("GET /v1/chains", anonymous.ListChainsAsync());
        await Fails(200, "unreadable_response", () => ReadEvents(api));
        foreach (var status in new[] { 302, 409, 429 })
        {
            reply = new(status, Error);
            await Fails(status, status == 302 ? "redirect_not_followed" : "test_error",
                () => api.CreateInvoiceAsync(new { amount = "1" }, Key));
        }
        reply = new(200, "{unquoted:true}");
        await Fails(200, "unreadable_response", () => api.GetHealthAsync());
        reply = new(200, new string(' ', 8 * 1024 * 1024 + 1));
        await Fails(200, "response_too_large", () => api.GetHealthAsync());
        reply = new(204, "");
        Assert(await api.DeleteEndpointAsync("123") == null, "Expected empty 204");
        Next();
        var shortLived = new CryptanioClient(Secret, origin, TimeSpan.FromMilliseconds(300));
        reply = new(200, Ok, Delay: 450);
        await Fails(200, "timeout", () => shortLived.CreateInvoiceAsync(new { amount = "1" }, Key));
        reply = new(200, Sse, "text/event-stream", 450);
        await Fails(200, "timeout", () => ReadEvents(shortLived));
        Assert(Calls.IsEmpty, "Unexpected retry or redirect");
    }
}
