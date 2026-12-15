// Public REST v1. Shapes describe the wire format. No coercion or runtime validation of responses.
export interface ClientOptions {
  /** Origin only, without /v1. HTTP is restricted to loopback. */
  baseUrl?: string;
  /** Seconds, including the lifetime of any event stream. Default 30, maximum 300. */
  timeout?: number;
}

export class ApiError extends Error {
  constructor(status: number, code: string, message: string, retryAfter?: string | null);
  status: number;
  code: string;
  retry_after: string | null;
}

export class Cryptanio {
  constructor(apiKey?: string, options?: ClientOptions);
  createWatch(body: WatchRequest): Promise<Watch>;
  listWatches(filters?: WatchFilters): Promise<WatchList>;
  getWatch(id: string): Promise<Watch>;
  deleteWatch(id: string): Promise<Deleted>;
  listEvents(filters?: EventFilters): Promise<EventList>;
  listPayments(filters?: EventFilters): Promise<EventList>;
  createInvoice(body: InvoiceRequest, idempotencyKey: string): Promise<Invoice>;
  listInvoices(filters?: InvoiceFilters): Promise<InvoiceList>;
  getInvoice(id: string): Promise<Invoice>;
  cancelInvoice(id: string): Promise<Invoice>;
  createEndpoint(body: EndpointRequest): Promise<Endpoint>;
  listEndpoints(): Promise<EndpointList>;
  deleteEndpoint(id: string): Promise<Deleted>;
  /** Raw SSE bytes. Cancel the reader when done. No automatic reconnect. */
  streamEvents(): Promise<ReadableStream<Uint8Array>>;
  getHealth(): Promise<Health>;
  listChains(): Promise<ChainList>;
  simulate(body: SimulateRequest, idempotencyKey: string): Promise<Simulation>;
}

export interface WatchFilters {
  project?: string;
  chain?: string;
  limit?: number;
  before?: string;
}
export interface EventFilters extends WatchFilters {
  watch_id?: string;
  type?: string;
  address?: string;
  tx_id?: string;
}
export interface InvoiceFilters extends WatchFilters {
  status?: InvoiceStatus;
}

export interface WatchRequest {
  project?: string;
  chain: string;
  address: string;
  asset?: string;
  label?: string;
  note?: string;
  watch_outgoing?: boolean;
  asset_policy?: 'exact' | 'allow' | 'all';
  asset_ids?: string[];
  excluded_asset_ids?: string[];
  min_confirmations?: number;
  min_amount?: string;
  watch_contracts?: boolean;
  watch_unexpected_assets?: boolean;
}
export interface Watch {
  id: string;
  project_id: string;
  service: 'monitoring';
  book_address_id: string;
  status: 'active' | 'paused' | 'deleted';
  chain: string;
  address: string;
  asset: string;
  meta?: Record<string, string>;
  watched_as?: string;
  sandbox?: boolean;
  watch_outgoing: boolean;
  origin_kinds: string[];
  created_at: string;
}

export interface Customer { id: string }
export interface Product { id?: string; name?: string; quantity?: number }
export interface Payer { comment: string }
export type InvoiceMetadata = Record<string, string>;
interface Order {
  customer?: Customer;
  product?: Product;
  payer?: Payer;
  metadata?: InvoiceMetadata;
}
interface Quote { invoice_currency: string; invoice_amount: string }
interface FixedPayment {
  chain: string;
  amount: string;
  asset?: string;
  address?: string;
  tolerance?: string;
}

/** Either a fixed payment with an optional order quote, or a quote for interactive checkout. */
export type InvoiceRequest = Order & {
  project?: string;
  reference?: string;
  expires_in?: number;
} & (
  | (FixedPayment & (Quote | { invoice_currency?: never; invoice_amount?: never }))
  | (Quote & { [K in keyof FixedPayment]?: never })
);
export type InvoiceStatus = 'pending' | 'seen' | 'paid' | 'underpaid' | 'partial' |
  'overpaid' | 'expired' | 'late' | 'canceled';
