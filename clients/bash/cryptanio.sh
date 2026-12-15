#!/usr/bin/env bash
# Cryptanio REST v1. Run as a script. Set CRYPTANIO_API_KEY in the environment.
# Usage: cryptanio.sh operation [id | json | -] [idempotency-key]
# Use - to read one JSON request or filter object from stdin.
set +x
set +a
set -euo pipefail
umask 077
export LC_ALL=C

# Keep secrets out of curl's arguments, inherited environment and diagnostics.
unset api_key
api_key=${CRYPTANIO_API_KEY-}
unset CRYPTANIO_API_KEY
base=${CRYPTANIO_BASE_URL-https://api.cryptanio.com}
timeout=${CRYPTANIO_TIMEOUT-30}
op=${1-}
method=GET
auth=yes
stream=no
body=no
token=
filters=
status=0
retry=

fail() {
    jq -n -c --argjson status "$status" --arg code "$1" --arg message "$2" --arg retry "$retry" \
        '{status:$status,code:$code,message:$message,retry_after:($retry|select(length>0) // null)}' >&2
    exit 1
}
invalid() { fail invalid_argument "$1"; }

[[ "$timeout" =~ ^([1-9][0-9]?|[12][0-9]{2}|300)$ ]] || invalid 'Timeout must be 1–300 seconds.'
[[ ! "$api_key" =~ [[:cntrl:]] ]] || invalid 'Invalid API key.'
base=${base%/}
origin='^(https://[A-Za-z0-9.-]+|https?://(localhost|127\.0\.0\.1|\[::1\]))(:([1-9][0-9]{0,4}))?$'
if [[ ! "$base" =~ $origin ]] || (( ${BASH_REMATCH[4]:-0} > 65535 )); then
    invalid 'Use an HTTPS origin without a path. HTTP is only allowed on loopback.'
fi

case "$op" in
    getHealth)     path=/health; auth=no ;;
    listChains)    path=/chains; auth=no ;;
    listEndpoints) path=/endpoints ;;
    streamEvents)  path=/stream; stream=yes ;;
    listWatches)   path=/watches; filters='project chain limit before' ;;
    listInvoices)  path=/invoices; filters='project chain status limit before' ;;
    listEvents|listPayments)
        if [[ "$op" == listEvents ]]; then path=/events; else path=/payments; fi
        filters='project watch_id chain type address tx_id limit before' ;;
    getWatch|deleteWatch|getInvoice|cancelInvoice|deleteEndpoint)
        [[ $# == 2 && "$2" =~ [^[:space:]] && "$2" != . && "$2" != .. ]] ||
            invalid 'Supply one nonempty resource ID.'
        id=$(printf '%s' "$2" | jq -sRr '@uri')
        case "$op" in
            getWatch)       path="/watches/$id" ;;
            deleteWatch)    path="/watches/$id"; method=DELETE ;;
            getInvoice)     path="/invoices/$id" ;;
            cancelInvoice)  path="/invoices/$id/cancel"; method=POST ;;
            deleteEndpoint) path="/endpoints/$id"; method=DELETE ;;
        esac
        shift ;;
    createWatch|createInvoice|createEndpoint|simulate)
        method=POST
        body=yes
        case "$op" in
            createWatch)    path=/watches ;;
            createInvoice)  path=/invoices ;;
            createEndpoint) path=/endpoints ;;
            simulate)       path=/simulate ;;
        esac
        if [[ "$op" == createInvoice || "$op" == simulate ]]; then
            [[ $# == 3 && "$3" =~ ^[a-zA-Z0-9_-]{16,80}$ ]] ||
                invalid 'Add an idempotency key (16–80 letters, digits, underscores or hyphens).'
            token=$3
        else
            [[ $# == 2 ]] || invalid 'Supply one JSON body or - for stdin.'
        fi ;;
    *) invalid 'Expected a REST v1 operation such as getHealth, listEvents or createInvoice.' ;;
esac
if [[ "$body" == no ]]; then
    [[ $# == 1 || ( $# == 2 && -n "$filters" ) ]] || invalid 'Unexpected arguments.'
fi
[[ "$auth" == no || -n "$api_key" ]] || invalid 'This operation requires CRYPTANIO_API_KEY.'

temp=$(mktemp -d "${TMPDIR:-/tmp}/cryptanio.XXXXXXXX")
trap 'rm -f "$temp/request" "$temp/response" "$temp/status" "$temp/retry"; rmdir "$temp"' EXIT
if [[ "$body" == yes || ( -n "$filters" && $# == 2 ) ]]; then
    if [[ "$2" == - ]]; then cat; else printf '%s' "$2"; fi > "$temp/request"
    if [[ "$body" == yes ]]; then
        # Validate but never reserialize numbers or rewrite the request.
        jq -es 'length == 1 and (.[0] | type == "object" and
            all(to_entries[]; if (.key | IN("amount","amount_raw","min_amount","invoice_amount","tolerance"))
                then (.value|type == "string") else true end))' "$temp/request" >/dev/null 2>&1 ||
            invalid 'Supply a single JSON object with monetary amounts as strings.'
    else
        query=$(jq -ers --arg allowed "$filters" '
            if length != 1 or (.[0]|type != "object") then error("Expected filters") else .[0] end |
            [to_entries[] | .key as $name |
                if ($allowed|split(" ")|index($name)) == null then error("Unknown filter")
                elif .value == null then empty
                elif ($name == "limit" and (.value|type == "number" and floor == . and . >= 1 and . <= 200))
                    or ($name != "limit" and (.value|type == "string"))
                then $name + "=" + (.value|tostring|@uri) else error("Invalid filter") end
            ] | join("&")' "$temp/request" 2>/dev/null) ||
            invalid 'Check the filter names and string values. Limit must be an integer from 1 to 200.'
        if [[ -n "$query" ]]; then path="$path?$query"; fi
    fi
fi

headers() {
    if [[ "$stream" == yes ]]; then
        printf 'Accept: text/event-stream\n'
    else
        printf 'Accept: application/json\n'
    fi
    if [[ "$auth" == yes ]]; then printf 'Authorization: Bearer %s\n' "$api_key"; fi
    if [[ -n "$token" ]]; then printf 'Idempotency-Key: %s\n' "$token"; fi
    if [[ "$body" == yes ]]; then printf 'Content-Type: application/json\n'; fi
}

# Read the final header block before exposing SSE bytes. Never forward an
# HTTP error page to the stream consumer. Bound other bodies to 8 MiB + 1.
receive() {
    local proto code line mime retry=''
    shopt -s nocasematch
    while IFS=$' \r' read -r proto code _; do
        [[ "$proto" == HTTP/* && "$code" =~ ^[1-5][0-9]{2}$ ]] || return 1
        mime=
        retry=
        while IFS= read -r line; do
            line=${line%$'\r'}
            [[ -n "$line" ]] || break
            if [[ "$line" =~ ^Content-Type:[[:space:]]*([^[:space:]\;]+) ]]; then mime=${BASH_REMATCH[1]}; fi
            if [[ "$line" =~ ^Retry-After:[[:space:]]*([0-9]+)$ ]]; then retry=${BASH_REMATCH[1]}; fi
        done
        [[ "$code" != 1?? ]] || continue
        printf '%s\n' "$code" > "$temp/status"
        printf '%s\n' "$retry" > "$temp/retry"
        if [[ "$stream" == yes && "$code" == 2?? ]]; then
            [[ "$mime" == text/event-stream ]] || return 2
            cat
        else
            head -c 8388609 > "$temp/response"
        fi
        return
    done
    return 1
}

# --disable must come first. Ignore .curlrc, do not retry or follow redirects.
args=(--disable --silent --no-buffer --globoff --suppress-connect-headers
      --noproxy "localhost,127.0.0.1,::1" --max-time "$timeout" --request "$method"
      --include --header @- --url "$base/v1$path")
if [[ "$body" == yes ]]; then args+=(--data-binary "@$temp/request"); fi
set +e
headers | curl "${args[@]}" | receive
result=("${PIPESTATUS[@]}")
set -e
if [[ -f "$temp/status" ]]; then
    read -r status < "$temp/status"
    read -r retry < "$temp/retry"
fi
if [[ "$status" == 3?? ]]; then fail redirect_not_followed 'API redirects are not followed.'; fi
if [[ ${result[2]} == 2 ]]; then fail unreadable_response 'Expected an event stream.'; fi
if [[ -f "$temp/response" ]] && (( $(wc -c < "$temp/response") > 8388608 )); then
    fail response_too_large 'API response exceeds 8 MiB.'
fi
if [[ ${result[1]} == 28 ]]; then fail timeout 'Request timed out.'; fi
if [[ "${result[*]}" != '0 0 0' ]]; then fail transport_error 'Unable to read the API response.'; fi
if [[ "$stream" == yes && "$status" == 2?? ]]; then exit 0; fi
if [[ "$status" == 204 && ! -s "$temp/response" ]]; then printf 'null\n'; exit 0; fi
jq -es 'length == 1 and (.[0]|type == "object")' "$temp/response" >/dev/null 2>&1 ||
    fail unreadable_response 'The API returned invalid JSON.'
if [[ "$status" != 2?? ]]; then
    printf '%s' "$api_key" | jq -c --rawfile key /dev/stdin --argjson status "$status" --arg retry "$retry" '
        def clean($fallback):
            if type != "string" then $fallback
            elif $key == "" then . else split($key)|join("[redacted]") end;
        if (.error|type) == "object" then .error else {} end |
        {status:$status, code:(.code|clean("http_error")),
         message:(.message|clean("The API request failed.")),
         retry_after:($retry|select(length>0) // null)}' "$temp/response" >&2
    exit 1
fi
cat "$temp/response"
