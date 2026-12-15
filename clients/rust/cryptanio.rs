// Cryptanio 1.1.3 27 / public API v1
//! Клиент публичного API Cryptanio v1. Rust + reqwest blocking + serde_json.
//! Один вызов — один запрос: без повторов, redirect и автоматической пагинации.
//! SSE возвращается как Response; чтение и закрытие (drop) принадлежат вызывающему.

use reqwest::blocking::{Client, Response};
use reqwest::header::{HeaderValue, ACCEPT, AUTHORIZATION, CONTENT_TYPE, RETRY_AFTER};
use reqwest::{Method, Url};
use serde_json::Value;
use std::fmt;
use std::io::Read;
use std::net::IpAddr;
use std::time::Duration;

pub const DEFAULT_ORIGIN: &str = "https://api.cryptanio.com";
const MAX_JSON_BYTES: u64 = 8 * 1024 * 1024;
const WATCH_FILTERS: &[&str] = &["project", "chain", "limit", "before"];
const EVENT_FILTERS: &[&str] = &[
    "project", "watch_id", "chain", "type", "address", "tx_id", "limit", "before",
];
const INVOICE_FILTERS: &[&str] = &["project", "chain", "status", "limit", "before"];

/// Ошибка API или транспорта. Retry-After сохранён как строка (секунды или дата).
#[derive(Debug, Clone)]
pub struct ApiError {
    pub status: Option<u16>,
    pub code: String,
    pub message: String,
    pub retry_after: Option<String>,
}

impl fmt::Display for ApiError {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self.status {
            Some(status) => write!(formatter, "HTTP {status}: {}: {}", self.code, self.message),
            None => write!(formatter, "{}: {}", self.code, self.message),
        }
    }
}
impl std::error::Error for ApiError {}

/// Ключ хранится приватно; клиент намеренно не реализует Debug.
pub struct Cryptanio {
    http: Client,
    origin: Url,
    api_key: String,
}

impl Cryptanio {
    pub fn new(api_key: impl Into<String>) -> Result<Self, ApiError> {
        Self::with_options(api_key, DEFAULT_ORIGIN, Duration::from_secs(30))
    }

    /// HTTP разрешён только для локального тестового сервера. Таймаут действует и на SSE.
    pub fn with_options(
        api_key: impl Into<String>,
        origin: &str,
        timeout: Duration,
    ) -> Result<Self, ApiError> {
        let origin = Url::parse(origin).map_err(|_| invalid("Некорректный origin API"))?;
        let loopback = origin.host_str().is_some_and(|host| {
            host == "localhost"
                || host.trim_matches(['[', ']']).parse::<IpAddr>().is_ok_and(|ip| ip.is_loopback())
        });
        if !origin.username().is_empty()
            || origin.password().is_some()
            || origin.query().is_some()
            || origin.fragment().is_some()
            || origin.path() != "/"
            || origin.host_str().is_none()
            || !(origin.scheme() == "https" || (origin.scheme() == "http" && loopback))
        {
            return Err(invalid("Origin должен быть HTTPS без credentials, query, fragment и пути"));
        }
        if timeout.is_zero() || timeout > Duration::from_secs(300) {
            return Err(invalid("Таймаут должен быть больше нуля и не более 300 секунд"));
        }
        let api_key = api_key.into();
        if api_key.bytes().any(|byte| !(33..=126).contains(&byte)) {
            return Err(invalid("Ключ API должен содержать только печатные ASCII-символы без пробелов"));
        }
        let http = Client::builder()
            .redirect(reqwest::redirect::Policy::none())
            .retry(reqwest::retry::never())
            .timeout(timeout)
            .connect_timeout(timeout)
            .user_agent("Cryptanio-Rust-SDK")
            .build()
            .map_err(|_| invalid("Не удалось создать HTTP-клиент"))?;
        Ok(Self { http, origin, api_key })
    }

