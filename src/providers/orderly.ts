import * as nacl from "tweetnacl";
import bs58 from "bs58";
import type {
  ArthurConfig,
  OrderParams,
  OrderResponse,
  Position,
  Holding,
  FuturesTicker,
} from "../types";

const DEFAULT_BASE_URL = "https://api-evm.orderly.org";

/**
 * Low-level Orderly Network API client with ed25519 authentication.
 * Handles request signing and all REST endpoints needed for perps trading.
 */
export class OrderlyClient {
  private accountId: string;
  private orderlyKey: string;
  private secretKey: Uint8Array;
  private brokerId: string;
  private baseUrl: string;

  constructor(config: ArthurConfig) {
    this.accountId = config.accountId;
    this.orderlyKey = config.orderlyKey;
    this.secretKey = bs58.decode(config.orderlySecret);
    this.brokerId = config.brokerId ?? "arthur";
    this.baseUrl = config.baseUrl ?? DEFAULT_BASE_URL;
  }

  // ── Signing ──────────────────────────────────────────────

  private sign(message: string): string {
    const encoded = new TextEncoder().encode(message);
    const signature = nacl.sign.detached(encoded, this.secretKey);
    return Buffer.from(signature).toString("base64url");
  }

  private authHeaders(
    timestamp: number,
    signContent: string
  ): Record<string, string> {
    return {
      "orderly-account-id": this.accountId,
      "orderly-key": this.orderlyKey,
      "orderly-signature": this.sign(signContent),
      "orderly-timestamp": String(timestamp),
      "Content-Type": "application/json",
    };
  }

  // ── HTTP helpers ─────────────────────────────────────────

  private async get<T>(path: string, auth = false): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const headers: Record<string, string> = {};

    if (auth) {
      const ts = Date.now();
      const signContent = `${ts}GET${path}`;
      Object.assign(headers, this.authHeaders(ts, signContent));
    }

    const res = await fetch(url, { headers });
    const json = (await res.json()) as { success: boolean; data: T; message?: string };
    if (!json.success) throw new Error(json.message ?? `GET ${path} failed`);
    return json.data;
  }

  private async post<T>(path: string, body: Record<string, unknown>): Promise<T> {
    const ts = Date.now();
    const bodyStr = JSON.stringify(body);
    const signContent = `${ts}POST${path}${bodyStr}`;

    const res = await fetch(`${this.baseUrl}${path}`, {
      method: "POST",
      headers: this.authHeaders(ts, signContent),
      body: bodyStr,
    });
    return (await res.json()) as T;
  }

  private async delete<T>(path: string): Promise<T> {
    const ts = Date.now();
    const signContent = `${ts}DELETE${path}`;

    const res = await fetch(`${this.baseUrl}${path}`, {
      method: "DELETE",
      headers: this.authHeaders(ts, signContent),
    });
    return (await res.json()) as T;
  }

  // ── Public endpoints ─────────────────────────────────────

  /** Get all futures tickers (no auth required) */
  async getFutures(): Promise<{ rows: FuturesTicker[] }> {
    return this.get("/v1/public/futures");
  }

  /** Get exchange info for all symbols */
  async getSymbolInfo(): Promise<{ rows: Array<Record<string, unknown>> }> {
    return this.get("/v1/public/info");
  }

  // ── Private endpoints ────────────────────────────────────

  /** Place an order */
  async placeOrder(params: OrderParams): Promise<OrderResponse> {
    return this.post("/v1/order", params as unknown as Record<string, unknown>);
  }

  /** Get open orders */
  async getOrders(): Promise<{ rows: Array<Record<string, unknown>> }> {
    return this.get("/v1/orders", true);
  }

  /** Get current positions */
  async getPositions(): Promise<{ rows: Position[] }> {
    return this.get("/v1/positions", true);
  }

  /** Get account balances / holdings */
  async getBalances(): Promise<{ holding: Holding[] }> {
    return this.get("/v1/client/holding", true);
  }

  /** Cancel an order by ID */
  async cancelOrder(orderId: string): Promise<{ success: boolean }> {
    return this.delete(`/v1/order?order_id=${orderId}`);
  }

  /** Close a position by placing an opposing market order */
  async closePosition(symbol: string): Promise<OrderResponse> {
    const { rows } = await this.getPositions();
    const pos = rows.find((p) => p.symbol === symbol);
    if (!pos || pos.position_qty === 0) {
      return { success: false, message: `No open position for ${symbol}` };
    }

    const side = pos.position_qty > 0 ? "SELL" : "BUY";
    const qty = Math.abs(pos.position_qty);
    return this.placeOrder({
      symbol,
      side,
      order_type: "MARKET",
      order_quantity: qty,
      reduce_only: true,
    });
  }
}

/** Create a client from environment variables */
export function createClientFromEnv(): OrderlyClient {
  const accountId = process.env.ORDERLY_ACCOUNT_ID;
  const orderlyKey = process.env.ORDERLY_KEY;
  const orderlySecret = process.env.ORDERLY_SECRET;

  if (!accountId || !orderlyKey || !orderlySecret) {
    throw new Error(
      "Missing env vars: ORDERLY_ACCOUNT_ID, ORDERLY_KEY, ORDERLY_SECRET"
    );
  }

  return new OrderlyClient({
    accountId,
    orderlyKey,
    orderlySecret,
    brokerId: process.env.ORDERLY_BROKER_ID ?? "arthur",
  });
}
