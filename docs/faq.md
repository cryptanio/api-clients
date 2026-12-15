# Frequently asked questions

**English** · [简体中文](zh-CN/faq.md) · [Español](es/faq.md) · [Português](pt/faq.md) · [Deutsch](de/faq.md) · [Français](fr/faq.md) · [Русский](ru/faq.md) · [한국어](ko/faq.md) · [日本語](ja/faq.md)

[Home](../README.md) · [Quick start](quick-start.md) · [API reference](api.md) · [Examples](../examples/README.md)

## Can I try this without an account?

Health and supported networks are public. Simulating a payment requires a test key.

## Which checkout link should I send?

For an interactive invoice, send the buyer the exact `checkout_url` returned by creation. Links from later reads are view-only.

## Does a checkout redirect confirm payment?

Check the invoice through the API or a verified webhook. Match the order and payment details before delivering anything.

## Can I retry a timed-out request?

For invoice creation and simulation, retry the same body with the same `Idempotency-Key`. Check the resulting state first for other writes.

[Authentication](authentication.md) · [Sandbox](sandbox.md) · [Errors and safe retries](errors.md) · [Networks and limits](limits.md) · [OpenAPI 3.1](../openapi/openapi.json)
