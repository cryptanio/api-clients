import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { readSignedWebhook, verifyWebhook } from "./webhook-node.mjs";

const secret = "example-webhook-secret";
const now = 1791288000;
const timestamp = String(now);
const body = Buffer.from('{"schema_version":"v1","event_id":"1003","event_type":"payment.confirmed","payer":{"comment":"Спасибо!"}}');
const sign = (rawBody, ts = timestamp) => createHmac("sha256", secret).update(ts).update(".").update(rawBody).digest("hex");
const signature = sign(body);

test("подпись исходных байтов; изменение тела отклоняется", () => {
  assert.equal(verifyWebhook(secret, timestamp, body, signature, now), true);
  assert.equal(verifyWebhook(secret, timestamp, body, signature.toUpperCase(), now), true);
  assert.equal(verifyWebhook(secret, timestamp, Buffer.from(body.toString().replace("Спасибо", "Hello")), signature, now), false);
  assert.equal(verifyWebhook("another-secret", timestamp, body, signature, now), false);
});

test("некорректная подпись или входные данные не вызывают исключение", () => {
  for (const invalid of ["", "abc", "x".repeat(64), "0".repeat(63), "0".repeat(65), null, undefined, []]) {
    assert.equal(verifyWebhook(secret, timestamp, body, invalid, now), false);
  }
  for (const invalid of ["", "NaN", "Infinity", "1e9", "+1791288000", " 1791288000", "01791288000", "9007199254740992", -1, null]) {
    assert.equal(verifyWebhook(secret, invalid, body, signature, now), false);
  }
  for (const invalid of [NaN, Infinity, -1, 1.5, "1791288000"]) {
    assert.equal(verifyWebhook(secret, timestamp, body, signature, invalid), false);
  }
  assert.equal(verifyWebhook("", timestamp, body, signature, now), false);
  assert.equal(verifyWebhook(secret, timestamp, body.toString(), signature, now), false);
  assert.equal(verifyWebhook(secret, timestamp, Buffer.alloc(0), signature, now), false);
});

test("окно свежести ±300 секунд, включая точные границы", () => {
  for (const delta of [-301, -300, 300, 301]) {
    const ts = String(now + delta);
    assert.equal(verifyWebhook(secret, ts, body, sign(body, ts), now), Math.abs(delta) <= 300);
  }
  const current = String(Math.floor(Date.now() / 1000));
  assert.equal(verifyWebhook(secret, current, body, sign(body, current)), true);
});

test("event_id/type берутся только из проверенного JSON; заголовки сверяются", () => {
  const headers = { "x-event-id": "1003", "x-event-type": "payment.confirmed" };
  const event = readSignedWebhook(secret, timestamp, body, signature, headers, now);
  assert.equal(event.event_id, "1003");
  assert.equal(event.event_type, "payment.confirmed");
  assert.equal(event.payer.comment, "Спасибо!");
  assert.equal(readSignedWebhook(secret, timestamp, body, signature, { ...headers, "x-event-type": "payment.pending" }, now), null);
  assert.equal(readSignedWebhook(secret, timestamp, body, signature, { ...headers, "x-event-id": "1004" }, now), null);
  assert.equal(readSignedWebhook(secret, timestamp, body, signature, { "x-event-type": ["payment.confirmed"] }, now), null);
  assert.equal(readSignedWebhook(secret, timestamp, body, "bad", headers, now), null);
  assert.equal(readSignedWebhook(secret, timestamp, body, signature, null, now), null);
});

test("невалидный JSON, envelope и UTF-8 отклоняются после проверки MAC", () => {
  for (const rawBody of [Buffer.from("{"), Buffer.from("null"), Buffer.from("[]"), Buffer.from("{}"),
    Buffer.from('{"schema_version":"v1","event_id":3,"event_type":"payment.confirmed"}'),
    Buffer.from('{"schema_version":"v2","event_id":"1003","event_type":"payment.confirmed"}'),
    Buffer.concat([body.subarray(0, body.length - 1), Buffer.from([0xff]), Buffer.from("}")])]) {
    assert.equal(readSignedWebhook(secret, timestamp, rawBody, sign(rawBody), {}, now), null);
  }
  const future = Buffer.from('{"schema_version":"v1","event_id":"1005","event_type":"future.event","new_field":true}');
  assert.equal(readSignedWebhook(secret, timestamp, future, sign(future), {}, now).new_field, true);
});
