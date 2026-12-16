<?php
declare(strict_types=1);

ini_set('display_errors', '0');
require_once __DIR__ . '/../checkout.php';

header('Cache-Control: no-store');
header("Content-Security-Policy: default-src 'none'; style-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
if (!preg_match('/\A127\.0\.0\.1(?::[0-9]{1,5})?\z/', $_SERVER['HTTP_HOST'] ?? '')
    || ($_SERVER['REQUEST_URI'] ?? '') !== '/') {
    http_response_code(400);
    exit('Use the loopback address and root path.');
}
if (!in_array($_SERVER['REQUEST_METHOD'], ['GET', 'HEAD', 'POST'], true)) {
    http_response_code(405);
    exit;
}
try {
    [$mode, $api, $order, $operation] = settings();
} catch (InvalidArgumentException | CryptanioError $e) {
    http_response_code(500);
    exit('Check the mode, test key, project ID, operation key and PHP cURL extension.');
}

session_name('studio_checkout');
if (!session_start(['cookie_httponly' => true, 'cookie_samesite' => 'Strict', 'use_strict_mode' => true, 'use_only_cookies' => true])) {
    http_response_code(500);
    exit('Cannot open the checkout session.');
}
$scope = hash('sha256', $mode . json_encode($order, JSON_THROW_ON_ERROR));
if (($_SESSION['scope'] ?? null) !== $scope) {
    $_SESSION = ['scope' => $scope, 'csrf' => bin2hex(random_bytes(24))];
}
$current = $_SESSION['invoice'] ?? null;
$error = false;
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (count($_POST) !== 2 || !is_string($_POST['action'] ?? null) || !is_string($_POST['csrf'] ?? null)
        || !hash_equals($_SESSION['csrf'], $_POST['csrf'])) {
        http_response_code(403);
        exit('Reload the checkout page.');
    }
    try {
        $_SESSION['invoice'] = advance($api, $order, $operation, $current, $_POST['action']);
        header('Location: /', true, 303);
        exit;
    } catch (InvalidArgumentException $e) {
        http_response_code(409);
        exit('Reload the checkout page.');
    } catch (CryptanioError | UnexpectedValueException $e) {
        if ($current !== null) {
            $current['status'] = 'unverified';
            $_SESSION['invoice'] = $current;
        }
        $error = true;
        http_response_code(502);
    }
}

function escape(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Studio print · Cryptanio test checkout</title>
  <link rel="stylesheet" href="/checkout.css">
</head>
<body>
<main>
  <header><strong>Studio print</strong><span><?= $mode === 'sandbox' ? 'Sandbox' : 'Offline demo' ?></span></header>
  <h1><?= escape($current['amount'] ?? PRICE) ?> USDT</h1>
  <p>Test checkout on Ethereum (ERC-20). Do not send funds.</p>
  <dl>
    <dt>Order price</dt><dd><?= escape(PRICE) ?> USDT</dd>
    <dt>Invoice</dt><dd><?= escape($current['id'] ?? 'Not created') ?></dd>
    <dt>Status</dt><dd><?= escape($current['status'] ?? 'Ready') ?></dd>
  </dl>
  <?php if ($error): ?>
    <p role="alert">Cannot verify this invoice. Check Sandbox, then retry the same step.</p>
  <?php elseif (($current['status'] ?? null) === 'paid'): ?>
    <p role="status">Test payment confirmed. No real order was fulfilled.</p>
  <?php elseif ($current && $mode === 'sandbox'): ?>
    <p>Simulate the payment in your Sandbox account, then check the status here.</p>
  <?php endif; ?>
  <form method="post" action="/">
    <input type="hidden" name="csrf" value="<?= escape($_SESSION['csrf']) ?>">
    <?php if (!$current): ?>
      <button name="action" value="create">Create test invoice</button>
    <?php else: ?>
      <?php if ($mode === 'demo' && $current['status'] === 'pending'): ?>
        <button name="action" value="confirm">Simulate payment</button>
      <?php endif; ?>
      <button name="action" value="refresh">Check status</button>
    <?php endif; ?>
  </form>
</main>
</body>
</html>
