<?php
declare(strict_types=1);
require __DIR__ . '/Cryptanio.php';

echo json_encode((new Cryptanio())->getHealth(), JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR), PHP_EOL;
