"""CLI contract tests. No live credentials, deliveries or external requests."""
import json
import os
import shutil
import subprocess
import tempfile
import threading
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qsl, quote, urlsplit

HERE = Path(__file__).resolve().parent
CLIENT = str(HERE / 'cryptanio.sh')
API = json.loads((HERE / '../../openapi/openapi.json').read_text(encoding='utf-8'))
KEY = 'fixture-key+with.special-characters'
TOKEN = 'example_order_123456'
RESOURCE = '90071992547409931234 /?&雪'
AMOUNT = '12345678901234567890.000000000000000001'
PAYLOAD = json.dumps({'id': RESOURCE, 'amount': AMOUNT}, ensure_ascii=False).encode()
EVENT = b'event: payment\ndata: {"amount":"0.00001"}\n\n'


class Handler(BaseHTTPRequestHandler):
    def handle_request(self):
        body = self.rfile.read(int(self.headers.get('Content-Length', 0)))
        self.server.calls.append((self.command, urlsplit(self.path), self.headers, body))
        status, headers, response = self.server.reply
        self.send_response(status)
        for name, value in headers.items():
            self.send_header(name, value)
        self.end_headers()
        try:
            self.wfile.write(response)
            if self.server.pause is not None:
                self.server.pause.wait(4)
                self.wfile.write(response)
        except ConnectionError:
            pass

    do_GET = do_DELETE = do_POST = handle_request

    def log_message(self, *args):
        pass


