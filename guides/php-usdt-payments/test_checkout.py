"""Check the PHP page and the real PHP SDK against local HTTP fixtures."""
from contextlib import contextmanager
from http.cookiejar import CookieJar
from http.server import BaseHTTPRequestHandler, HTTPServer
import json
import os
from pathlib import Path
import re
import socket
import subprocess
from tempfile import TemporaryDirectory
from threading import Thread
import time
import unittest
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import build_opener, HTTPCookieProcessor, ProxyHandler

ROOT = Path(__file__).resolve().parent
KEY = "ck_test_" + "fixture"
OPERATION = "studio_fixture_0001"
ENV = {"PATH": os.environ["PATH"], "CRYPTANIO_API_KEY": KEY, "CRYPTANIO_IDEMPOTENCY_KEY": OPERATION,
       "CRYPTANIO_PROJECT_ID": "2002", "CRYPTANIO_MODE": "sandbox"}


class MockApi(BaseHTTPRequestHandler):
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
            data = {"id": "1002", "sandbox": True, "project_id": "2002", "reference": self.server.reference,
                    "chain": "ethereum", "asset": "USDT", "decimals": 6, "asked": "12.5",
                    "amount": "12.500001", "amount_raw": "12500001", "address": "private-test-address",
                    "status": "pending" if body else "paid", "paid": "0" if body else "12500001",
                    **self.server.changes}
        self.send_response(201 if body else 200)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(json.dumps(data).encode())

    do_POST = do_GET


@contextmanager
def demo():
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        host = "127.0.0.1:" + str(sock.getsockname()[1])
    with TemporaryDirectory() as temporary:
        process = subprocess.Popen(["php", "-d", "session.save_path=" + temporary, "-S", host, "-t", "public"],
                                   cwd=ROOT, env={"PATH": ENV["PATH"]}, stderr=subprocess.DEVNULL)
        try:
            url = f"http://{host}/"
            opener = build_opener(ProxyHandler({}), HTTPCookieProcessor(CookieJar()))
            for _ in range(100):
                try:
                    with opener.open(url, timeout=3) as response:
                        page = response.read().decode()
                    break
                except URLError:
                    time.sleep(0.03)
            else:
                raise RuntimeError("Cannot start local PHP server")
            yield opener, url, page
        finally:
            process.terminate()
            process.wait(timeout=5)


class CheckoutTests(unittest.TestCase):
    def test_page(self):
        with demo() as (opener, url, page):
            self.assertIn("Offline demo", page)
            token = re.search(r'name="csrf" value="([a-f0-9]+)"', page)[1]

            def post(action, **fields):
                data = urlencode({"action": action, "csrf": token, **fields}).encode()
                try:
                    with opener.open(url, data=data, timeout=3) as response:
                        return response.status, response.read().decode()
                except HTTPError as e:
                    e.close()
                    return e.code, ""

            self.assertEqual(post("create", csrf="bad")[0], 403)
            self.assertEqual(post("create", amount="0")[0], 403)
            self.assertEqual(post("confirm")[0], 409)
            status, pending = post("create")
            self.assertEqual(status, 200)
            self.assertIn("12.500001 USDT", pending)
            self.assertIn("pending", pending)
            self.assertEqual(post("create")[0], 409)
            self.assertIn("Test payment confirmed", post("confirm")[1])
            self.assertIn("Test payment confirmed", post("refresh")[1])

    def test_validation(self):
        for name, value in [("API_KEY", "ck_live_" + "fixture"), ("PROJECT_ID", ""),
                            ("IDEMPOTENCY_KEY", "short"), ("MODE", "live")]:
            self.assertEqual(self.php("settings();", {**ENV, "CRYPTANIO_" + name: value}), "rejected")
        for amount in ["0", "1.0000001", 12.50, "1e3", "", "-5", "0,01"]:
            self.assertEqual(self.php("units(" + json.dumps(amount) + ");"), "rejected")

    def php(self, code, env=ENV, *args):
        program = ('require "checkout.php"; try { ' + code
                   + ' } catch (InvalidArgumentException | UnexpectedValueException $e) { echo "rejected"; }')
        result = subprocess.run(["php", "-r", program, *args], env=env, cwd=ROOT, timeout=8, check=True,
                                text=True, stdout=subprocess.PIPE)
        self.assertNotIn(KEY, result.stdout)
        self.assertNotIn(OPERATION, result.stdout)
        self.assertNotIn("private-test-address", result.stdout)
        return result.stdout

    def test_sandbox_contract(self):
        with HTTPServer(("127.0.0.1", 0), MockApi) as server:
            server.features, server.calls, server.changes = [], [], {}
            thread = Thread(target=server.serve_forever, daemon=True)
            thread.start()
            try:
                def step(action, previous=None):
                    return self.php("""
                        [, , $order, $operation] = settings();
                        $api = new Cryptanio(getenv('CRYPTANIO_API_KEY'), $argv[1]);
                        echo json_encode(advance($api, $order, $operation, json_decode($argv[3], true), $argv[2]));
                    """, ENV, f"http://127.0.0.1:{server.server_port}", action, json.dumps(previous))

                self.assertEqual(step("create"), "rejected")
                self.assertEqual(server.calls, [("GET", "/v1/health", None, None, None)])
                server.features = ["sandbox_v1"]
                server.changes = {"sandbox": False}
                self.assertEqual(step("create"), "rejected")
                first = server.calls[-1]
                server.changes = {"amount": "12.49", "amount_raw": "12490000", "paid": "12490000", "status": "paid"}
                self.assertEqual(step("create"), "rejected")
                server.changes = {}
                current = json.loads(step("create"))
                self.assertEqual(first, server.calls[-1])
                self.assertEqual(first, ("POST", "/v1/invoices", "Bearer " + KEY, OPERATION,
                                         {"amount": "12.50", "asset": "USDT", "chain": "ethereum",
                                          "project": "2002", "reference": server.reference}))
                self.assertEqual(current, {"id": "1002", "status": "pending", "amount": "12.500001"})
                self.assertEqual(step("confirm", current), "rejected")
                self.assertEqual(json.loads(step("refresh", current))["status"], "paid")
                self.assertEqual(server.calls[-1], ("GET", "/v1/invoices/1002", "Bearer " + KEY, None, None))
                for field, value in [("project_id", "other"), ("chain", "tron"), ("asset", "USDC"), ("id", "123"),
                                     ("sandbox", 1), ("status", "ok"), ("asked", "5"), ("amount_raw", "4"),
                                     ("paid", "0"), ("decimals", 18), ("reference", "other"), ("amount", 12.5),
                                     ("needs_decision", True)]:
                    server.changes = {field: value}
                    self.assertEqual(step("refresh", current), "rejected", field)
            finally:
                server.shutdown()
                thread.join()


if __name__ == "__main__":
    unittest.main()
