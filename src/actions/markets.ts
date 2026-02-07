import type { Action, IAgentRuntime, Memory, State, HandlerCallback } from "@elizaos/core";
import { getClient } from "./trade";

/** List available markets and prices on Arthur DEX */
export const getMarketsAction: Action = {
  name: "ARTHUR_GET_MARKETS",
  description: "List available perpetual futures markets on Arthur DEX with current prices, funding rates, and 24h volume.",
  similes: ["LIST_MARKETS", "AVAILABLE_MARKETS", "MARKET_PRICES", "WHAT_CAN_I_TRADE", "PRICES"],

  validate: async (runtime: IAgentRuntime): Promise<boolean> => {
    return !!(runtime.getSetting("ORDERLY_ACCOUNT_ID") || process.env.ORDERLY_ACCOUNT_ID);
  },

  handler: async (
    runtime: IAgentRuntime,
    message: Memory,
    _state: State | undefined,
    _options: Record<string, unknown>,
    callback: HandlerCallback
  ): Promise<void> => {
    try {
      const client = getClient(runtime);
      const { rows } = await client.getFutures();

      if (!rows || rows.length === 0) {
        await callback({ text: "No markets data available." });
        return;
      }

      // Check if user asked about a specific market
      const text = message.content?.text?.toUpperCase() ?? "";
      const specificToken = text.match(/(BTC|ETH|SOL|ARB|OP|AVAX|DOGE|WIF|LINK|SUI|NEAR)/);

      let filtered = rows;
      if (specificToken) {
        filtered = rows.filter((t) => t.symbol.includes(specificToken[0]));
      }

      // Sort by volume, show top 10 if no specific token
      filtered.sort((a, b) => b["24h_volume"] - a["24h_volume"]);
      if (!specificToken) filtered = filtered.slice(0, 10);

      const lines = filtered.map((t) => {
        const change = (((t["24h_close"] - t["24h_open"]) / t["24h_open"]) * 100).toFixed(2);
        const changeStr = parseFloat(change) >= 0 ? `+${change}%` : `${change}%`;
        const vol = t["24h_volume"] >= 1_000_000
          ? `$${(t["24h_amount"] / 1_000_000).toFixed(1)}M`
          : `$${(t["24h_amount"] / 1_000).toFixed(0)}K`;
        const funding = (t.est_funding_rate * 100).toFixed(4);
        return `• ${t.symbol.replace("PERP_", "").replace("_USDC", "")}: $${t.mark_price.toLocaleString()} (${changeStr}) | Vol: ${vol} | Funding: ${funding}%`;
      });

      await callback({
        text: `📈 Arthur DEX Markets${specificToken ? "" : " (Top 10 by volume)"}:\n\n${lines.join("\n")}`,
      });
    } catch (error) {
      await callback({ text: `Error fetching markets: ${(error as Error).message}` });
    }
  },

  examples: [
    [
      { user: "{{user1}}", content: { text: "What markets are available?" } },
      { user: "{{agentName}}", content: { text: "📈 Arthur DEX Markets (Top 10 by volume):\n\n• BTC: $43,500 (+1.2%) | Vol: $125M | Funding: 0.01%" } },
    ],
  ],
};
