import com.cryptanio.Cryptanio;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import com.sun.net.httpserver.Headers;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.SocketTimeoutException;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.Supplier;

import static java.nio.charset.StandardCharsets.UTF_8;

public class CryptanioTest {
    private static final String SECRET = "fixture-key-123";
    private static final String KEY = "example_order_0001";
    private static final String ID = "id /?&雪";
    private static final String ENCODED = "id%20%2F%3F%26%E9%9B%AA";
    private static final String AMOUNT = "12345678901234567890.000000000000000001";
    private static final String PROJECT = "90071992547409931234";
    private static final String OK = "{\"id\":\"" + PROJECT + "\",\"amount\":\"" + AMOUNT + "\"}";
    private static final String SSE = "event: payment\ndata: {\"amount\":\"0.01\"}\n\n";
    private static final String ERROR = "{\"error\":{\"code\":\"test_error\",\"message\":\"Unexpected " + SECRET + "\"}}";
    private record Call(String line, Headers headers, String body) {}
    private record Reply(int status, String type, String data, int delay) {
        Reply(int status, String data) { this(status, "application/json", data, 0); }
    }
    private static final LinkedBlockingQueue<Call> calls = new LinkedBlockingQueue<>();
    private static volatile Reply reply = new Reply(200, OK);
    private static final AtomicInteger count = new AtomicInteger();

