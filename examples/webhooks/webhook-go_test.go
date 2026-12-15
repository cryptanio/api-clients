package webhook

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"strconv"
	"strings"
	"testing"
	"time"
)

const exampleSecret = "example-webhook-secret"
const exampleNow int64 = 1791288000

var exampleBody = []byte(`{"schema_version":"v1","event_id":"1003","event_type":"payment.confirmed","payer":{"comment":"Спасибо!"}}`)

func exampleSign(body []byte, timestamp string) string {
	mac := hmac.New(sha256.New, []byte(exampleSecret))
	mac.Write([]byte(timestamp + "."))
	mac.Write(body)
	return hex.EncodeToString(mac.Sum(nil))
}

func TestVerifyWebhook(t *testing.T) {
	ts := strconv.FormatInt(exampleNow, 10)
	sig := exampleSign(exampleBody, ts)
	if !VerifyWebhook(exampleSecret, ts, exampleBody, sig, exampleNow) ||
		!VerifyWebhook(exampleSecret, ts, exampleBody, strings.ToUpper(sig), exampleNow) {
		t.Fatal("исходные байты не прошли проверку")
	}
	if VerifyWebhook(exampleSecret, ts, append([]byte(" "), exampleBody...), sig, exampleNow) ||
		VerifyWebhook("another-secret", ts, exampleBody, sig, exampleNow) {
		t.Fatal("изменённое тело или секрет прошли проверку")
	}
	for _, invalid := range []string{"", "abc", strings.Repeat("x", 64), strings.Repeat("0", 63), strings.Repeat("0", 65)} {
		if VerifyWebhook(exampleSecret, ts, exampleBody, invalid, exampleNow) {
			t.Fatalf("неверная подпись прошла проверку: %q", invalid)
		}
	}
	for _, invalid := range []string{"", "NaN", "Infinity", "1e9", "+1791288000", " 1791288000", "01791288000", "9223372036854775808", "-1"} {
		if VerifyWebhook(exampleSecret, invalid, exampleBody, sig, exampleNow) {
			t.Fatalf("неверное время прошло проверку: %q", invalid)
		}
	}
	if VerifyWebhook("", ts, exampleBody, sig, exampleNow) ||
		VerifyWebhook(exampleSecret, ts, nil, sig, exampleNow) ||
		VerifyWebhook(exampleSecret, ts, exampleBody, sig, -1) ||
		VerifyWebhook(exampleSecret, ts, exampleBody, sig, exampleNow, exampleNow) {
		t.Fatal("неверные аргументы прошли проверку")
	}
}

func TestWebhookFreshness(t *testing.T) {
	for _, delta := range []int64{-301, -300, 300, 301} {
		ts := strconv.FormatInt(exampleNow+delta, 10)
		got := VerifyWebhook(exampleSecret, ts, exampleBody, exampleSign(exampleBody, ts), exampleNow)
		if want := delta >= -300 && delta <= 300; got != want {
			t.Fatalf("delta=%d: got %t, want %t", delta, got, want)
		}
	}
	ts := strconv.FormatInt(time.Now().Unix(), 10)
	if !VerifyWebhook(exampleSecret, ts, exampleBody, exampleSign(exampleBody, ts)) {
		t.Fatal("проверка с текущим временем не прошла")
	}
}

func TestReadSignedWebhook(t *testing.T) {
	ts := strconv.FormatInt(exampleNow, 10)
	sig := exampleSign(exampleBody, ts)
	event, err := ReadSignedWebhook(exampleSecret, ts, exampleBody, sig, "1003", "payment.confirmed", exampleNow)
	if err != nil || event.EventID != "1003" || event.EventType != "payment.confirmed" {
		t.Fatalf("event=%+v err=%v", event, err)
	}
	for _, headers := range [][2]string{{"1004", "payment.confirmed"}, {"1003", "payment.pending"}} {
		if event, err := ReadSignedWebhook(exampleSecret, ts, exampleBody, sig, headers[0], headers[1], exampleNow); err == nil || event != nil {
			t.Fatal("заголовки заменили данные подписанного тела")
		}
	}
	if event, err := ReadSignedWebhook(exampleSecret, ts, exampleBody, "bad", "", "", exampleNow); err == nil || event != nil {
		t.Fatal("непроверенное тело разобрано")
	}
	for _, body := range [][]byte{[]byte("{"), []byte("null"), []byte("[]"), []byte("{}"),
		[]byte(`{"schema_version":"v1","event_id":3,"event_type":"payment.confirmed"}`),
		[]byte(`{"schema_version":"v2","event_id":"1003","event_type":"payment.confirmed"}`),
		append(append([]byte(nil), exampleBody[:len(exampleBody)-1]...), 0xff, '}')} {
		if event, err := ReadSignedWebhook(exampleSecret, ts, body, exampleSign(body, ts), "", "", exampleNow); err == nil || event != nil {
			t.Fatalf("некорректное тело принято: %q", body)
		}
	}
	future := []byte(`{"schema_version":"v1","event_id":"1005","event_type":"future.event","new_field":true}`)
	if _, err := ReadSignedWebhook(exampleSecret, ts, future, exampleSign(future, ts), "", "", exampleNow); err != nil {
		t.Fatal("новый тип/поле должен быть доступен для явной обработки", err)
	}
}