    pub fn create_watch(&self, body: &Value) -> Result<Value, ApiError> {
        self.json(Method::POST, "watches", None, None, &[], &[], Some(body), None, true)
    }
    pub fn list_watches(&self, filters: &[(&str, &str)]) -> Result<Value, ApiError> {
        self.json(Method::GET, "watches", None, None, filters, WATCH_FILTERS, None, None, true)
    }
    pub fn get_watch(&self, id: &str) -> Result<Value, ApiError> {
        self.json(Method::GET, "watches", Some(id), None, &[], &[], None, None, true)
    }
    pub fn delete_watch(&self, id: &str) -> Result<Value, ApiError> {
        self.json(Method::DELETE, "watches", Some(id), None, &[], &[], None, None, true)
    }
    pub fn list_events(&self, filters: &[(&str, &str)]) -> Result<Value, ApiError> {
        self.json(Method::GET, "events", None, None, filters, EVENT_FILTERS, None, None, true)
    }
    pub fn list_payments(&self, filters: &[(&str, &str)]) -> Result<Value, ApiError> {
        self.json(Method::GET, "payments", None, None, filters, EVENT_FILTERS, None, None, true)
    }
    /// Один логический заказ сохраняет один и тот же ключ и тело при ручном повторе.
    pub fn create_invoice(&self, body: &Value, idempotency_key: &str) -> Result<Value, ApiError> {
        if !(16..=80).contains(&idempotency_key.len())
            || !idempotency_key.bytes().all(|byte| byte.is_ascii_alphanumeric() || matches!(byte, b'_' | b'-'))
        {
            return Err(invalid("Idempotency-Key: 16–80 ASCII-букв, цифр, дефисов или подчёркиваний"));
        }
        self.json(Method::POST, "invoices", None, None, &[], &[], Some(body), Some(idempotency_key), true)
    }
    pub fn simulate(&self, body: &Value, idempotency_key: &str) -> Result<Value, ApiError> {
        if !(16..=80).contains(&idempotency_key.len())
            || !idempotency_key.bytes().all(|byte| byte.is_ascii_alphanumeric() || matches!(byte, b'_' | b'-'))
        {
            return Err(invalid("Idempotency-Key: 16–80 ASCII-букв, цифр, дефисов или подчёркиваний"));
        }
        self.json(Method::POST, "simulate", None, None, &[], &[], Some(body), Some(idempotency_key), true)
    }
    pub fn list_invoices(&self, filters: &[(&str, &str)]) -> Result<Value, ApiError> {
        self.json(Method::GET, "invoices", None, None, filters, INVOICE_FILTERS, None, None, true)
    }
    pub fn get_invoice(&self, id: &str) -> Result<Value, ApiError> {
        self.json(Method::GET, "invoices", Some(id), None, &[], &[], None, None, true)
    }
    pub fn cancel_invoice(&self, id: &str) -> Result<Value, ApiError> {
        self.json(Method::POST, "invoices", Some(id), Some("cancel"), &[], &[], None, None, true)
    }
    pub fn create_endpoint(&self, body: &Value) -> Result<Value, ApiError> {
        self.json(Method::POST, "endpoints", None, None, &[], &[], Some(body), None, true)
    }
    pub fn list_endpoints(&self) -> Result<Value, ApiError> {
        self.json(Method::GET, "endpoints", None, None, &[], &[], None, None, true)
    }
    pub fn delete_endpoint(&self, id: &str) -> Result<Value, ApiError> {
        self.json(Method::DELETE, "endpoints", Some(id), None, &[], &[], None, None, true)
    }
    pub fn get_health(&self) -> Result<Value, ApiError> {
        self.json(Method::GET, "health", None, None, &[], &[], None, None, false)
    }
    pub fn list_chains(&self) -> Result<Value, ApiError> {
        self.json(Method::GET, "chains", None, None, &[], &[], None, None, false)
    }
    pub fn stream_events(&self) -> Result<Response, ApiError> {
        let response = self.send(Method::GET, "stream", None, None, &[], &[], None, None, true, true)?;
        if !response.status().is_success() {
            return Err(self.decode_error(response));
        }
        let content_type = response.headers().get(CONTENT_TYPE).and_then(|header| header.to_str().ok()).unwrap_or("");
        if !content_type.split(';').next().unwrap_or("").trim().eq_ignore_ascii_case("text/event-stream") {
            return Err(self.error(Some(response.status().as_u16()), "unexpected_content_type", "Ожидался поток text/event-stream", None));
        }
        Ok(response)
    }

