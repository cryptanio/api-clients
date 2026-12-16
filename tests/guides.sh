#!/usr/bin/env bash
# Install guides/python-crypto-payments/requirements.txt first. No external services or secrets.
set -euo pipefail
cd "$(dirname "$0")/.."
unset CRYPTANIO_API_KEY CRYPTANIO_PROJECT_ID CRYPTANIO_MODE CRYPTANIO_DONATION_URL
export PYTHONDONTWRITEBYTECODE=1
python3 guides/python-crypto-payments/test_app.py
php -l guides/php-usdt-payments/checkout.php
php -l guides/php-usdt-payments/public/index.php
python3 guides/php-usdt-payments/test_checkout.py
node --test --test-concurrency=1 guides/*/*.test.mjs
for demo in guides/*/{main,bot,server,shop,access,page}.mjs; do
    test -f "$demo" || continue
    printf 'Running %s\n' "$demo"
    result=$(node "$demo")
    test -n "$result"
done
