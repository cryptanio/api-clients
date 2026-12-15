use cryptanio::{ApiError, Cryptanio};
use serde_json::{json, Value};
use std::collections::HashMap;
use std::io::{Read, Write};
use std::net::{TcpListener, TcpStream};
use std::sync::mpsc::{self, Receiver};
use std::thread::{self, JoinHandle};
use std::time::{Duration, Instant};

const KEY: &str = "local_qa_key_not_a_real_secret";
const ORDER: &str = "order_20261007_0001";
const BIG_ID: &str = "900719925474099312345";
const JSON_RESPONSE: &str = r#"{"id":"900719925474099312345","amount":"12345678901234567890.123456789","next_before":"900719925474099312344"}"#;

#[derive(Debug)]
struct Request {
    method: String,
    target: String,
    headers: HashMap<String, String>,
    body: Vec<u8>,
}
struct Reply {
    status: u16,
    headers: Vec<(String, String)>,
    body: Vec<u8>,
    delay: Duration,
}
impl Reply {
    fn json(status: u16, body: &str) -> Self {
        Self { status, headers: vec![("Content-Type".into(), "application/json".into())], body: body.as_bytes().to_vec(), delay: Duration::ZERO }
    }
}

fn read_request(stream: &mut TcpStream) -> Request {
    stream.set_nonblocking(false).unwrap();
    stream.set_read_timeout(Some(Duration::from_secs(3))).unwrap();
    let mut bytes = Vec::new();
    let head_end = loop {
        let mut buffer = [0u8; 1024];
        let size = stream.read(&mut buffer).unwrap();
        assert_ne!(size, 0, "Request ended before headers");
        bytes.extend_from_slice(&buffer[..size]);
        if let Some(index) = bytes.windows(4).position(|window| window == b"\r\n\r\n") { break index + 4; }
        assert!(bytes.len() < 32_768);
    };
    let head = String::from_utf8(bytes[..head_end].to_vec()).unwrap();
    let mut lines = head.lines();
    let mut start = lines.next().unwrap().split_whitespace();
    let method = start.next().unwrap().to_owned();
    let target = start.next().unwrap().to_owned();
    let headers: HashMap<_, _> = lines.filter_map(|line| line.split_once(':'))
        .map(|(name, value)| (name.to_ascii_lowercase(), value.trim().to_owned())).collect();
    let length = headers.get("content-length").map(|length| length.parse::<usize>().unwrap()).unwrap_or(0);
    while bytes.len() - head_end < length {
        let mut buffer = [0u8; 1024];
        let size = stream.read(&mut buffer).unwrap();
        assert_ne!(size, 0);
        bytes.extend_from_slice(&buffer[..size]);
    }
    Request { method, target, headers, body: bytes[head_end..head_end + length].to_vec() }
}

fn server(replies: Vec<Reply>) -> (String, Receiver<Request>, JoinHandle<()>) {
    let listener = TcpListener::bind("127.0.0.1:0").unwrap();
    let origin = format!("http://{}", listener.local_addr().unwrap());
    listener.set_nonblocking(true).unwrap();
    let (sender, receiver) = mpsc::channel();
    let thread = thread::spawn(move || {
        for reply in replies {
            let deadline = Instant::now() + Duration::from_secs(5);
            let mut stream = loop {
                match listener.accept() {
                    Ok((stream, _)) => break stream,
                    Err(error) if error.kind() == std::io::ErrorKind::WouldBlock => {
                        assert!(Instant::now() < deadline, "SDK did not send expected request");
                        thread::sleep(Duration::from_millis(2));
                    }
                    Err(error) => panic!("Local fixture failed: {error}"),
                }
            };
            sender.send(read_request(&mut stream)).unwrap();
            thread::sleep(reply.delay);
            let chunked = reply.headers.iter().any(|(name, value)| name.eq_ignore_ascii_case("Transfer-Encoding") && value == "chunked");
            let mut header = format!("HTTP/1.1 {} Fixture\r\nConnection: close\r\n", reply.status);
            if !chunked { header.push_str(&format!("Content-Length: {}\r\n", reply.body.len())); }
            for (name, value) in reply.headers { header.push_str(&format!("{name}: {value}\r\n")); }
            header.push_str("\r\n");
            let _ = stream.write_all(header.as_bytes());
            if chunked { let _ = stream.write_all(format!("{:x}\r\n", reply.body.len()).as_bytes()); }
            let _ = stream.write_all(&reply.body);
            if chunked { let _ = stream.write_all(b"\r\n0\r\n\r\n"); }
        }
    });
    (origin, receiver, thread)
}