export interface InvoiceAttempt {
  id: string;
  chain: string;
  asset: string;
  address: string;
  amount: string;
  amount_raw?: string;
  status: string;
  issued_at: string;
  expires_at: string;
}
export type PaymentEventType = 'payment.pending' | 'payment.confirmed' | 'payment.rolled_back';
export interface InvoicePayment {
  key: string;
  tx_id: string;
  amount_raw: string;
  rolled_back: boolean;
  revision: number;
  event_type: PaymentEventType | '';
}
interface History<T> {
  items: T[];
  has_more: boolean;
  next_cursor?: string;
}
export type InvoiceAttemptHistory = History<InvoiceAttempt>;
export type InvoicePaymentHistory = History<InvoicePayment>;
export interface Invoice extends Order {
  id: string;
  status: InvoiceStatus;
  project_id: string;
  reference?: string;
  invoice_currency?: string;
  invoice_amount?: string;
  /** Preserve the URL from creation. URLs returned by reads are view-only. */
  checkout_url?: string;
  chain: string;
  asset: string;
  address: string;
  payment_route?: { kind: 'destination_tag' | 'memo' | 'comment' | 'reference'; value: string };
  payment_uri?: string;
  /** Empty until the customer selects a payment method on an interactive invoice. */
  amount: string;
  amount_raw: string;
  asked: string;
  decimals: number;
  tolerance?: string;
  sandbox: boolean;
  needs_decision?: boolean;
  paid?: string;
  tx_id?: string;
  paid_at?: string;
  expires_at: string;
  created_at: string;
  active_attempt_id?: string;
  locked_attempt_id?: string;
  settled_attempt_id?: string;
  current_attempt?: InvoiceAttempt;
  locked_attempt?: InvoiceAttempt;
  settled_attempt?: InvoiceAttempt;
  attempts?: InvoiceAttempt[];
  attempts_has_more: boolean;
  attempts_next_cursor?: string;
  attempt_history?: InvoiceAttemptHistory;
  payment_history?: InvoicePaymentHistory;
}

export interface EndpointRequest { url: string; label?: string; project?: string }
export interface Endpoint {
  id: string;
  project_id: string;
  sandbox: boolean;
  url: string;
  label?: string;
  /** Only available at creation. Store securely. */
  secret?: string;
  source: string;
  created_at: string;
}
export interface Deleted { id: string; deleted: true }

export interface EventPayment extends Order {
  tx_id?: string;
  index?: number;
  height?: number;
  address?: string;
  asset?: string;
  amount_raw?: string;
  amount?: string;
  decimals?: number;
  confirmations?: number;
  revision?: number;
  direction?: 'in' | 'out';
  simulated?: boolean;
  late?: boolean;
  block_hash?: string;
  match_key?: string;
  meta?: Record<string, string>;
  invoice?: Record<string, unknown>;
  [key: string]: unknown;
}
export interface Event {
  event_id: string;
  event_type: string;
  chain: string;
  service?: string;
  watch_id?: string;
  occurred_at: string;
  reverted_at?: string;
  payment: EventPayment | null;
  sandbox?: boolean;
}

export interface Health {
  status: 'ok' | 'not_ready';
  version: string;
  reason?: string;
  capabilities?: string[];
}
export interface Chain {
  chain: string;
  title: string;
  native_coin: string;
  decimals: number;
  token_standard?: string;
  stablecoins?: string[];
  pending_in: string;
  confirmed_in: string;
  caveat?: string;
  live: boolean;
}
export interface WatchList { data: Watch[]; next_before?: string }
export interface InvoiceList { data: Invoice[] }
export interface EventList { data: Event[]; next_before?: string }
export interface EndpointList { data: Endpoint[] }
export interface ChainList { data: Chain[] }

export type SimulateRequest = {
  operation_id?: string;
  transaction_id?: string;
  event_type?: PaymentEventType;
  amount_raw?: string;
  asset?: string;
  decimals?: number;
  occurred_at?: string;
} & (
  | { invoice_id: string; watch_id?: never; action?: 'expire' | 'late' }
  | { watch_id: string; invoice_id?: never; action?: never }
);
export interface Simulation {
  event_id?: string;
  event_type?: string;
  watch_id: string;
  transaction_id?: string;
  invoice_id?: string;
  invoice_status?: string;
  action?: 'expire' | 'late';
  queued: boolean;
  replayed: boolean;
}
