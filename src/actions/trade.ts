import type { Action, IAgentRuntime, Memory, State, HandlerCallback } from "@elizaos/core";
import { OrderlyClient, createClientFromEnv } from "../providers/orderly";
import type { OrderSide, OrderType } from "../types";

/** Place a market or limit order on Arthur DEX */
export const tradeAction: Action = {
  name: "ARTHUR_PLACE_ORDER",
  description:
    "Place a perpetual futures order on Arthur DEX. Supports market and limit orders. " +
    "Example: buy 0.01 BTC at market, or sell 0.5 ETH limit at $2000.",
  similes: [
    "TRADE_PERPS",
    "PLACE_ORDER",
    "BUY_PERPS",
    "SELL_PERPS",
    "OPEN_POSITION",
    "LONG",
    "SHORT",
  ],

  validate: async (runtime: IAgentRuntime, _message: Memory): Promise<boolean> => {
    return !!(
      runtime.getSetting("ORDERLY_ACCOUNT_ID") ||
      process.env.ORDERLY_ACCOUNT_ID
    );
  },

  handler: async (
    runtime: IAgentRuntime,
    message: Memory,
    state: State | undefined,
    _options: Record<string, unknown>,
    callback: HandlerCallback
  ): Promise<void> => {
    try {
      const client = getClient(runtime);
      const params = parseTradeIntent(message.content?.text ?? "");

      if (!params) {
        await callback({
          text: "I need more details to place an order. Please specify: symbol (e.g. BTC), side (buy/sell), quantity, and optionally a limit price.",
        });
        return;
      }

      const result = await client.placeOrder(params);

      if (result.success && result.data) {
        await callback({
          text: `✅ Order placed on Arthur DEX!\n` +
            `• Order ID: ${result.data.order_id}\n` +
            `• ${params.side} ${params.order_quantity} ${params.symbol}\n` +
            `• Type: ${params.order_type}` +
            (params.order_price ? ` @ $${params.order_price}` : " (market)") +
            `\n• Status: ${result.data.status}`,
        });
      } else {
        await callback({
          text: `❌ Order failed: ${result.message ?? "Unknown error"}`,
        });
      }
    } catch (error) {
      await callback({
        text: `Error placing order: ${(error as Error).message}`,
      });
    }
  },

  examples: [
    [
      { user: "{{user1}}", content: { text: "Buy 0.01 BTC perps at market" } },
      { user: "{{agentName}}", content: { text: "✅ Order placed on Arthur DEX!\n• Order ID: 12345\n• BUY 0.01 PERP_BTC_USDC\n• Type: MARKET\n• Status: NEW" } },
    ],
    [
      { user: "{{user1}}", content: { text: "Short 0.5 ETH at $2000" } },
      { user: "{{agentName}}", content: { text: "✅ Order placed on Arthur DEX!\n• Order ID: 12346\n• SELL 0.5 PERP_ETH_USDC\n• Type: LIMIT @ $2000\n• Status: NEW" } },
    ],
  ],
};

// ── Helpers ──────────────────────────────────────────────

function getClient(runtime: IAgentRuntime): OrderlyClient {
  const accountId = runtime.getSetting("ORDERLY_ACCOUNT_ID") ?? process.env.ORDERLY_ACCOUNT_ID ?? "";
  const orderlyKey = runtime.getSetting("ORDERLY_KEY") ?? process.env.ORDERLY_KEY ?? "";
  const orderlySecret = runtime.getSetting("ORDERLY_SECRET") ?? process.env.ORDERLY_SECRET ?? "";

  if (!accountId || !orderlyKey || !orderlySecret) {
    return createClientFromEnv();
  }

  return new OrderlyClient({
    accountId,
    orderlyKey,
    orderlySecret,
    brokerId: runtime.getSetting("ORDERLY_BROKER_ID") ?? "arthur",
  });
}

const SYMBOL_MAP: Record<string, string> = {
  btc: "PERP_BTC_USDC",
  bitcoin: "PERP_BTC_USDC",
  eth: "PERP_ETH_USDC",
  ethereum: "PERP_ETH_USDC",
  sol: "PERP_SOL_USDC",
  solana: "PERP_SOL_USDC",
  arb: "PERP_ARB_USDC",
  op: "PERP_OP_USDC",
  avax: "PERP_AVAX_USDC",
  doge: "PERP_DOGE_USDC",
  wif: "PERP_WIF_USDC",
  link: "PERP_LINK_USDC",
  sui: "PERP_SUI_USDC",
  near: "PERP_NEAR_USDC",
};

function parseTradeIntent(text: string): {
  symbol: string;
  side: "BUY" | "SELL";
  order_type: OrderType;
  order_quantity: number;
  order_price?: number;
} | null {
  const lower = text.toLowerCase();

  // Determine side
  let side: "BUY" | "SELL";
  if (/\b(buy|long|going long)\b/.test(lower)) {
    side = "BUY";
  } else if (/\b(sell|short|going short|close)\b/.test(lower)) {
    side = "SELL";
  } else {
    return null;
  }

  // Find quantity
  const qtyMatch = lower.match(/([\d.]+)\s*(btc|bitcoin|eth|ethereum|sol|solana|arb|op|avax|doge|wif|link|sui|near)/);
  if (!qtyMatch) return null;

  const quantity = parseFloat(qtyMatch[1]);
  const tokenKey = qtyMatch[2];
  const symbol = SYMBOL_MAP[tokenKey];
  if (!symbol || isNaN(quantity) || quantity <= 0) return null;

  // Find price (limit order)
  const priceMatch = lower.match(/(?:at|@|price)\s*\$?([\d,.]+)/);
  let order_type: OrderType = "MARKET";
  let order_price: number | undefined;

  if (priceMatch && !/market/.test(lower)) {
    order_price = parseFloat(priceMatch[1].replace(/,/g, ""));
    if (!isNaN(order_price) && order_price > 0) {
      order_type = "LIMIT";
    }
  }

  return { symbol, side, order_type, order_quantity: quantity, order_price };
}

export { getClient };