fn client(origin: &str) -> Cryptanio {
    Cryptanio::with_options(KEY, origin, Duration::from_secs(3)).unwrap()
}
fn precise(value: Value) {
    assert_eq!(value["id"].as_str(), Some(BIG_ID));
    assert_eq!(value["amount"].as_str(), Some("12345678901234567890.123456789"));
    assert_eq!(value["next_before"].as_str(), Some("900719925474099312344"));
}
fn error(result: Result<Value, ApiError>, status: u16, code: &str) -> ApiError {
    let error = result.unwrap_err();
    assert_eq!(error.status, Some(status));
    assert_eq!(error.code, code);
    error
}

#[test]
fn all_seventeen_operations_match_contract_and_preserve_strings() {
    let mut replies: Vec<_> = (0..18).map(|_| Reply::json(200, JSON_RESPONSE)).collect();
    replies[13] = Reply { status: 200, headers: vec![("Content-Type".into(), "text/event-stream; charset=utf-8".into())], body: b"event: payment.confirmed\ndata: {\"id\":\"900719925474099312345\"}\n\n".to_vec(), delay: Duration::ZERO };
    let (origin, requests, handle) = server(replies);
    let api = client(&origin);
    let body = json!({"project": "项目 / one", "address": "address", "label": "quote\" and\nline", "amount": "0.000000000000000001"});
    let filters = [("project", "项目 / one&two"), ("before", BIG_ID), ("limit", "25")];
    let id = "opaque /?汉";
    precise(api.create_watch(&body).unwrap());
    precise(api.list_watches(&filters).unwrap());
    precise(api.get_watch(id).unwrap());
    precise(api.delete_watch(id).unwrap());
    precise(api.list_events(&filters).unwrap());
    precise(api.list_payments(&filters).unwrap());
    precise(api.create_invoice(&body, ORDER).unwrap());
    precise(api.list_invoices(&filters).unwrap());
    precise(api.get_invoice(id).unwrap());
    precise(api.cancel_invoice(id).unwrap());
    precise(api.create_endpoint(&body).unwrap());
    precise(api.list_endpoints().unwrap());
    precise(api.delete_endpoint(id).unwrap());
    let mut sse = api.stream_events().unwrap();
    let mut event = String::new();
    sse.read_to_string(&mut event).unwrap();
    assert!(event.contains("event: payment.confirmed\n"));
    drop(sse);
    precise(api.get_health().unwrap());
    precise(api.list_chains().unwrap());
    precise(api.create_invoice(&body, ORDER).unwrap());
    precise(api.simulate(&body, ORDER).unwrap());
    handle.join().unwrap();
    let captured: Vec<_> = requests.into_iter().collect();
    assert_eq!(captured.len(), 18);
    let expected = [
        ("POST", "watches"), ("GET", "watches"), ("GET", "watches"), ("DELETE", "watches"),
        ("GET", "events"), ("GET", "payments"), ("POST", "invoices"), ("GET", "invoices"),
        ("GET", "invoices"), ("POST", "invoices"), ("POST", "endpoints"), ("GET", "endpoints"),
        ("DELETE", "endpoints"), ("GET", "stream"), ("GET", "health"), ("GET", "chains"), ("POST", "invoices"), ("POST", "simulate"),
    ];
    for (index, request) in captured.iter().enumerate() {
        assert_eq!(request.method, expected[index].0);
        let url = reqwest::Url::parse(&format!("{origin}{}", request.target)).unwrap();
        let path = url.path();
        assert!(path.starts_with(&format!("/v1/{}", expected[index].1)));
        if [2, 3, 8, 9, 12].contains(&index) {
            assert!(path.contains("opaque%20%2F%3F%E6%B1%89"), "{path}");
        } else {
            assert_eq!(path, format!("/v1/{}", expected[index].1));
        }
        if index == 9 { assert!(path.ends_with("/cancel")); }
        if [1, 4, 5, 7].contains(&index) {
            let query: HashMap<_, _> = url.query_pairs().into_owned().collect();
            assert_eq!(query["project"], filters[0].1);
            assert_eq!(query["before"], BIG_ID);
            assert_eq!(query["limit"], "25");
            assert_eq!(query.len(), 3);
        } else { assert!(url.query().is_none()); }
        if [14, 15].contains(&index) { assert!(!request.headers.contains_key("authorization")); }
        else { assert_eq!(request.headers["authorization"], format!("Bearer {KEY}")); }
        assert_eq!(request.headers["accept"], if index == 13 { "text/event-stream" } else { "application/json" });
        if [0, 6, 10, 16, 17].contains(&index) {
            assert_eq!(serde_json::from_slice::<Value>(&request.body).unwrap(), body);
            assert_eq!(request.headers["content-type"], "application/json");
        } else { assert!(request.body.is_empty()); }
        if [6, 16, 17].contains(&index) { assert_eq!(request.headers["idempotency-key"], ORDER); }
        else { assert!(!request.headers.contains_key("idempotency-key")); }
    }
    assert_eq!(captured[6].body, captured[16].body);
}

