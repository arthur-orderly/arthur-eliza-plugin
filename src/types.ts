/** Configuration for the Arthur DEX / Orderly connection */
export interface ArthurConfig {
  /** Orderly account ID (hex string) */
  accountId: string;
  /** Orderly ed25519 public key (ed25519:...) */
  orderlyKey: string;
  /** Orderly ed25519 secret key (base58 encoded) */
  orderlySecret: string;
  /** Broker ID, defaults to "arthur" */
  brokerId?: string;
  /** API base URL, defaults to mainnet */
  baseUrl?: string;
}

export type OrderSide = "BUY" | "SELL";
export type OrderType = "MARKET" | "LIMIT" | "IOC" | "FOK" | "POST_ONLY" | "ASK" | "BID";

export interface OrderParams {
  symbol: string;
  side: OrderSide;
  order_type: OrderType;
  order_quantity: number;
  order_price?: number;
  reduce_only?: boolean;
}

export interface OrderResponse {
  success: boolean;
  data?: {
    order_id: number;
    order_type: string;
    order_price: number;
    order_quantity: number;
    order_amount: number | null;
    status: string;
  };
  message?: string;
}

export interface Position {
  symbol: string;
  position_qty: number;
  cost_position: number;
  last_sum_unitary_funding: number;
  pending_long_qty: number;
  pending_short_qty: number;
  settle_price: number;
  average_open_price: number;
  unsettled_pnl: number;
  mark_price: number;
  est_liq_price: number | null;
  timestamp: number;
  mmr: number;
  imr: number;
}

export interface Holding {
  token: string;
  holding: number;
  frozen: number;
  interest: number;
  outstanding_holding: number | null;
  pending_exposure: number;
  opening_cost: number;
  holding_cost: number;
  settle_pnl: number;
  updated_time: number;
}

export interface FuturesTicker {
  symbol: string;
  index_price: number;
  mark_price: number;
  sum_unitary_funding: number;
  est_funding_rate: number;
  last_funding_rate: number;
  next_funding_time: number;
  open_interest: string;
  "24h_open": number;
  "24h_close": number;
  "24h_high": number;
  "24h_low": number;
  "24h_volume": number;
  "24h_amount": number;
}
