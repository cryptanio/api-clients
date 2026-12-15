<?php
declare(strict_types=1);

require_once __DIR__ . '/../../clients/php/Cryptanio.php';

const PRICE = '12.50';
const STATES = ['pending', 'seen', 'partial', 'paid', 'overpaid', 'underpaid', 'late', 'expired', 'canceled'];

function settings(): array
{
    $mode = getenv('CRYPTANIO_MODE');
    if ($mode === false || $mode === 'demo') {
        $mode = 'demo';
        $project = 'offline';
        $operation = 'demo-studio-order';
        $api = null;
    } elseif ($mode === 'sandbox') {
        $key = (string)getenv('CRYPTANIO_API_KEY');
        $project = (string)getenv('CRYPTANIO_PROJECT_ID');
        $operation = (string)getenv('CRYPTANIO_IDEMPOTENCY_KEY');
        if (!preg_match('/\Ack_test_[A-Za-z0-9_-]+\z/', $key)
            || !preg_match('/\A(?!ck_)[A-Za-z0-9_-]{1,120}\z/', $project)
            || !preg_match('/\A(?!ck_)[A-Za-z0-9_-]{16,80}\z/', $operation)) {
            throw new InvalidArgumentException('Invalid Sandbox configuration.');
        }
        $api = new Cryptanio($key);
    } else {
        throw new InvalidArgumentException('Select demo or sandbox.');
    }
    $order = [
        'project' => $project, 'chain' => 'ethereum', 'asset' => 'USDT', 'amount' => PRICE,
        'reference' => 'studio-' . substr(hash('sha256', $operation), 0, 20),
    ];
    return [$mode, $api, $order, $operation];
}

// Ethereum USDT has six decimals. No floats or platform-size integers.
function units(mixed $amount): string
{
    if (!is_string($amount) || !preg_match('/\A([0-9]{1,72})(?:\.([0-9]{1,6}))?\z/', $amount, $matches)) {
        throw new UnexpectedValueException('Invalid USDT amount.');
    }
    $raw = ltrim($matches[1] . str_pad($matches[2] ?? '', 6, '0'), '0');
    if ($raw === '') {
        throw new UnexpectedValueException('Zero amount.');
    }
    return $raw;
}

function verifyInvoice(?array $invoice, array $order, ?array $previous): array
{
    if (($invoice['sandbox'] ?? null) !== true || ($invoice['project_id'] ?? null) !== $order['project']
        || ($invoice['reference'] ?? null) !== $order['reference']
        || ($invoice['chain'] ?? null) !== 'ethereum' || ($invoice['asset'] ?? null) !== 'USDT'
        || ($invoice['decimals'] ?? null) !== 6
        || !is_string($invoice['id'] ?? null) || !preg_match('/\A(?!ck_)[A-Za-z0-9_-]{1,120}\z/', $invoice['id'])
        || !in_array($invoice['status'] ?? null, STATES, true)) {
        throw new UnexpectedValueException('Unexpected invoice.');
    }

    $quote = units($order['amount']);
    $assigned = units($invoice['amount'] ?? null);
    if (units($invoice['asked'] ?? null) !== $quote || $assigned !== ($invoice['amount_raw'] ?? null)
        || strlen($assigned) < strlen($quote) || (strlen($assigned) === strlen($quote) && strcmp($assigned, $quote) < 0)) {
        throw new UnexpectedValueException('Invoice amount does not match the order.');
    }
    if ($previous !== null && ($invoice['id'] !== $previous['id'] || units($previous['amount']) !== $assigned)) {
        throw new UnexpectedValueException('Invoice changed.');
    }
    if ($invoice['status'] === 'paid' && (($invoice['paid'] ?? null) !== $assigned
        || (array_key_exists('needs_decision', $invoice) && $invoice['needs_decision'] !== false))) {
        throw new UnexpectedValueException('Check the payment.');
    }
    return array_intersect_key($invoice, array_flip(['id', 'status', 'amount']));
}

function advance(?Cryptanio $api, array $order, string $operation, ?array $previous, string $action): array
{
    $allowed = $previous === null ? ['create'] : ['refresh'];
    if ($api === null && ($previous['status'] ?? null) === 'pending') {
        $allowed[] = 'confirm';
    }
    if (!in_array($action, $allowed, true)) {
        throw new InvalidArgumentException('Unexpected checkout action.');
    }

    if ($api !== null) {
        $health = $api->getHealth();
        if (($health['status'] ?? null) !== 'ok' || !is_array($health['capabilities'] ?? null)
            || !array_is_list($health['capabilities']) || !in_array('sandbox_v1', $health['capabilities'], true)) {
            throw new UnexpectedValueException('Sandbox unavailable.');
        }
        $invoice = $previous === null
            ? $api->createInvoice($order, $operation)
            : $api->getInvoice($previous['id']);
    } else {
        $paid = $action === 'confirm' || ($previous['status'] ?? null) === 'paid';
        // Demonstrate the small adjustment the API may make to distinguish invoices.
        $invoice = [
            'id' => 'demo-002', 'sandbox' => true, 'project_id' => $order['project'], 'reference' => $order['reference'],
            'chain' => 'ethereum', 'asset' => 'USDT', 'decimals' => 6, 'asked' => '12.5',
            'amount' => '12.500001', 'amount_raw' => '12500001',
            'paid' => $paid ? '12500001' : '0', 'status' => $paid ? 'paid' : 'pending',
        ];
    }
    return verifyInvoice($invoice, $order, $previous);
}
