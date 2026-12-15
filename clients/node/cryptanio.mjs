// Cryptanio 1.1.3 27 / public API v1
// Cryptanio SDK, public API /v1. Node.js 18+. No dependencies.
const MAX_RESPONSE_BYTES = 8 * 1024 * 1024;
const WATCH_FILTERS = ['project', 'chain', 'limit', 'before'];
const EVENT_FILTERS = ['project', 'watch_id', 'chain', 'type', 'address', 'tx_id', 'limit', 'before'];
const INVOICE_FILTERS = ['project', 'chain', 'status', 'limit', 'before'];

export class ApiError extends Error {
  constructor(status, code, message, retryAfter = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.retry_after = retryAfter;
  }
}

/** Server-side client. Never include an API key in browser code. */
export class Cryptanio {
  #apiKey;
  #baseUrl;
  #timeoutMs;

  constructor(apiKey = '', {baseUrl = 'https://api.cryptanio.com', timeout = 30} = {}) {
    if (typeof apiKey !== 'string' || /[\r\n]/.test(apiKey)) throw new TypeError('API key must be a string without line breaks.');
    if (!Number.isFinite(timeout) || timeout <= 0 || timeout > 300) throw new TypeError('Timeout must be positive finite seconds, at most 300.');
    let url;
    try {
      if (typeof baseUrl !== 'string' || /\s|[?#]/.test(baseUrl)) throw new TypeError();
      url = new URL(baseUrl);
    } catch { throw new TypeError('Base URL must be a valid HTTPS origin.'); }
    const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    if (url.username || url.password || url.search || url.hash || url.pathname !== '/' ||
        (url.protocol !== 'https:' && !(url.protocol === 'http:' && loopback))) {
      throw new TypeError('Base URL must be an HTTPS origin; HTTP is allowed only on loopback.');
    }
    this.#apiKey = apiKey;
    this.#baseUrl = url.origin;
    this.#timeoutMs = Math.max(1, Math.ceil(timeout * 1000));
  }

  createWatch(body) { return this.#request('POST', '/v1/watches', {body}); }
  listWatches(filters = {}) { return this.#request('GET', '/v1/watches', {query: this.#query(filters, WATCH_FILTERS)}); }
  getWatch(id) { return this.#request('GET', `/v1/watches/${this.#id(id)}`); }
  deleteWatch(id) { return this.#request('DELETE', `/v1/watches/${this.#id(id)}`); }
  listEvents(filters = {}) { return this.#request('GET', '/v1/events', {query: this.#query(filters, EVENT_FILTERS)}); }
  listPayments(filters = {}) { return this.#request('GET', '/v1/payments', {query: this.#query(filters, EVENT_FILTERS)}); }
  createInvoice(body, idempotencyKey) {
    if (typeof idempotencyKey !== 'string' || !/^[A-Za-z0-9_-]{16,80}$/.test(idempotencyKey)) throw new TypeError('Idempotency key must contain 16–80 ASCII letters, digits, underscores or hyphens.');
    return this.#request('POST', '/v1/invoices', {body, idempotencyKey});
  }
  simulate(body, idempotencyKey) {
    if (typeof idempotencyKey !== 'string' || !/^[A-Za-z0-9_-]{16,80}$/.test(idempotencyKey)) throw new TypeError('Idempotency key must contain 16–80 ASCII letters, digits, underscores or hyphens.');
    return this.#request('POST', '/v1/simulate', {body, idempotencyKey});
  }
  listInvoices(filters = {}) { return this.#request('GET', '/v1/invoices', {query: this.#query(filters, INVOICE_FILTERS)}); }
  getInvoice(id) { return this.#request('GET', `/v1/invoices/${this.#id(id)}`); }
  cancelInvoice(id) { return this.#request('POST', `/v1/invoices/${this.#id(id)}/cancel`); }
  createEndpoint(body) { return this.#request('POST', '/v1/endpoints', {body}); }
  listEndpoints() { return this.#request('GET', '/v1/endpoints'); }
  deleteEndpoint(id) { return this.#request('DELETE', `/v1/endpoints/${this.#id(id)}`); }
  /** Native byte stream, no parsing/reconnect/replay. Cancel its reader when done.
   * The configured timeout covers the stream lifetime, including body reads. */
  streamEvents() { return this.#request('GET', '/v1/stream', {stream: true}); }
  getHealth() { return this.#request('GET', '/v1/health', {authenticated: false}); }
  listChains() { return this.#request('GET', '/v1/chains', {authenticated: false}); }

  #id(id) {
    if (typeof id !== 'string' || !id.trim() || id === '.' || id === '..') throw new TypeError('ID must be a nonempty string, not a relative path segment.');
    return encodeURIComponent(id);
  }

  #query(filters, allowed) {
    if (!filters || typeof filters !== 'object' || Array.isArray(filters)) throw new TypeError('Filters must be an object.');
    const query = new URLSearchParams();
    for (const [name, value] of Object.entries(filters)) {
      if (!allowed.includes(name)) throw new TypeError('Unknown list filter.');
      if (value === undefined || value === null) continue;
      if (name === 'limit') {
        if (!Number.isInteger(value) || value < 1 || value > 200) throw new TypeError('Limit must be an integer between 1 and 200.');
      } else if (typeof value !== 'string') throw new TypeError('Filter values must be strings (except limit).');
      query.set(name, String(value));
    }
    return query.toString();
  }

  #redact(message) { return this.#apiKey ? message.split(this.#apiKey).join('[redacted]') : message; }

  async #request(method, path, {body, query = '', authenticated = true, idempotencyKey, stream = false} = {}) {
    if (authenticated && !this.#apiKey) throw new TypeError('An API key is required for this operation.');
    const headers = {Accept: stream ? 'text/event-stream' : 'application/json'};
    if (authenticated) headers.Authorization = `Bearer ${this.#apiKey}`;
    if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey;
    let encodedBody;
    if (body !== undefined) {
      if (!body || typeof body !== 'object' || Array.isArray(body)) throw new TypeError('Body must be an object.');
      // JSON encoding must not silently round client-supplied monetary amounts.
      if ('amount' in body && typeof body.amount !== 'string') throw new TypeError('Amount must be a decimal string.');
      try { encodedBody = JSON.stringify(body); } catch { throw new TypeError('Body must be JSON serializable.'); }
      headers['Content-Type'] = 'application/json';
    } else if (method === 'POST' && !path.endsWith('/cancel')) throw new TypeError('Body must be an object.');
    let response;
    try {
      response = await fetch(`${this.#baseUrl}${path}${query ? `?${query}` : ''}`, {
        method, headers, body: encodedBody, redirect: 'manual', signal: AbortSignal.timeout(this.#timeoutMs),
      });
    } catch (error) {
      const timeout = error?.name === 'TimeoutError' || error?.name === 'AbortError';
      throw new ApiError(0, timeout ? 'timeout' : 'transport_error', timeout ? 'Request timed out.' : 'Unable to reach the API.');
    }
    const retryAfter = response.headers.get('retry-after');
    if (response.status >= 300 && response.status < 400) {
      await response.body?.cancel();
      throw new ApiError(response.status, 'redirect_not_followed', 'API redirects are not followed.', retryAfter);
    }
    if (stream && response.ok) {
      if (!response.headers.get('content-type')?.toLowerCase().startsWith('text/event-stream')) {
        await response.body?.cancel();
        throw new ApiError(response.status, 'unreadable_response', 'Expected an event stream.', retryAfter);
      }
      if (!response.body) throw new ApiError(response.status, 'unreadable_response', 'The API returned an empty event stream.', retryAfter);
      return response.body;
    }
    const reader = response.body?.getReader();
    const chunks = [];
    let size = 0;
    try {
      if (reader) {
        for (;;) {
          const {done, value} = await reader.read();
          if (done) break;
          size += value.byteLength;
          if (size > MAX_RESPONSE_BYTES) {
            await reader.cancel();
            throw new ApiError(response.status, 'response_too_large', 'API response exceeds 8 MiB.', retryAfter);
          }
          chunks.push(value);
        }
      }
    } catch (error) {
      if (error instanceof ApiError) throw error;
      const timeout = error?.name === 'TimeoutError' || error?.name === 'AbortError';
      throw new ApiError(response.status, timeout ? 'timeout' : 'transport_error', timeout ? 'Request timed out.' : 'Unable to read the API response.', retryAfter);
    } finally { reader?.releaseLock(); }
    if (response.status === 204 && size === 0) return null;
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    let data;
    try { data = JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(bytes)); }
    catch { throw new ApiError(response.status, 'unreadable_response', 'The API returned invalid JSON.', retryAfter); }
    if (!response.ok) {
      const error = data?.error;
      throw new ApiError(response.status, typeof error?.code === 'string' ? this.#redact(error.code) : 'http_error',
        typeof error?.message === 'string' ? this.#redact(error.message) : 'The API request failed.', retryAfter);
    }
    return data;
  }
}
