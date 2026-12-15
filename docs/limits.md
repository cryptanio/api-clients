# Networks and limits

**English** · [简体中文](zh-CN/limits.md) · [Español](es/limits.md) · [Português](pt/limits.md) · [Deutsch](de/limits.md) · [Français](fr/limits.md) · [Русский](ru/limits.md) · [한국어](ko/limits.md) · [日本語](ja/limits.md)

[Home](../README.md) · [Quick start](quick-start.md) · [API reference](api.md) · [Examples](../examples/README.md)

Use chains on your selected API host for its network, asset, capability and confirmation catalog. Being listed in the general catalog does not guarantee a network is enabled in that environment or supports every operation. Check service quotas and budget in Account; prices are on the Pricing page.

The account's authenticated REST quota is 10 requests/s without a paid service, 50 requests/s with a paid service; short burst capacity is 20/100. Live keys share this quota. Sandbox has a separate quota of 2 requests/s with burst capacity 4. Exceeding it returns 429 with Retry-After. Service quotas and API rate limits are separate restrictions.

[Service pricing and quotas](https://cryptanio.com/pricing/)

[GET /v1/health Get API health](https://cryptanio.com/docs/reference/get-health/) [GET /v1/chains List networks](https://cryptanio.com/docs/reference/list-chains/)

[Sandbox](sandbox.md)

[Errors and safe retries](errors.md)