    #[allow(clippy::too_many_arguments)]
    fn send(
        &self, method: Method, resource: &str, id: Option<&str>, suffix: Option<&str>,
        filters: &[(&str, &str)], allowed: &[&str], body: Option<&Value>,
        idempotency_key: Option<&str>, protected: bool, stream: bool,
    ) -> Result<Response, ApiError> {
        if protected && self.api_key.is_empty() {
            return Err(invalid("Для этой операции нужен ключ API"));
        }
        if id.is_some_and(|id| id.trim().is_empty() || matches!(id, "." | "..")) {
            return Err(invalid("ID должен быть непустой строкой, отличной от . и .."));
        }
        if body.is_some_and(|body| !body.is_object()) {
            return Err(invalid("Тело запроса должно быть JSON-объектом"));
        }
        let mut url = self.origin.clone();
        {
            let mut segments = url.path_segments_mut().map_err(|_| invalid("Некорректный origin API"))?;
            segments.clear().push("v1").push(resource);
            if let Some(id) = id { segments.push(id); }
            if let Some(suffix) = suffix { segments.push(suffix); }
        }
        if !filters.is_empty() {
            let mut query = url.query_pairs_mut();
            for (index, &(name, value)) in filters.iter().enumerate() {
                if !allowed.contains(&name) || filters[..index].iter().any(|(previous, _)| *previous == name) {
                    return Err(invalid("Неизвестный или повторяющийся фильтр"));
                }
                if name == "limit" && !value.parse::<u16>().is_ok_and(|limit| (1..=200).contains(&limit)) {
                    return Err(invalid("limit должен быть целым числом от 1 до 200"));
                }
                query.append_pair(name, value);
            }
        }
        let mut request = self.http.request(method, url).header(ACCEPT, if stream { "text/event-stream" } else { "application/json" });
        if protected {
            let mut bearer = HeaderValue::from_str(&format!("Bearer {}", self.api_key)).map_err(|_| invalid("Некорректный ключ API"))?;
            bearer.set_sensitive(true);
            request = request.header(AUTHORIZATION, bearer);
        }
        if let Some(body) = body { request = request.json(body); }
        if let Some(key) = idempotency_key { request = request.header("Idempotency-Key", key); }
        request.send().map_err(|error| self.error(None, if error.is_timeout() { "timeout" } else { "network_error" }, "Не удалось выполнить запрос API", None))
    }

    #[allow(clippy::too_many_arguments)]
    fn json(
        &self, method: Method, resource: &str, id: Option<&str>, suffix: Option<&str>,
        filters: &[(&str, &str)], allowed: &[&str], body: Option<&Value>,
        idempotency_key: Option<&str>, protected: bool,
    ) -> Result<Value, ApiError> {
        let response = self.send(method, resource, id, suffix, filters, allowed, body, idempotency_key, protected, false)?;
        if !response.status().is_success() { return Err(self.decode_error(response)); }
        let status = response.status().as_u16();
        let bytes = self.read_body(response)?;
        if bytes.is_empty() && status == 204 { return Ok(Value::Null); }
        serde_json::from_slice(&bytes).map_err(|_| self.error(Some(status), "invalid_json", "Ответ API не является корректным JSON", None))
    }

    fn read_body(&self, response: Response) -> Result<Vec<u8>, ApiError> {
        let status = response.status().as_u16();
        if response.content_length().is_some_and(|length| length > MAX_JSON_BYTES) {
            return Err(self.error(Some(status), "response_too_large", "Ответ JSON превышает 8 MiB", None));
        }
        let mut bytes = Vec::new();
        response.take(MAX_JSON_BYTES + 1).read_to_end(&mut bytes)
            .map_err(|_| self.error(Some(status), "response_read_error", "Не удалось прочитать ответ API", None))?;
        if bytes.len() as u64 > MAX_JSON_BYTES {
            return Err(self.error(Some(status), "response_too_large", "Ответ JSON превышает 8 MiB", None));
        }
        Ok(bytes)
    }

    fn decode_error(&self, response: Response) -> ApiError {
        let status = response.status().as_u16();
        let retry_after = response.headers().get(RETRY_AFTER).and_then(|value| value.to_str().ok()).map(str::to_owned);
        let bytes = match self.read_body(response) {
            Ok(bytes) => bytes,
            Err(mut error) => { error.retry_after = retry_after.map(|value| self.redact(&value)); return error; }
        };
        let payload = serde_json::from_slice::<Value>(&bytes).unwrap_or(Value::Null);
        let code = payload.pointer("/error/code").and_then(Value::as_str).unwrap_or("http_error");
        let message = payload.pointer("/error/message").and_then(Value::as_str).unwrap_or("API отклонил запрос");
        self.error(Some(status), code, message, retry_after)
    }

    fn error(&self, status: Option<u16>, code: &str, message: &str, retry_after: Option<String>) -> ApiError {
        ApiError { status, code: self.redact(code), message: self.redact(message), retry_after: retry_after.map(|value| self.redact(&value)) }
    }
    fn redact(&self, text: &str) -> String {
        if self.api_key.is_empty() { text.to_owned() } else { text.replace(&self.api_key, "[REDACTED]") }
    }
}

fn invalid(message: &str) -> ApiError {
    ApiError { status: None, code: "invalid_argument".to_owned(), message: message.to_owned(), retry_after: None }
}
