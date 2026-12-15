package cryptanio

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync/atomic"
	"testing"
	"time"
)

func TestOperations(t *testing.T) {
	var calls atomic.Int32
	var streamClosed atomic.Bool
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		calls.Add(1)
		if r.URL.Path == "/v1/stream" {
			if r.Header.Get("Accept") != "text/event-stream" || r.Header.Get("Authorization") != "Bearer qa-key" {
				t.Error("stream headers")
			}
			w.Header().Set("Content-Type", "text/event-stream")
			fmt.Fprint(w, "event: payment.confirmed\ndata: {\"id\":\"42\"}\n\n")
			w.(http.Flusher).Flush()
			<-r.Context().Done()
			streamClosed.Store(true)
			return
		}
		if r.URL.Path == "/v1/health" || r.URL.Path == "/v1/chains" {
			if r.Header.Get("Authorization") != "" {
				t.Error("public auth leak")
			}
		} else if r.Header.Get("Authorization") != "Bearer qa-key" {
			t.Error("missing auth")
		}
		var body any
		if r.Body != nil {
			_ = json.NewDecoder(r.Body).Decode(&body)
		}
		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(map[string]any{"id": "9007199254740995", "amount": "12345678901234567890.000000000000000001", "next_before": "990000000000000001", "method": r.Method, "path": r.URL.EscapedPath(), "query": r.URL.Query(), "body": body, "key": r.Header.Get("Idempotency-Key")})
	}))
	defer srv.Close()
	c, err := New("qa-key", srv.URL, time.Second)
	if err != nil {
		t.Fatal(err)
	}
	ctx := context.Background()
	id := "9/ +?é"
	body := map[string]any{"project": "9007199254740995", "chain": "ethereum", "amount": "12345678901234567890.000000000000000001", "label": "Имя \"\n"}
	query := map[string]any{"project": "p +?é", "limit": 7, "before": "990000000000000001"}
	tests := []struct {
		name, method, path         string
		invoke                     func() (map[string]any, error)
		hasBody, hasQuery, invoice bool
	}{
		{"CreateWatch", "POST", "/v1/watches", func() (map[string]any, error) { return c.CreateWatch(ctx, body) }, true, false, false},
		{"ListWatches", "GET", "/v1/watches", func() (map[string]any, error) { return c.ListWatches(ctx, query) }, false, true, false},
		{"GetWatch", "GET", "/v1/watches/9%2F%20+%3F%C3%A9", func() (map[string]any, error) { return c.GetWatch(ctx, id) }, false, false, false},
		{"DeleteWatch", "DELETE", "/v1/watches/9%2F%20+%3F%C3%A9", func() (map[string]any, error) { return c.DeleteWatch(ctx, id) }, false, false, false},
		{"ListEvents", "GET", "/v1/events", func() (map[string]any, error) { return c.ListEvents(ctx, query) }, false, true, false},
		{"ListPayments", "GET", "/v1/payments", func() (map[string]any, error) { return c.ListPayments(ctx, query) }, false, true, false},
		{"CreateInvoice", "POST", "/v1/invoices", func() (map[string]any, error) { return c.CreateInvoice(ctx, body, "qa_order_00000001") }, true, false, true},
		{"Simulate", "POST", "/v1/simulate", func() (map[string]any, error) { return c.Simulate(ctx, body, "qa_order_00000001") }, true, false, true},
		{"ListInvoices", "GET", "/v1/invoices", func() (map[string]any, error) { return c.ListInvoices(ctx, query) }, false, true, false},
		{"GetInvoice", "GET", "/v1/invoices/9%2F%20+%3F%C3%A9", func() (map[string]any, error) { return c.GetInvoice(ctx, id) }, false, false, false},
		{"CancelInvoice", "POST", "/v1/invoices/9%2F%20+%3F%C3%A9/cancel", func() (map[string]any, error) { return c.CancelInvoice(ctx, id) }, false, false, false},
		{"CreateEndpoint", "POST", "/v1/endpoints", func() (map[string]any, error) { return c.CreateEndpoint(ctx, body) }, true, false, false},
		{"ListEndpoints", "GET", "/v1/endpoints", func() (map[string]any, error) { return c.ListEndpoints(ctx) }, false, false, false},
		{"DeleteEndpoint", "DELETE", "/v1/endpoints/9%2F%20+%3F%C3%A9", func() (map[string]any, error) { return c.DeleteEndpoint(ctx, id) }, false, false, false},
		{"GetHealth", "GET", "/v1/health", func() (map[string]any, error) { return c.GetHealth(ctx) }, false, false, false},
		{"ListChains", "GET", "/v1/chains", func() (map[string]any, error) { return c.ListChains(ctx) }, false, false, false},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			out, err := test.invoke()
			if err != nil {
				t.Fatal(err)
			}
			if out["method"] != test.method || out["path"] != test.path {
				t.Fatalf("route: %v", out)
			}
			if out["id"] != "9007199254740995" || out["amount"] != body["amount"] || out["next_before"] != query["before"] {
				t.Fatal("precision/cursor lost")
			}
			if test.hasBody && out["body"].(map[string]any)["label"] != body["label"] {
				t.Fatal("body changed")
			}
			if !test.hasBody && out["body"] != nil {
				t.Fatal("unexpected body")
			}
			q := out["query"].(map[string]any)
			if test.hasQuery && q["project"].([]any)[0] != query["project"] {
				t.Fatal("query changed")
			}
			if !test.hasQuery && len(q) != 0 {
				t.Fatal("unexpected query")
			}
			if test.invoice && out["key"] != "qa_order_00000001" {
				t.Fatal("missing idempotency key")
			}
		})
	}
	a, _ := c.CreateInvoice(ctx, body, "qa_order_00000001")
	b, _ := c.CreateInvoice(ctx, body, "qa_order_00000001")
	if a["id"] != b["id"] || a["key"] != b["key"] {
		t.Fatal("stable repeat key")
	}
	stream, err := c.StreamEvents(ctx)
	if err != nil {
		t.Fatal(err)
	}
	buf := make([]byte, 100)
	n, err := stream.Read(buf)
	if err != nil || !strings.Contains(string(buf[:n]), "payment.confirmed") {
		t.Fatal("stream read", err)
	}
	_ = stream.Close()
	deadline := time.Now().Add(time.Second)
	for !streamClosed.Load() && time.Now().Before(deadline) {
		time.Sleep(time.Millisecond)
	}
	if !streamClosed.Load() {
		t.Fatal("stream not closed")
	}
	if calls.Load() != int32(len(tests)+3) {
		t.Fatalf("unexpected HTTP count %d", calls.Load())
	}
}

