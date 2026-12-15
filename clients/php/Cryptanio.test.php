<?php
declare(strict_types=1);
require __DIR__ . '/Cryptanio.php';

function check(bool $value, string $message): void {
    if (!$value) { throw new RuntimeException($message); }
}
function expectError(callable $call, string $code, ?int $status = null): CryptanioError {
    try { $call(); } catch (CryptanioError $e) {
        check($e->apiCode === $code, 'Wrong code: ' . $e->apiCode);
        check($status === null || $e->status === $status, 'Wrong status');
        check(!str_contains($e->getMessage(), 'qa-secret'), 'Key leaked');
        return $e;
    }
    throw new RuntimeException('Expected error: ' . $code);
}

$pipes = [];
$process = proc_open(['node', __DIR__ . '/fixture.mjs'], [0 => ['pipe', 'r'], 1 => ['pipe', 'w'], 2 => ['pipe', 'w']], $pipes);
check(is_resource($process), 'Could not start local fixture');
try {
    stream_set_timeout($pipes[1], 5);
    $port = trim((string)fgets($pipes[1]));
    check(ctype_digit($port), 'Fixture did not start');
    $origin = 'http://127.0.0.1:' . $port;
    $client = new Cryptanio('qa-secret', $origin, 2);
    $id = '9/ +?é';
    $pathId = rawurlencode($id);
    $body = ['project' => '9007199254740995', 'chain' => 'ethereum', 'amount' => '12345678901234567890.000000000000000001', 'label' => "Имя \"\n"];
    $query = ['project' => 'p +?é', 'limit' => 7, 'before' => '990000000000000001'];
    $cases = [
        ['createWatch', 'POST', '/v1/watches', [$body], true, false],
        ['listWatches', 'GET', '/v1/watches', [$query], false, true],
        ['getWatch', 'GET', '/v1/watches/' . $pathId, [$id], false, false],
        ['deleteWatch', 'DELETE', '/v1/watches/' . $pathId, [$id], false, false],
        ['listEvents', 'GET', '/v1/events', [$query], false, true],
        ['listPayments', 'GET', '/v1/payments', [$query], false, true],
        ['createInvoice', 'POST', '/v1/invoices', [$body, 'qa_order_00000001'], true, false],
        ['simulate', 'POST', '/v1/simulate', [$body, 'qa_order_00000001'], true, false],
        ['listInvoices', 'GET', '/v1/invoices', [$query], false, true],
        ['getInvoice', 'GET', '/v1/invoices/' . $pathId, [$id], false, false],
        ['cancelInvoice', 'POST', '/v1/invoices/' . $pathId . '/cancel', [$id], false, false],
        ['createEndpoint', 'POST', '/v1/endpoints', [$body], true, false],
        ['listEndpoints', 'GET', '/v1/endpoints', [], false, false],
        ['deleteEndpoint', 'DELETE', '/v1/endpoints/' . $pathId, [$id], false, false],
        ['getHealth', 'GET', '/v1/health', [], false, false],
        ['listChains', 'GET', '/v1/chains', [], false, false],
    ];
    foreach ($cases as [$name, $method, $path, $arguments, $hasBody, $hasQuery]) {
        $out = $client->$name(...$arguments);
        check($out['method'] === $method && $out['path'] === $path, $name . ' route');
        check($out['id'] === '9007199254740995' && $out['amount'] === $body['amount'] && $out['next_before'] === $query['before'], $name . ' precision/cursor');
        check($out['body'] === ($hasBody ? $body : null), $name . ' body');
        check($hasQuery ? $out['query']['project'] === $query['project'] : count($out['query']) === 0, $name . ' query');
        check($out['auth'] === (in_array($name, ['getHealth', 'listChains'], true) ? '' : 'Bearer qa-secret'), $name . ' auth');
        check($out['key'] === (in_array($name, ['createInvoice', 'simulate'], true) ? 'qa_order_00000001' : ''), $name . ' idempotency');
    }
    $first = $client->createInvoice($body, 'qa_order_00000001');
    $again = $client->createInvoice($body, 'qa_order_00000001');
    check($first['id'] === $again['id'] && $first['key'] === $again['key'], 'stable invoice repeat');
    $seen = '';
    $client->streamEvents(function (string $chunk) use (&$seen): bool { $seen .= $chunk; return false; });
    check(str_contains($seen, 'payment.confirmed'), 'SSE missing');
    usleep(10000);
    check($client->getWatch('stats')['streamClosed'] === 1, 'SSE not closed');
    $client->getWatch('bad-stream');
    expectError(fn() => $client->streamEvents(fn(string $chunk) => null), 'invalid_response', 200);
    foreach ([['redirect', 'http_error', 302], ['conflict', 'conflict', 409], ['rate', 'rate_limited', 429], ['bad', 'invalid_response', 200], ['large', 'response_too_large', 200]] as [$id, $code, $status]) {
        $before = $client->getWatch('stats')['calls'];
        $error = expectError(fn() => $client->getWatch($id), $code, $status);
        if ($id === 'rate') { check($error->retryAfter === '12', 'Retry-After lost'); }
        check($client->getWatch('stats')['calls'] === $before + 2, 'Retry or redirect followed');
    }
    check($client->getWatch('numeric')['number'] === '9223372036854775808', 'large JSON integer lost');
    check($client->getWatch('empty') === null, '204 failed');
    $before = $client->getWatch('stats')['calls'];
    expectError(fn() => $client->getWatch(''), 'invalid_id');
    expectError(fn() => $client->getWatch('..'), 'invalid_id');
    expectError(fn() => $client->listWatches(['unknown' => 'x']), 'invalid_filter');
    expectError(fn() => $client->listEvents(['limit' => 201]), 'invalid_filter');
    expectError(fn() => $client->createWatch(['not-an-object']), 'invalid_body');
    expectError(fn() => $client->createInvoice($body, 'short'), 'invalid_idempotency_key');
    expectError(fn() => $client->simulate($body, 'short'), 'invalid_idempotency_key');
    check($client->getWatch('stats')['calls'] === $before + 1, 'invalid input sent');
    expectError(fn() => (new Cryptanio('qa-secret', $origin, .02))->getWatch('slow'), 'timeout', 0);
    foreach (['http://example.com', 'https://user:pw@example.com', 'https://example.com/path', 'https://example.com?x=1', 'https://example.com#x', 'file:///tmp/x'] as $badOrigin) {
        expectError(fn() => new Cryptanio('', $badOrigin), 'invalid_origin');
    }
    expectError(fn() => new Cryptanio("bad\nkey", $origin), 'invalid_key');
    expectError(fn() => new Cryptanio('', $origin, -1), 'invalid_timeout');
    expectError(fn() => (new Cryptanio('', $origin))->listEndpoints(), 'missing_key');
    check((new Cryptanio('', $origin))->getHealth()['auth'] === '', 'public health requires no key');
    echo "PHP SDK: all 17 operations and transport safety passed (localhost only)\n";
} finally {
    proc_terminate($process);
    foreach ($pipes as $pipe) { fclose($pipe); }
    proc_close($process);
}