    private static void handle(HttpExchange request) throws IOException {
        try (request) {
            Reply r = reply;
            count.incrementAndGet();
            calls.add(new Call(request.getRequestMethod() + " " + request.getRequestURI(),
                request.getRequestHeaders(), new String(request.getRequestBody().readAllBytes(), UTF_8)));
            Headers headers = request.getResponseHeaders();
            headers.set("Content-Type", r.type);
            headers.set("Retry-After", "17");
            if (r.status == 302) headers.set("Location", "/v1/chains");
            byte[] bytes = r.data.getBytes(UTF_8);
            request.sendResponseHeaders(r.status, r.status == 204 ? -1 : bytes.length);
            if (r.delay > 0) {
                request.getResponseBody().flush();
                try { Thread.sleep(r.delay); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            }
            if (bytes.length > 0) request.getResponseBody().write(bytes);
        }
    }

    private static void check(boolean ok, String message) {
        if (!ok) throw new AssertionError(message);
    }

    private static void invalid(Runnable run) {
        try { run.run(); throw new AssertionError("Accepted invalid input"); }
        catch (IllegalArgumentException expected) {}
    }

    private static void fail(int status, String code, Runnable run) {
        try { run.run(); throw new AssertionError("Expected API failure"); }
        catch (Cryptanio.ApiException e) {
            check(e.status == status && e.code.equals(code), "Wrong error " + e.status + " " + e.code);
            check(!e.getMessage().contains(SECRET) && "17".equals(e.retryAfter), "Unsafe error or missing Retry-After");
        }
        calls.remove();
    }

    private static void verify(String line, Supplier<JsonObject> run) {
        JsonObject response = run.get();
        check(response.get("id").getAsString().equals(PROJECT) && response.get("amount").getAsString().equals(AMOUNT), "Lost precision");
        Call c = calls.remove();
        check(c.line.equals(line), "Unexpected method or target " + c.line);
        boolean auth = !line.endsWith("/health") && !line.endsWith("/chains");
        check(auth ? ("Bearer " + SECRET).equals(c.headers.getFirst("Authorization")) : !c.headers.containsKey("Authorization"), "Authorization");
        check("application/json".equals(c.headers.getFirst("Accept")), "Accept");
        boolean key = line.equals("POST /v1/invoices") || line.equals("POST /v1/simulate");
        check(key ? KEY.equals(c.headers.getFirst("Idempotency-Key")) : !c.headers.containsKey("Idempotency-Key"), "Idempotency");
        if (line.startsWith("POST ") && !line.endsWith("/cancel")) {
            check("application/json".equals(c.headers.getFirst("Content-Type")), "Content-Type");
            JsonObject obj = JsonParser.parseString(c.body).getAsJsonObject();
            String expected = line.endsWith("endpoints") ? "url" : line.endsWith("simulate") ? "invoice_id" :
                line.endsWith("watches") ? "address" : "amount";
            check(obj.has(expected) && (!expected.equals("amount") || obj.get("amount").getAsString().equals(AMOUNT)), "JSON body");
        } else check(c.body.isEmpty(), "Unexpected body");
    }

    public static void main(String[] args) throws Exception {
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/", CryptanioTest::handle);
        server.start();
        try { test("http://127.0.0.1:" + server.getAddress().getPort()); }
        finally { server.stop(0); }
        System.out.println("Java: 17 operations and error cases passed on localhost.");
    }

    private static void test(String origin) throws Exception {
        Duration timeout = Duration.ofSeconds(5);
        var api = new Cryptanio(SECRET, origin + "/", timeout);
        var anonymous = new Cryptanio("", origin, timeout);
        for (String bad : new String[] {"http://example.org", "https://u:p@example.org", "https://example.org/v1",
                "https://example.org?", "https://example.org#f", "ftp://localhost", "https://example.org:65536"})
            invalid(() -> new Cryptanio(SECRET, bad, timeout));
        invalid(() -> new Cryptanio("key\r\nInjected: 1"));
        invalid(() -> new Cryptanio(SECRET, origin, Duration.ZERO));
        invalid(() -> new Cryptanio(SECRET, origin, Duration.ofSeconds(301)));
        for (String id : new String[] {"", " ", ".", ".."}) invalid(() -> api.getWatch(id));
        invalid(anonymous::listEndpoints);
        invalid(() -> api.listEvents(Map.of("fake", "1")));
        invalid(() -> api.listInvoices(Map.of("limit", 201)));
        invalid(() -> api.listPayments(Map.of("project", 42)));
        invalid(() -> api.createInvoice(Map.of("amount", 1.1), KEY));
        invalid(() -> api.createInvoice(Map.of(), "short"));
        invalid(() -> api.simulate(Map.of(), "bad_key_________\n"));
        invalid(() -> api.createWatch(null));
        check(count.get() == 0, "Invalid input sent to API");

        verify("POST /v1/watches", () -> api.createWatch(Map.of("chain", "ethereum", "address", ID)));
        verify("GET /v1/watches?limit=200", () -> api.listWatches(Map.of("limit", 200)));
        verify("GET /v1/watches/" + ENCODED, () -> api.getWatch(ID));
        verify("DELETE /v1/watches/" + ENCODED, () -> api.deleteWatch(ID));
        verify("GET /v1/events?before=" + ENCODED, () -> api.listEvents(Map.of("before", ID)));
        verify("GET /v1/payments?watch_id=1", () -> api.listPayments(Map.of("watch_id", "1")));
        verify("POST /v1/invoices", () -> api.createInvoice(Map.of("amount", AMOUNT, "chain", "ethereum"), KEY));
        verify("POST /v1/simulate", () -> api.simulate(Map.of("invoice_id", PROJECT), KEY));
        verify("GET /v1/invoices?status=pending", () -> api.listInvoices(Map.of("status", "pending")));
        verify("GET /v1/invoices/" + ENCODED, () -> api.getInvoice(ID));
        verify("POST /v1/invoices/" + ENCODED + "/cancel", () -> api.cancelInvoice(ID));
        verify("POST /v1/endpoints", () -> api.createEndpoint(Map.of("url", "https://example.org/hook")));
        verify("GET /v1/endpoints", api::listEndpoints);
        verify("DELETE /v1/endpoints/" + ENCODED, () -> api.deleteEndpoint(ID));
        verify("GET /v1/health", api::getHealth);
        verify("GET /v1/chains", api::listChains);
        reply = new Reply(200, "text/event-stream; charset=utf-8", SSE, 0);
        try (var stream = api.streamEvents()) { check(new String(stream.readAllBytes(), UTF_8).equals(SSE), "SSE bytes"); }
        Call sse = calls.remove();
        check(sse.line.equals("GET /v1/stream") && sse.headers.getFirst("Accept").equals("text/event-stream")
            && ("Bearer " + SECRET).equals(sse.headers.getFirst("Authorization")), "SSE headers");
        check(count.get() == 17, "Expected 17 requests");

        reply = new Reply(200, OK);
        verify("GET /v1/health", anonymous::getHealth);
        verify("GET /v1/chains", anonymous::listChains);
        fail(200, "unreadable_response", api::streamEvents);
        for (int status : new int[]{302, 409, 429}) {
            reply = new Reply(status, ERROR);
            fail(status, status == 302 ? "redirect_not_followed" : "test_error", () -> api.createInvoice(Map.of("amount", "1"), KEY));
        }
        reply = new Reply(200, "{unquoted:true}");
        fail(200, "unreadable_response", api::getHealth);
        reply = new Reply(200, " ".repeat(8 * 1024 * 1024 + 1));
        fail(200, "response_too_large", api::getHealth);
        reply = new Reply(204, "");
        check(api.deleteEndpoint("123") == null, "Expected empty 204");
        calls.remove();
        var shortLived = new Cryptanio(SECRET, origin, Duration.ofMillis(300));
        reply = new Reply(200, "application/json", OK, 450);
        fail(200, "timeout", () -> shortLived.createInvoice(Map.of("amount", "1"), KEY));
        reply = new Reply(200, "text/event-stream", SSE, 450);
        try (var stream = shortLived.streamEvents()) {
            stream.readAllBytes();
            throw new AssertionError("Expected SSE timeout");
        } catch (SocketTimeoutException expected) {}
        calls.remove();
        check(calls.isEmpty(), "Unexpected retry or redirect");
    }
}