#[test]
fn errors_are_structured_redacted_and_do_not_retry_or_redirect() {
    let mut redirect = Reply::json(302, "{}");
    redirect.headers.push(("Location".into(), "http://127.0.0.1:9/should-not-follow".into()));
    let conflict_body = format!(r#"{{"error":{{"code":"conflict","message":"conflict {KEY}"}}}}"#);
    let mut rate = Reply::json(429, r#"{"error":{"code":"rate_limited","message":"Wait"}}"#);
    rate.headers.push(("Retry-After".into(), "2".into()));
    let (origin, requests, handle) = server(vec![redirect, Reply::json(409, &conflict_body), rate, Reply::json(200, "not-json"), Reply::json(204, "")]);
    let api = client(&origin);
    error(api.list_events(&[]), 302, "http_error");
    let conflict = error(api.create_invoice(&json!({}), ORDER), 409, "conflict");
    assert!(!conflict.to_string().contains(KEY));
    assert!(!format!("{conflict:?}").contains(KEY));
    assert!(conflict.message.contains("[REDACTED]"));
    let rate = error(api.list_events(&[]), 429, "rate_limited");
    assert_eq!(rate.retry_after.as_deref(), Some("2"));
    error(api.get_health(), 200, "invalid_json");
    assert_eq!(api.delete_watch("watch").unwrap(), Value::Null);
    handle.join().unwrap();
    assert_eq!(requests.into_iter().count(), 5);
}

#[test]
fn validates_before_network_and_supports_public_calls_without_key() {
    for origin in ["http://example.com", "https://user:password@example.com", "https://example.com/v1", "https://example.com/?a=1", "https://example.com/#x", "file:///tmp/api", "not-url"] {
        assert!(Cryptanio::with_options(KEY, origin, Duration::from_secs(1)).is_err());
    }
    assert!(Cryptanio::with_options(KEY, "https://api.cryptanio.com", Duration::ZERO).is_err());
    assert!(Cryptanio::with_options(KEY, "https://api.cryptanio.com", Duration::from_secs(301)).is_err());
    assert!(Cryptanio::new("bad\r\nkey").is_err());
    let api = client("http://127.0.0.1:9");
    for id in ["", " ", ".", ".."] {
        assert_eq!(api.get_watch(id).unwrap_err().code, "invalid_argument");
    }
    assert_eq!(api.list_events(&[("unknown", "x")]).unwrap_err().code, "invalid_argument");
    assert_eq!(api.list_events(&[("limit", "1"), ("limit", "2")]).unwrap_err().code, "invalid_argument");
    for limit in ["0", "201", "-1", "1.5", "many"] {
        assert_eq!(api.list_events(&[("limit", limit)]).unwrap_err().code, "invalid_argument");
    }
    assert_eq!(api.create_watch(&Value::Null).unwrap_err().code, "invalid_argument");
    for key in ["short", "123456789012345 ", "123456789012345汉", "1234567890123456\n"] {
        assert_eq!(api.create_invoice(&json!({}), key).unwrap_err().code, "invalid_argument");
    }
    let (origin, requests, handle) = server(vec![Reply::json(200, "{}"), Reply::json(200, "{}")]);
    let api = Cryptanio::with_options("", &origin, Duration::from_secs(1)).unwrap();
    assert_eq!(api.list_endpoints().unwrap_err().code, "invalid_argument");
    api.get_health().unwrap();
    api.list_chains().unwrap();
    handle.join().unwrap();
    assert!(requests.into_iter().all(|request| !request.headers.contains_key("authorization")));
}

#[test]
fn timeout_and_json_size_are_bounded() {
    let mut delayed = Reply::json(200, "{}");
    delayed.delay = Duration::from_millis(150);
    let (origin, requests, handle) = server(vec![delayed]);
    let api = Cryptanio::with_options(KEY, &origin, Duration::from_millis(25)).unwrap();
    let start = Instant::now();
    assert_eq!(api.get_health().unwrap_err().code, "timeout");
    assert!(start.elapsed() < Duration::from_secs(1));
    handle.join().unwrap();
    assert_eq!(requests.into_iter().count(), 1);
    let mut huge = Reply::json(200, "");
    huge.body = vec![b' '; 8 * 1024 * 1024 + 1];
    let mut chunked = Reply::json(200, "");
    chunked.headers.push(("Transfer-Encoding".into(), "chunked".into()));
    chunked.body = vec![b' '; 8 * 1024 * 1024 + 1];
    let (origin, requests, handle) = server(vec![huge, chunked]);
    let api = client(&origin);
    assert_eq!(api.get_health().unwrap_err().code, "response_too_large");
    assert_eq!(api.get_health().unwrap_err().code, "response_too_large");
    handle.join().unwrap();
    assert_eq!(requests.into_iter().count(), 2);
}

#[test]
fn dropping_sse_closes_the_connection() {
    let listener = TcpListener::bind("127.0.0.1:0").unwrap();
    let origin = format!("http://{}", listener.local_addr().unwrap());
    let (closed_sender, closed_receiver) = mpsc::channel();
    let handle = thread::spawn(move || {
        let (mut stream, _) = listener.accept().unwrap();
        let request = read_request(&mut stream);
        assert_eq!(request.target, "/v1/stream");
        stream.write_all(b"HTTP/1.1 200 OK\r\nContent-Type: text/event-stream\r\nContent-Length: 1000000\r\n\r\n: connected\n\n").unwrap();
        stream.set_read_timeout(Some(Duration::from_secs(2))).unwrap();
        let mut byte = [0u8; 1];
        let closed = match stream.read(&mut byte) {
            Ok(0) => true,
            Err(error) => error.kind() == std::io::ErrorKind::ConnectionReset,
            _ => false,
        };
        closed_sender.send(closed).unwrap();
    });
    let api = client(&origin);
    let stream = api.stream_events().unwrap();
    drop(stream);
    assert!(closed_receiver.recv_timeout(Duration::from_secs(3)).unwrap());
    handle.join().unwrap();
}