class TestClient(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
        cls.origin = 'http://127.0.0.1:' + str(cls.server.server_port)
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()

    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.server.calls = []
        self.server.reply = (200, {'Content-Type': 'application/json'}, PAYLOAD)
        self.server.pause = None
        self.env = dict(PATH=os.environ['PATH'], HOME=temp.name, TMPDIR=temp.name,
                        CRYPTANIO_BASE_URL=self.origin, CRYPTANIO_API_KEY=KEY)
        self.cmd = [os.environ.get('CRYPTANIO_TEST_BASH', 'bash'), CLIENT]

    def call(self, *args, stdin=b'', error=None, **env):
        result = subprocess.run([*self.cmd, *args], input=stdin, capture_output=True,
                                env={**self.env, **env}, timeout=10, check=False)
        self.assertNotIn(KEY.encode(), result.stderr + result.stdout)
        if error:
            self.assertEqual(result.returncode, 1, result)
            self.assertEqual(result.stdout, b'')
            details = json.loads(result.stderr)
            self.assertEqual(details['code'], error, result)
            return details
        self.assertEqual(result.returncode, 0, result)
        self.assertEqual(result.stderr, b'')
        return result.stdout

    def test_contract(self):
        operations = {spec['operationId']: (verb.upper(), path)
                      for path, item in API['paths'].items() for verb, spec in item.items()}
        filters = {'project': RESOURCE, 'chain': 'ethereum', 'limit': 200, 'before': RESOURCE}
        events = dict(filters, watch_id='42', address=RESOURCE, type='payment', tx_id='?&')
        cases = {
            'createWatch': [{'chain': 'ethereum', 'address': 'fixture', 'label': 'a"\n雪'}],
            'listWatches': [filters],
            'getWatch': [RESOURCE],
            'deleteWatch': [RESOURCE],
            'listEvents': [events],
            'listPayments': [{'watch_id': RESOURCE}],
            'createInvoice': [{'chain': 'ethereum', 'amount': AMOUNT}, TOKEN],
            'listInvoices': [dict(filters, status='pending')],
            'getInvoice': [RESOURCE],
            'cancelInvoice': [RESOURCE],
            'createEndpoint': [{'url': 'https://example.org/receiver'}],
            'listEndpoints': [],
            'deleteEndpoint': [RESOURCE],
            'getHealth': [],
            'listChains': [],
            'streamEvents': [],
            'simulate': [{'invoice_id': RESOURCE, 'action': 'late'}, TOKEN],
        }
        self.assertEqual(len(operations), 17)
        self.assertEqual(set(cases), set(operations))
        for op, params in cases.items():
            with self.subTest(operation=op):
                verb, route = operations[op]
                stream = op == 'streamEvents'
                mime = 'text/event-stream' if stream else 'application/json'
                expected = EVENT if stream else PAYLOAD
                self.server.reply = (200, {'content-type': mime + '; charset=utf-8'}, expected)
                body = params and isinstance(params[0], dict) and verb == 'POST'
                if body:
                    data = json.dumps(params[0], ensure_ascii=False).encode()
                    received = self.call(op, '-', *params[1:], stdin=data)
                else:
                    args = [json.dumps(arg) if isinstance(arg, dict) else arg for arg in params]
                    received = self.call(op, *args)
                self.assertEqual(received, expected)
                method, url, headers, raw = self.server.calls[-1]
                self.assertEqual(method, verb)
                self.assertEqual(url.path, route.replace('{id}', quote(RESOURCE, safe='')))
                query = params[0] if params and op.startswith('list') else {}
                self.assertEqual(dict(parse_qsl(url.query)), {k: str(v) for k, v in query.items()})
                self.assertEqual(headers.get('Authorization'), None if op in ('listChains', 'getHealth')
                                 else 'Bearer ' + KEY)
                self.assertEqual(headers.get('Accept'), mime)
                self.assertEqual(headers.get('Idempotency-Key'), TOKEN if len(params) == 2 else None)
                self.assertEqual(raw, data if body else b'')
                if body:
                    self.assertEqual(headers.get('Content-Type'), 'application/json')
        self.assertEqual(len(self.server.calls), len(cases))

    def test_reject_before_request(self):
        for args in [
            ('unknown',), ('getHealth', 'extra'), ('createWatch',), ('getInvoice', ''),
            ('getWatch', '..'), ('getWatch', '  '), ('getWatch', 'id', 'extra'),
            ('listEvents', '{"api_key":"1"}'), ('listEvents', '{"limit":0}'),
            ('listWatches', '{"limit":true}'), ('listEvents', '{"limit":201}'),
            ('listEvents', '{"project":123}'), ('listInvoices', '{"watch_id":"1"}'),
            ('createWatch', '[]'), ('createWatch', '{}{}'), ('createWatch', '{'),
            ('createInvoice', '{"amount":0.1}', TOKEN), ('simulate', '{"amount_raw":1}', TOKEN),
            ('createInvoice', '{"invoice_amount":42}', TOKEN), ('simulate', '{}'),
            ('createInvoice', '{}', 'short'), ('createInvoice', '{}', TOKEN + '\n'),
            ('createInvoice', '{}', 'a' * 81),
        ]:
            with self.subTest(args=args):
                self.call(*args, error='invalid_argument')
        for url in [self.origin + '/path', self.origin + '?id=1', self.origin + '#fragment',
                    self.origin.replace('127.', 'user@127.'), 'http://127.0.0.1:65536',
                    'http://127.0.0.2:1', 'ftp://127.0.0.1', 'file:///']:
            self.call('listEvents', error='invalid_argument', CRYPTANIO_BASE_URL=url)
        for value in ['0', '05', '301', '2.5', 'bad']:
            self.call('listEvents', error='invalid_argument', CRYPTANIO_TIMEOUT=value)
        for value in ['bad\nheader', 'bad\rheader', '']:
            self.call('listEvents', error='invalid_argument', CRYPTANIO_API_KEY=value)
        self.assertEqual(self.server.calls, [])

    def test_no_credentials_in_subprocess_arguments_or_environment(self):
        home = Path(self.env['HOME'])
        (home / '.curlrc').write_text('header = "X-Test: unsafe"\n')
        curl = shutil.which('curl')
        fake = home / 'curl'
        fake.write_text('#!/bin/sh\n'
                        'test -z "$CRYPTANIO_API_KEY" && test -z "$api_key" || exit 4\n'
                        'case "$*" in *"' + KEY + '"*) exit 4;; esac\n'
                        'exec "' + curl + '" "$@"\n')
        fake.chmod(0o700)
        self.call('listEvents', PATH=str(home) + os.pathsep + self.env['PATH'])
        self.assertNotIn('X-Test', self.server.calls[-1][2])
        self.call('getHealth', CRYPTANIO_API_KEY='')
        self.call('listChains', CRYPTANIO_API_KEY='')
        self.assertEqual(sorted(p.name for p in home.iterdir()), ['.curlrc', 'curl'])

    def test_failures_are_explicit_and_never_retried(self):
        for status in [302, 409, 429]:
            headers = {'Location': self.origin + '/unexpected', 'Retry-After': '12'}
            body = json.dumps({'error': {'message': 'private ' + KEY, 'code': 'bad_order'}}).encode()
            self.server.reply = (status, headers, body)
            result = self.call('createInvoice', '{"amount":"1"}', TOKEN,
                               error='redirect_not_followed' if status == 302 else 'bad_order')
            self.assertEqual(result['status'], status)
            self.assertEqual(result['retry_after'], '12')
        self.assertEqual(len(self.server.calls), 3)

    def test_response_checks(self):
        for status, body, error in [
            (200, b'<html>', 'unreadable_response'),
            (200, b'{}{}', 'unreadable_response'),
            (200, b' ' * (8388608 + 1), 'response_too_large'),
            (401, b'{"error":"invalid"}', 'http_error'),
        ]:
            self.server.reply = (status, {}, body)
            self.call('listEvents', error=error)
        self.server.reply = (204, {}, b'')
        self.assertIsNone(json.loads(self.call('deleteWatch', RESOURCE)))
        self.server.reply = (200, {'Content-Type': 'application/json'}, PAYLOAD)
        self.call('streamEvents', error='unreadable_response')
        self.server.reply = (403, {}, b'{"error":{"code":"denied","message":"No access"}}')
        self.call('streamEvents', error='denied')

    def test_sse_bytes_arrive_before_connection_closes(self):
        self.server.reply = (200, {'Content-Type': 'text/event-stream'}, EVENT)
        self.server.pause = threading.Event()
        with subprocess.Popen([*self.cmd, 'streamEvents'], stdout=subprocess.PIPE,
                              stderr=subprocess.PIPE, env=self.env) as process:
            try:
                self.assertEqual(process.stdout.read(len(EVENT)), EVENT)
                self.assertFalse(self.server.pause.is_set())
                self.assertIsNone(process.poll())
            finally:
                self.server.pause.set()
            self.assertEqual(process.communicate(timeout=5), (EVENT, b''))
            self.assertEqual(process.returncode, 0)

    def test_timeout(self):
        self.server.pause = threading.Event()
        try:
            self.call('listInvoices', error='timeout', CRYPTANIO_TIMEOUT='1')
        finally:
            self.server.pause.set()
        self.assertEqual(len(self.server.calls), 1)


if __name__ == '__main__':
    unittest.main()
