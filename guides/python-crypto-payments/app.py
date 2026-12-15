"""Run one test checkout on loopback. No credentials or network calls in demo mode."""
import hashlib
import os
from pathlib import Path
import re
import secrets
import sys

from flask import Flask, abort, redirect, render_template, request

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "clients/python"))
from cryptanio import ApiError, Cryptanio

PRICE = "0.01"
STATES = {"pending", "seen", "partial", "paid", "overpaid", "underpaid", "late", "expired", "canceled"}


def wei(value):
    """Convert a positive decimal string to a string of wei without a float."""
    if not isinstance(value, str) or not re.fullmatch(r"[0-9]{1,60}(?:\.[0-9]{1,18})?", value):
        raise ValueError("Invalid ETH amount")
    whole, _, fraction = value.partition(".")
    result = (whole + fraction.ljust(18, "0")).lstrip("0")
    if not result:
        raise ValueError("Zero amount")
    return result


def verify(invoice, order, previous):
    """Keep only fields needed by the UI. A different order can never settle this one."""
    if (not isinstance(invoice, dict) or invoice.get("sandbox") is not True
            or invoice.get("project_id") != order["project"] or invoice.get("reference") != order["reference"]
            or invoice.get("chain") != "ethereum" or invoice.get("asset") != "ETH" or invoice.get("decimals") != 18
            or not isinstance(invoice.get("id"), str) or not re.fullmatch(r"(?!ck_)[A-Za-z0-9_-]{1,120}", invoice["id"])
            or not isinstance(invoice.get("status"), str) or invoice["status"] not in STATES):
        raise ValueError("Unexpected invoice")

    quote = wei(order["amount"])
    assigned = wei(invoice.get("amount"))
    if wei(invoice.get("asked")) != quote or assigned != invoice.get("amount_raw") or int(assigned) < int(quote):
        raise ValueError("Invoice amount does not match the order")
    if previous and (previous["id"] != invoice["id"] or wei(previous["amount"]) != assigned):
        raise ValueError("Invoice changed")
    if invoice["status"] == "paid" and (invoice.get("paid") != assigned or invoice.get("needs_decision", False) is not False):
        raise ValueError("Check the payment")
    return {name: invoice[name] for name in ("id", "amount", "status")}


def create_app(env):
    app = Flask(__name__)
    app.config.update(TRUSTED_HOSTS=["127.0.0.1"], MAX_CONTENT_LENGTH=2048)
    mode = env.get("CRYPTANIO_MODE", "demo")
    api = None
    if mode == "sandbox":
        key = env.get("CRYPTANIO_API_KEY", "")
        project = env.get("CRYPTANIO_PROJECT_ID", "")
        operation = env.get("CRYPTANIO_IDEMPOTENCY_KEY", "")
        if (not re.fullmatch(r"ck_test_[A-Za-z0-9_-]+", key)
                or not re.fullmatch(r"(?!ck_)[A-Za-z0-9_-]{1,120}", project)
                or not re.fullmatch(r"(?!ck_)[A-Za-z0-9_-]{16,80}", operation)):
            raise ValueError("Set a test API key, project ID and unique operation key on the server.")
        api = Cryptanio(key)
    elif mode == "demo":
        project, operation = "offline", "demo-workshop-order"
    else:
        raise ValueError("Select demo or sandbox.")
    order = {"project": project, "chain": "ethereum", "asset": "ETH", "amount": PRICE,
             "reference": "workshop-" + hashlib.sha256(operation.encode()).hexdigest()[:20]}
    csrf = secrets.token_hex(24)
    current = None

    @app.after_request
    def protect(response):
        response.headers["Cache-Control"] = "no-store"
        response.headers["Content-Security-Policy"] = "default-src 'none'; style-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"
        return response

    @app.route("/", methods=["GET", "POST"])
    def checkout():
        nonlocal current
        if request.query_string:
            abort(400)
        if request.method == "GET" or request.method == "HEAD":
            return render_template("checkout.html", mode=mode, price=PRICE, invoice=current, csrf=csrf)

        if set(request.form) != {"csrf", "action"} or any(len(request.form.getlist(k)) != 1 for k in request.form):
            abort(400)
        if not secrets.compare_digest(request.form["csrf"].encode(), csrf.encode()):
            abort(403)
        action = request.form["action"]
        allowed = {"refresh"} if current else {"create"}
        if not api and current and current["status"] == "pending":
            allowed.add("confirm")
        if action not in allowed:
            abort(409)

        try:
            if api:
                health = api.get_health()
                if (not isinstance(health, dict) or health.get("status") != "ok"
                        or not isinstance(health.get("capabilities"), list) or "sandbox_v1" not in health["capabilities"]):
                    raise ValueError("Sandbox unavailable")
                result = api.get_invoice(current["id"]) if current else api.create_invoice(order, operation)
            else:
                paid = action == "confirm" or (current and current["status"] == "paid")
                result = {"id": "demo-001", "sandbox": True, "project_id": project, "reference": order["reference"],
                          "chain": "ethereum", "asset": "ETH", "decimals": 18, "asked": PRICE,
                          "amount": PRICE, "amount_raw": wei(PRICE), "paid": wei(PRICE) if paid else "0",
                          "status": "paid" if paid else "pending"}
            current = verify(result, order, current)
        except (ApiError, ValueError):
            if current:
                current["status"] = "unverified"
            return render_template("checkout.html", mode=mode, price=PRICE, invoice=current, csrf=csrf,
                                   error="Cannot verify this invoice. Check Sandbox, then retry the same step."), 502
        return redirect("/", 303)

    return app


if __name__ == "__main__":
    try:
        checkout_app = create_app(os.environ)
    except ValueError as error:
        raise SystemExit(str(error)) from None
    checkout_app.run(host="127.0.0.1", port=5051, debug=False, use_reloader=False, threaded=False)
