#!/usr/bin/env bash
# Run from a checkout. Only build tools may fetch dependencies.
set -euo pipefail
cd "$(dirname "$0")/.."
unset CRYPTANIO_API_KEY CRYPTANIO_PROJECT_ID CRYPTANIO_BASE_URL
export PYTHONDONTWRITEBYTECODE=1 DOTNET_CLI_TELEMETRY_OPTOUT=1
if [ "$#" -eq 0 ]; then
    set -- python node typescript php go rust java csharp bash examples
fi
for target in "$@"; do
    printf '\n>>> %s\n' "$target"
    case "$target" in
        python) python3 -m unittest discover -s clients/python -p 'test_*.py' ;;
        node) node --test clients/node/cryptanio.test.mjs ;;
        typescript)
            tsc --noEmit --strict --target ES2022 --module nodenext clients/typescript/{health,types.test}.mts
            node --test clients/typescript/cryptanio.test.mts ;;
        php) php clients/php/Cryptanio.test.php ;;
        go) (cd clients/go && go vet ./... && go test -count=1 ./...) ;;
        rust) cargo test --locked --jobs 1 --manifest-path clients/rust/Cargo.toml ;;
        java) (cd clients/java && sh build.sh && java -cp build:build/gson.jar CryptanioTest) ;;
        csharp) dotnet run --disable-build-servers --project clients/csharp/tests/CryptanioTests.csproj ;;
        bash)
            shellcheck clients/bash/cryptanio.sh
            python3 clients/bash/test_client.py ;;
        examples)
            node --test examples/webhooks/webhook-node.test.mjs examples/sandbox.test.mjs examples/integration.test.mjs
            (cd examples/webhooks && go test -count=1 webhook-go.go webhook-go_test.go) ;;
        *) printf 'Unknown test group: %s\n' "$target" >&2; exit 2 ;;
    esac
done
