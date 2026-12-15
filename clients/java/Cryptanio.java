package com.cryptanio;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.JsonObject;
import com.google.gson.JsonParseException;
import com.google.gson.Strictness;
import java.io.IOException;
import java.io.InputStream;
import java.net.SocketTimeoutException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.HttpTimeoutException;
import java.nio.ByteBuffer;
import java.nio.charset.CharacterCodingException;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Map;
import java.util.Set;
import java.util.StringJoiner;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.ScheduledThreadPoolExecutor;
import java.util.concurrent.TimeUnit;

/** Synchronous Cryptanio REST v1 client for server-side Java 17+ with Gson 2.13.2. */
public final class Cryptanio {
    private static final int MAX_JSON = 8 * 1024 * 1024;
    private static final String DEFAULT_ORIGIN = "https://api.cryptanio.com";
    private static final Set<String> WATCH = Set.of("project", "chain", "limit", "before");
    private static final Set<String> EVENT = Set.of("project", "watch_id", "chain", "type", "address", "tx_id", "limit", "before");
    private static final Set<String> INVOICE = Set.of("project", "chain", "status", "limit", "before");
    private static final Gson JSON = new GsonBuilder().setStrictness(Strictness.STRICT).serializeNulls().create();
    private static final HttpClient HTTP = HttpClient.newBuilder()
        .version(HttpClient.Version.HTTP_1_1).followRedirects(HttpClient.Redirect.NEVER).build();

    public static final class ApiException extends RuntimeException {
        private static final long serialVersionUID = 1L;
        public final int status;
        public final String code;
        public final String retryAfter;

        private ApiException(int status, String code, String message, String retryAfter) {
            super(message);
            this.status = status;
            this.code = code;
            this.retryAfter = retryAfter;
        }
    }

    private final String apiKey;
    private final String origin;
    private final Duration timeout;

    public Cryptanio() { this(""); }
    public Cryptanio(String apiKey) { this(apiKey, DEFAULT_ORIGIN, Duration.ofSeconds(30)); }

    public Cryptanio(String apiKey, String origin, Duration timeout) {
        if (apiKey == null || !apiKey.matches("[!-~]*"))
            throw new IllegalArgumentException("The API key must use printable ASCII without spaces.");
        if (timeout == null || timeout.isZero() || timeout.isNegative() || timeout.compareTo(Duration.ofMinutes(5)) > 0)
            throw new IllegalArgumentException("Timeout must be positive and at most 300 seconds.");
        URI uri;
        try { uri = URI.create(origin); }
        catch (IllegalArgumentException | NullPointerException e) { throw new IllegalArgumentException("Invalid API origin."); }
        String host = uri.getHost();
        boolean local = "localhost".equalsIgnoreCase(host) || "127.0.0.1".equals(host) || "[::1]".equals(host);
        if (host == null || uri.getRawUserInfo() != null || uri.getRawQuery() != null || uri.getRawFragment() != null
            || (!uri.getRawPath().isEmpty() && !uri.getRawPath().equals("/")) || uri.getPort() == 0 || uri.getPort() > 65535
            || !("https".equalsIgnoreCase(uri.getScheme()) || (local && "http".equalsIgnoreCase(uri.getScheme()))))
            throw new IllegalArgumentException("Use an HTTPS origin without credentials, path, query or fragment.");
        this.apiKey = apiKey;
        this.origin = uri.resolve("/v1/").toString();
        this.timeout = timeout;
    }