func TestFailures(t *testing.T) {
	var calls atomic.Int32
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		calls.Add(1)
		switch r.URL.Path {
		case "/v1/watches/redirect":
			w.Header().Set("Location", "/forbidden")
			w.WriteHeader(302)
		case "/v1/watches/conflict":
			w.WriteHeader(409)
			fmt.Fprint(w, `{"error":{"code":"conflict","message":"qa-secret failed"}}`)
		case "/v1/watches/rate":
			w.Header().Set("Retry-After", "12")
			w.WriteHeader(429)
			fmt.Fprint(w, `{"error":{"code":"rate_limited","message":"Wait"}}`)
		case "/v1/watches/bad":
			fmt.Fprint(w, `{"id":`)
		case "/v1/watches/trailing":
			fmt.Fprint(w, `{"id":"1"} {}`)
		case "/v1/watches/large":
			fmt.Fprint(w, strings.Repeat(" ", maxJSONBytes+1))
		case "/v1/watches/slow":
			time.Sleep(100 * time.Millisecond)
			fmt.Fprint(w, `{}`)
		case "/v1/watches/numeric":
			fmt.Fprint(w, `{"number":9007199254740995}`)
		case "/v1/watches/empty":
			w.WriteHeader(204)
		case "/v1/stream":
			fmt.Fprint(w, `{}`)
		default:
			t.Error("unexpected request", r.URL.Path)
		}
	}))
	defer srv.Close()
	c, _ := New("qa-secret", srv.URL, time.Second)
	ctx := context.Background()
	for _, test := range []struct {
		id, code string
		status   int
	}{{"redirect", "http_error", 302}, {"conflict", "conflict", 409}, {"rate", "rate_limited", 429}, {"bad", "invalid_response", 200}, {"trailing", "invalid_response", 200}, {"large", "response_too_large", 200}} {
		t.Run(test.id, func(t *testing.T) {
			before := calls.Load()
			_, err := c.GetWatch(ctx, test.id)
			var e *APIError
			if !errors.As(err, &e) || e.Code != test.code || e.Status != test.status || strings.Contains(e.Error(), "qa-secret") {
				t.Fatalf("wrong error %v", err)
			}
			if test.id == "rate" && e.RetryAfter != "12" {
				t.Fatal("Retry-After missing")
			}
			if calls.Load() != before+1 {
				t.Fatal("automatic retry/redirect")
			}
		})
	}
	if out, err := c.GetWatch(ctx, "numeric"); err != nil || out["number"].(json.Number).String() != "9007199254740995" {
		t.Fatal("number precision", err)
	}
	if out, err := c.GetWatch(ctx, "empty"); err != nil || out != nil {
		t.Fatal("204", err)
	}
	if body, err := c.StreamEvents(ctx); err == nil || body != nil {
		t.Fatal("invalid SSE accepted")
	}
	before := calls.Load()
	for _, invoke := range []func() error{
		func() error { _, e := c.GetWatch(ctx, ""); return e }, func() error { _, e := c.GetWatch(ctx, ".."); return e },
		func() error { _, e := c.ListWatches(ctx, map[string]any{"unknown": "x"}); return e },
		func() error { _, e := c.ListEvents(ctx, map[string]any{"limit": 201}); return e },
		func() error { _, e := c.CreateWatch(ctx, nil); return e },
		func() error { _, e := c.CreateInvoice(ctx, map[string]any{}, "short"); return e },
	} {
		if invoke() == nil {
			t.Fatal("validation accepted")
		}
	}
	if calls.Load() != before {
		t.Fatal("invalid input sent")
	}
	timed, _ := New("qa-secret", srv.URL, 10*time.Millisecond)
	_, err := timed.GetWatch(ctx, "slow")
	var e *APIError
	if !errors.As(err, &e) || e.Code != "timeout" {
		t.Fatal("timeout", err)
	}
	for _, origin := range []string{"http://example.com", "https://user:pw@example.com", "https://example.com/path", "https://example.com?x=1", "https://example.com#x", "file:///tmp/x"} {
		if _, err := New("", origin, 0); err == nil {
			t.Fatal("origin accepted", origin)
		}
	}
	if _, err := New("x\nkey", srv.URL, 0); err == nil {
		t.Fatal("key accepted")
	}
	if _, err := New("", srv.URL, -time.Second); err == nil {
		t.Fatal("timeout accepted")
	}
	public, _ := New("", srv.URL, 0)
	if _, err := public.ListEndpoints(ctx); err == nil {
		t.Fatal("missing key accepted")
	}
}
