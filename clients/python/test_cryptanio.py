import json
import threading
import time
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import quote

from cryptanio import ApiError, Cryptanio

KEY = "test-sdk-key-not-a-real-secret"
ID = "id /?&雪"
INVOICE_KEY = "order_20261007_001"
PAYLOAD = {"project": "90071992547409931234", "chain": "ethereum", "amount": "12345678901234567890.000000000000000001", "label": 'Quote " newline\n雪'}
REPLY = {"id": PAYLOAD["project"], "amount": PAYLOAD["amount"], "data": [], "next_before": "90071992547409939999"}


class SDKTest(unittest.TestCase):
    def setUp(self):
        self.calls = []
        self.mode = "json"
        self.closed = threading.Event()
        outer = self

        class Handler(BaseHTTPRequestHandler):
            protocol_version = "HTTP/1.1"

            def log_message(self, *args):
                pass

            def handle_request(self):
                size = int(self.headers.get("Content-Length", 0))
                raw = self.rfile.read(size)
                outer.calls.append({"method": self.command, "url": self.path, "auth": self.headers.get("Authorization"),
                                    "accept": self.headers.get("Accept"), "key": self.headers.get("Idempotency-Key"),
                                    "body": json.loads(raw) if raw else None, "content_type": self.headers.get("Content-Type")})
                if outer.mode == "timeout":
                    time.sleep(0.15)
                if outer.mode == "stream":
                    event = b'event: payment\ndata: {"amount":"0.01"}\n\n'
                    self.send_response(200)
                    self.send_header("Content-Type", "text/event-stream")
                    self.end_headers()
                    self.wfile.write(event)
                    self.wfile.flush()
                    self.connection.settimeout(1)
                    try:
                        if self.connection.recv(1) == b"":
                            outer.closed.set()
                    except OSError:
                        pass
                    return
                status = outer.mode if isinstance(outer.mode, int) else (503 if outer.mode == "invalid_utf8" else 200)
                if outer.mode == "invalid":
                    raw = b"<html>error</html>"
                elif outer.mode == "invalid_utf8":
                    raw = b"\xff"
                elif outer.mode == "oversize":
                    raw = b" " * (8 * 1024 * 1024 + 1)
                elif status == 204:
                    raw = b""
                elif status >= 300:
                    raw = json.dumps({"error": {"code": "test_error", "message": "Unexpected " + KEY}}).encode()
                else:
                    raw = json.dumps(REPLY).encode()
                self.send_response(status)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(raw)))
                self.send_header("Retry-After", "17")
                if status == 302:
                    self.send_header("Location", "/v1/chains")
                self.end_headers()
                try:
                    self.wfile.write(raw)
                except OSError:
                    pass

            do_GET = do_POST = do_DELETE = handle_request

        self.server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.origin = "http://127.0.0.1:" + str(self.server.server_port)
        self.client = Cryptanio(KEY, base_url=self.origin)

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join()

    def test_all_methods_and_stable_invoice_repeat(self):
        encoded = quote(ID, safe="")
        cases = [
            ("POST", "/v1/watches", lambda: self.client.create_watch(PAYLOAD), PAYLOAD),
            ("GET", "/v1/watches?project=90071992547409931234&chain=ethereum&limit=200&before=id+%2F%3F%26%E9%9B%AA", lambda: self.client.list_watches({"project": PAYLOAD["project"], "chain": "ethereum", "limit": 200, "before": ID})),
            ("GET", "/v1/watches/" + encoded, lambda: self.client.get_watch(ID)),
            ("DELETE", "/v1/watches/" + encoded, lambda: self.client.delete_watch(ID)),
            ("GET", "/v1/events?project=1&watch_id=2&chain=ethereum&type=payment&address=id+%2F%3F%26%E9%9B%AA&tx_id=tx&limit=10&before=3", lambda: self.client.list_events({"project": "1", "watch_id": "2", "chain": "ethereum", "type": "payment", "address": ID, "tx_id": "tx", "limit": 10, "before": "3"})),
            ("GET", "/v1/payments?watch_id=2", lambda: self.client.list_payments({"watch_id": "2"})),
            ("POST", "/v1/invoices", lambda: self.client.create_invoice(PAYLOAD, INVOICE_KEY), PAYLOAD),
            ("POST", "/v1/simulate", lambda: self.client.simulate(PAYLOAD, INVOICE_KEY), PAYLOAD),
            ("GET", "/v1/invoices?project=1&chain=ethereum&status=pending&limit=2&before=3", lambda: self.client.list_invoices({"project": "1", "chain": "ethereum", "status": "pending", "limit": 2, "before": "3"})),
            ("GET", "/v1/invoices/" + encoded, lambda: self.client.get_invoice(ID)),
            ("POST", "/v1/invoices/" + encoded + "/cancel", lambda: self.client.cancel_invoice(ID)),
            ("POST", "/v1/endpoints", lambda: self.client.create_endpoint({"url": "https://example.com/hook", "events": ["payment"]}), {"url": "https://example.com/hook", "events": ["payment"]}),
            ("GET", "/v1/endpoints", self.client.list_endpoints),
            ("DELETE", "/v1/endpoints/" + encoded, lambda: self.client.delete_endpoint(ID)),
            ("GET", "/v1/health", self.client.get_health, None, False),
            ("GET", "/v1/chains", self.client.list_chains, None, False),
        ]
        for case in cases:
            method, path, invoke = case[:3]
            body = case[3] if len(case) > 3 else None
            auth = case[4] if len(case) > 4 else True
            with self.subTest(path=path):
                self.assertEqual(invoke(), REPLY)
                call = self.calls[-1]
                self.assertEqual((call["method"], call["url"], call["body"]), (method, path, body))
                self.assertEqual(call["auth"], "Bearer " + KEY if auth else None)
                self.assertEqual(call["accept"], "application/json")
                self.assertEqual(call["key"], INVOICE_KEY if path in ("/v1/invoices", "/v1/simulate") and method == "POST" else None)
                if body:
                    self.assertEqual(call["content_type"], "application/json")
        first = self.client.create_invoice(PAYLOAD, INVOICE_KEY)
        second = self.client.create_invoice(PAYLOAD, INVOICE_KEY)
        self.assertEqual(first, second)
        self.assertEqual(self.calls[-1], self.calls[-2])
        self.assertEqual(len(self.calls), len(cases) + 2)

    def test_no_redirect_or_retry_and_structured_errors(self):
        for status in [302, 409, 429]:
            self.mode = status
            previous = len(self.calls)
            with self.assertRaises(ApiError) as caught:
                self.client.list_endpoints()
            error = caught.exception
            self.assertEqual(error.status, status)
            self.assertEqual(error.retry_after, "17")
            self.assertEqual(error.code, "redirect_not_followed" if status == 302 else "test_error")
            self.assertNotIn(KEY, str(error))
            self.assertEqual(len(self.calls), previous + 1)

    def test_response_validation(self):
        for mode, code, status in [("invalid", "unreadable_response", 200), ("invalid_utf8", "unreadable_response", 503), ("oversize", "response_too_large", 200)]:
            self.mode = mode
            with self.assertRaises(ApiError) as caught:
                self.client.get_health()
            self.assertEqual(caught.exception.code, code)
            self.assertEqual(caught.exception.status, status)
        self.mode = 204
        self.assertIsNone(self.client.get_health())

    def test_input_validation_without_network_and_public_reads(self):
        for origin in ["http://example.com", "https://user:pass@example.com", "https://example.com/path", "https://example.com?x=1", "https://example.com?", "https://example.com#x", "ftp://example.com"]:
            with self.assertRaises(ValueError):
                Cryptanio(KEY, base_url=origin)
        for timeout in [0, -1, float("nan"), float("inf"), True, 301]:
            with self.assertRaises(ValueError):
                Cryptanio(KEY, timeout=timeout)
        Cryptanio(KEY, timeout=300)
        for id in ["", " ", ".", "..", 12]:
            with self.assertRaises(ValueError):
                self.client.get_watch(id)
        for filters in [{"unknown": "1"}, {"limit": 201}, {"limit": True}, {"project": 42}]:
            with self.assertRaises(ValueError):
                self.client.list_watches(filters)
        with self.assertRaises(ValueError):
            self.client.create_invoice(PAYLOAD, "short")
        with self.assertRaises(ValueError):
            self.client.create_invoice({**PAYLOAD, "amount": 1.1}, INVOICE_KEY)
        with self.assertRaises(ValueError):
            self.client.create_watch(None)
        self.assertEqual(self.calls, [])
        unicode_key = "test-⚡-key"
        with self.assertRaises(ApiError) as caught:
            Cryptanio(unicode_key, base_url=self.origin).list_endpoints()
        self.assertEqual(caught.exception.code, "transport_error")
        self.assertEqual(caught.exception.status, 0)
        self.assertNotIn(unicode_key, str(caught.exception))
        self.assertEqual(self.calls, [])
        anonymous = Cryptanio(base_url=self.origin)
        with self.assertRaises(ValueError):
            anonymous.list_endpoints()
        self.assertEqual(self.calls, [])
        self.assertEqual(anonymous.get_health(), REPLY)
        self.assertEqual(anonymous.list_chains(), REPLY)
        self.assertTrue(all(call["auth"] is None for call in self.calls))

    def test_timeout_does_not_retry(self):
        self.mode = "timeout"
        with self.assertRaises(ApiError) as caught:
            Cryptanio(KEY, base_url=self.origin, timeout=0.05).list_endpoints()
        self.assertEqual(caught.exception.code, "timeout")
        self.assertEqual(len(self.calls), 1)

    def test_native_stream_close(self):
        self.mode = "stream"
        event = b'event: payment\ndata: {"amount":"0.01"}\n\n'
        with self.client.stream_events() as stream:
            self.assertEqual(stream.read(len(event)), event)
        self.assertTrue(self.closed.wait(1))
        self.assertEqual(len(self.calls), 1)
        self.assertEqual(self.calls[0]["method"], "GET")
        self.assertEqual(self.calls[0]["url"], "/v1/stream")
        self.assertEqual(self.calls[0]["auth"], "Bearer " + KEY)
        self.assertEqual(self.calls[0]["accept"], "text/event-stream")


if __name__ == "__main__":
    unittest.main()