    public JsonObject createWatch(Map<String, ?> body) { return post("watches", body, null); }
    public JsonObject listWatches(Map<String, ?> filters) { return get("watches" + query(filters, WATCH)); }
    public JsonObject getWatch(String id) { return get("watches/" + id(id)); }
    public JsonObject deleteWatch(String id) { return request("DELETE", "watches/" + id(id)); }
    public JsonObject listEvents(Map<String, ?> filters) { return get("events" + query(filters, EVENT)); }
    public JsonObject listPayments(Map<String, ?> filters) { return get("payments" + query(filters, EVENT)); }
    public JsonObject createInvoice(Map<String, ?> body, String key) { return post("invoices", body, operationKey(key)); }
    public JsonObject simulate(Map<String, ?> body, String key) { return post("simulate", body, operationKey(key)); }
    public JsonObject listInvoices(Map<String, ?> filters) { return get("invoices" + query(filters, INVOICE)); }
    public JsonObject getInvoice(String id) { return get("invoices/" + id(id)); }
    public JsonObject cancelInvoice(String id) { return request("POST", "invoices/" + id(id) + "/cancel"); }
    public JsonObject createEndpoint(Map<String, ?> body) { return post("endpoints", body, null); }
    public JsonObject listEndpoints() { return get("endpoints"); }
    public JsonObject deleteEndpoint(String id) { return request("DELETE", "endpoints/" + id(id)); }
    public JsonObject getHealth() { return get("health"); }
    public JsonObject listChains() { return get("chains"); }

    /** Raw Server-Sent Events. Use try-with-resources. No automatic reconnect or replay. */
    public InputStream streamEvents() {
        var response = send("GET", "stream", null, null);
        if (response.statusCode() < 200 || response.statusCode() >= 300) parse(response);
        String type = response.headers().firstValue("Content-Type").orElse("").split(";", 2)[0].strip();
        if (!type.equalsIgnoreCase("text/event-stream")) {
            try { response.body().close(); } catch (IOException ignored) {}
            throw failure(response, "unreadable_response", "Expected an event stream.");
        }
        return response.body();
    }

    private static String operationKey(String key) {
        if (key == null || !key.matches("[A-Za-z0-9_-]{16,80}"))
            throw new IllegalArgumentException("Use 16 to 80 ASCII letters, digits, hyphens or underscores for the operation key.");
        return key;
    }

