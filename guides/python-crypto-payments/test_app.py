"""Exercise Flask and the repository SDK with synthetic data on loopback."""
from http.server import BaseHTTPRequestHandler, HTTPServer
import json
import re
from threading import Thread
import unittest
from unittest.mock import patch

import app

HOST = "http://127.0.0.1:5051"
KEY = "ck_test_" + "fixture"
OPERATION = "workshop_fixture_0001"
ENV = {"CRYPTANIO_MODE": "sandbox", "CRYPTANIO_PROJECT_ID": "2002",
       "CRYPTANIO_API_KEY": KEY, "CRYPTANIO_IDEMPOTENCY_KEY": OPERATION}


class Fixture(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        body = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"null")
        self.server.calls.append((self.command, self.path, self.headers.get("Authorization"),
                                  self.headers.get("Idempotency-Key"), body))
        if self.path == "/v1/health":
            data = {"status": "ok", "capabilities": self.server.features}
        else:
            if body:
                self.server.reference = body["reference"]
            data = {"id": "1002", "sandbox": True, "asset": "ETH", "chain": "ethereum", "decimals": 18,
                    "amount": "0.010000000000000001", "asked": "0.010", "amount_raw": "10000000000000001",
                    "status": "pending", "project_id": "2002", "reference": self.server.reference,
                    "address": "private-test-address", "checkout_url": "https://example.com/private",
                    **self.server.changes}
        self.send_response(201 if body else 200)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(json.dumps(data).encode())

    do_POST = do_GET


class CheckoutTests(unittest.TestCase):
    def open(self, env):
        self.client = app.create_app(env).test_client()
        page = self.client.get("/", base_url=HOST)
        self.assertEqual(page.status_code, 200)
        self.assertIn("no-store", page.headers["Cache-Control"])
        self.token = re.search(r'name="csrf" value="([a-f0-9]+)"', page.text)[1]
        return page

    def submit(self, action, **fields):
        response = self.client.post("/", base_url=HOST, data={"action": action, "csrf": self.token, **fields},
                                    follow_redirects=True)
        for value in (KEY, OPERATION, "private-test-address", "example.com/private"):
            self.assertNotIn(value, response.text)
        return response

    def test_demo(self):
        with patch("app.Cryptanio", side_effect=AssertionError("unexpected SDK use")):
            self.assertIn("Offline demo", self.open({"CRYPTANIO_API_KEY": KEY}).text)
            self.assertEqual(self.client.get("/", base_url="http://example.com").status_code, 400)
            self.assertEqual(self.submit("create", csrf="invalid").status_code, 403)
            self.assertEqual(self.submit("create", amount="0").status_code, 400)
            self.assertEqual(self.submit("confirm").status_code, 409)
            self.assertIn("pending", self.submit("create").text)
            self.assertEqual(self.submit("create").status_code, 409)
            self.assertIn("Test payment confirmed", self.submit("confirm").text)
            self.assertIn("Test payment confirmed", self.submit("refresh").text)

    def test_validation(self):
        for field, value in [("MODE", "live"), ("API_KEY", "ck_live_" + "fixture"),
                             ("PROJECT_ID", ""), ("IDEMPOTENCY_KEY", "short")]:
            with self.assertRaises(ValueError):
                app.create_app({**ENV, "CRYPTANIO_" + field: value})
        for invalid in [None, "0", "1e-3", -1, "0.0000000000000000001", "1,2", 0.01]:
            with self.assertRaises(ValueError):
                app.wei(invalid)

    def test_sandbox_contract(self):
        with HTTPServer(("127.0.0.1", 0), Fixture) as server:
            server.calls, server.features, server.changes = [], [], {}
            thread = Thread(target=server.serve_forever, daemon=True)
            thread.start()
            try:
                local = app.Cryptanio(KEY, base_url=f"http://127.0.0.1:{server.server_port}")
                with patch("app.Cryptanio", return_value=local) as constructor:
                    self.open(ENV)
                    constructor.assert_called_once_with(KEY)
                self.assertEqual(self.submit("create").status_code, 502)
                self.assertEqual(server.calls, [("GET", "/v1/health", None, None, None)])
                server.features = ["sandbox_v1"]
                server.changes = {"sandbox": False}
                self.assertEqual(self.submit("create").status_code, 502)
                first = server.calls[-1]
                server.changes = {"amount": "0.000000000000000001", "amount_raw": "1", "paid": "1", "status": "paid"}
                self.assertEqual(self.submit("create").status_code, 502)
                server.changes = {}
                pending = self.submit("create")
                self.assertIn("0.010000000000000001 ETH", pending.text)
                self.assertEqual(first, server.calls[-1])
                self.assertEqual(first, ("POST", "/v1/invoices", "Bearer " + KEY, OPERATION, {
                    "amount": "0.01", "chain": "ethereum", "asset": "ETH", "project": "2002",
                    "reference": server.reference}))
                self.assertEqual(self.submit("confirm").status_code, 409)
                server.changes = {"status": "paid", "paid": "10000000000000001"}
                self.assertIn("Test payment confirmed", self.submit("refresh").text)
                self.assertEqual(server.calls[-1], ("GET", "/v1/invoices/1002", "Bearer " + KEY, None, None))
                for field, value in [("asset", "USDT"), ("project_id", "1"), ("reference", "other"),
                                     ("chain", "tron"), ("asked", "0.02"), ("id", "1003"), ("amount", "0.01"),
                                     ("status", ["paid"]), ("paid", "0"), ("decimals", 6), ("sandbox", 1),
                                     ("needs_decision", True)]:
                    server.changes = {"status": "paid", "paid": "10000000000000001", field: value}
                    invalid = self.submit("refresh")
                    self.assertEqual(invalid.status_code, 502, field)
                    self.assertNotIn("Test payment confirmed", invalid.text)
            finally:
                server.shutdown()
                thread.join()


if __name__ == "__main__":
    unittest.main()