    private static String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8).replace("+", "%20");
    }

    private static String id(String value) {
        if (value == null || value.isBlank() || value.equals(".") || value.equals(".."))
            throw new IllegalArgumentException("Expected a non-empty resource ID other than a dot segment.");
        return encode(value);
    }

    private static String query(Map<String, ?> filters, Set<String> allowed) {
        if (filters == null) throw new IllegalArgumentException("Expected filters. Use Map.of() for no filters.");
        var result = new StringJoiner("&", "?", "").setEmptyValue("");
        filters.forEach((name, value) -> {
            if (name == null || !allowed.contains(name)) throw new IllegalArgumentException("Unknown list filter.");
            if (value == null) return;
            if (name.equals("limit")) {
                if (!(value instanceof Integer limit) || limit < 1 || limit > 200)
                    throw new IllegalArgumentException("Limit must be an integer between 1 and 200.");
            } else if (!(value instanceof String)) throw new IllegalArgumentException("Expected a string filter.");
            result.add(name + "=" + encode(value.toString()));
        });
        return result.toString();
    }

    private JsonObject get(String path) { return request("GET", path); }

    private JsonObject request(String method, String path) {
        return parse(send(method, path, null, null));
    }

    private JsonObject post(String path, Map<String, ?> body, String key) {
        if (body == null) throw new IllegalArgumentException("Expected a JSON object.");
        for (String name : Set.of("amount", "invoice_amount", "min_amount", "amount_raw", "tolerance")) {
            if (body.containsKey(name) && !(body.get(name) instanceof String))
                throw new IllegalArgumentException("Amounts must be strings.");
        }
        return parse(send("POST", path, JSON.toJson(body), key));
    }

    private HttpResponse<InputStream> send(String method, String path, String body, String key) {
        var builder = HttpRequest.newBuilder(URI.create(origin + path)).timeout(timeout)
            .header("Accept", path.equals("stream") ? "text/event-stream" : "application/json");
        if (!path.equals("health") && !path.equals("chains")) {
            if (apiKey.isEmpty()) throw new IllegalArgumentException("This operation requires an API key.");
            builder.header("Authorization", "Bearer " + apiKey);
        }
        if (key != null) builder.header("Idempotency-Key", key);
        if (body != null) builder.header("Content-Type", "application/json");
        var request = builder.method(method, body == null ? HttpRequest.BodyPublishers.noBody()
            : HttpRequest.BodyPublishers.ofString(body)).build();
        long end = System.nanoTime() + timeout.toNanos();
        try {
            return HTTP.send(request, info -> HttpResponse.BodySubscribers.mapping(
                HttpResponse.BodySubscribers.ofInputStream(), input -> new TimedBody(input, end)));
        } catch (HttpTimeoutException e) {
            throw new ApiException(0, "timeout", "Request timed out.", null);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new ApiException(0, "interrupted", "Request interrupted.", null);
        } catch (IOException e) {
            throw new ApiException(0, "transport_error", "Unable to reach the API.", null);
        }
    }

    private String redact(String value) {
        return value == null || apiKey.isEmpty() ? value : value.replace(apiKey, "[redacted]");
    }

    private ApiException failure(HttpResponse<?> response, String code, String message) {
        return new ApiException(response.statusCode(), redact(code), redact(message),
            redact(response.headers().firstValue("Retry-After").orElse(null)));
    }

    private static String field(JsonObject obj, String name, String fallback) {
        var value = obj == null ? null : obj.get(name);
        return value != null && value.isJsonPrimitive() && value.getAsJsonPrimitive().isString() ? value.getAsString() : fallback;
    }

    private JsonObject parse(HttpResponse<InputStream> response) {
        int status = response.statusCode();
        try (var stream = response.body()) {
            if (status >= 300 && status < 400) throw failure(response, "redirect_not_followed", "API redirect refused.");
            byte[] bytes = stream.readNBytes(MAX_JSON + 1);
            if (bytes.length > MAX_JSON) throw failure(response, "response_too_large", "JSON exceeds 8 MiB.");
            if (status == 204 && bytes.length == 0) return null;
            String text = StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(bytes)).toString();
            JsonObject data = JSON.fromJson(text, JsonObject.class);
            if (data == null) throw failure(response, "unreadable_response", "Expected a JSON object.");
            if (status < 200 || status >= 300) {
                var error = data.has("error") && data.get("error").isJsonObject() ? data.getAsJsonObject("error") : null;
                throw failure(response, field(error, "code", "http_error"), field(error, "message", "The API request failed."));
            }
            return data;
        } catch (JsonParseException | CharacterCodingException e) {
            throw failure(response, "unreadable_response", "Expected a JSON object in UTF-8.");
        } catch (SocketTimeoutException e) {
            throw failure(response, "timeout", "Request timed out.");
        } catch (IOException e) {
            throw failure(response, "transport_error", "Unable to read the API response.");
        }
    }

    // HttpRequest.timeout alone does not bound reads after ofInputStream() delivers the headers.
    private static final class TimedBody extends InputStream {
        private static final ScheduledThreadPoolExecutor TIMER = new ScheduledThreadPoolExecutor(1, task -> {
            var thread = new Thread(task, "cryptanio-timeout");
            thread.setDaemon(true);
            return thread;
        });
        static { TIMER.setRemoveOnCancelPolicy(true); }

        private final InputStream input;
        private final ScheduledFuture<?> task;
        private volatile boolean expired;

        TimedBody(InputStream input, long end) {
            this.input = input;
            task = TIMER.schedule(() -> {
                expired = true;
                try { input.close(); } catch (IOException ignored) {}
            }, end - System.nanoTime(), TimeUnit.NANOSECONDS);
        }

        @Override public int read() throws IOException {
            byte[] one = new byte[1];
            return read(one, 0, 1) < 0 ? -1 : one[0] & 255;
        }

        @Override public int read(byte[] buffer, int offset, int length) throws IOException {
            if (expired) throw new SocketTimeoutException("Request timed out.");
            int count;
            try {
                count = input.read(buffer, offset, length);
            } catch (IOException e) {
                if (expired) throw new SocketTimeoutException("Request timed out.");
                throw e;
            }
            if (expired) throw new SocketTimeoutException("Request timed out.");
            return count;
        }

        @Override public void close() throws IOException {
            task.cancel(false);
            input.close();
        }
    }
}
