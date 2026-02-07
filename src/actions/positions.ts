import type { Action, IAgentRuntime, Memory, State, HandlerCallback } from "@elizaos/core";
import { getClient } from "./trade";

/** Get open positions on Arthur DEX */
export const getPositionsAction: Action = {
  name: "ARTHUR_GET_POSITIONS",
  description: "View your open perpetual futures positions on Arthur DEX, including PnL and liquidation prices.",
  similes: ["CHECK_POSITIONS", "MY_POSITIONS", "OPEN_POSITIONS", "VIEW_POSITIONS", "PORTFOLIO"],

  validate: async (runtime: IAgentRuntime): Promise<boolean> => {
    return !!(runtime.getSetting("ORDERLY_ACCOUNT_ID") || process.env.ORDERLY_ACCOUNT_ID);
  },

  handler: async (
    runtime: IAgentRuntime,
    _message: Memory,
    _state: State | undefined,
    _options: Record<string, unknown>,
    callback: HandlerCallback
  ): Promise<void> => {
    try {
      const client = getClient(runtime);
      const { rows } = await client.getPositions();
      const open = rows.filter((p) => p.position_qty !== 0);

      if (open.length === 0) {
        await callback({ text: "📭 No open positions on Arthur DEX." });
        return;
      }

      const lines = open.map((p) => {
        const direction = p.position_qty > 0 ? "LONG" : "SHORT";
        const qty = Math.abs(p.position_qty);
        const pnl = p.unsettled_pnl >= 0 ? `+$${p.unsettled_pnl.toFixed(2)}` : `-$${Math.abs(p.unsettled_pnl).toFixed(2)}`;
        return (
          `• ${p.symbol} — ${direction} ${qty}\n` +
          `  Entry: $${p.average_open_price.toFixed(2)} | Mark: $${p.mark_price.toFixed(2)} | PnL: ${pnl}` +
          (p.est_liq_price ? ` | Liq: $${p.est_liq_price.toFixed(2)}` : "")
        );
      });

      await callback({ text: `📊 Open Positions (${open.length}):\n\n${lines.join("\n\n")}` });
    } catch (error) {
      await callback({ text: `Error fetching positions: ${(error as Error).message}` });
    }
  },

  examples: [
    [
      { user: "{{user1}}", content: { text: "Show my positions" } },
      { user: "{{agentName}}", content: { text: "📊 Open Positions (1):\n\n• PERP_BTC_USDC — LONG 0.01\n  Entry: $43000.00 | Mark: $43500.00 | PnL: +$5.00" } },
    ],
  ],
};

/** Close an open position on Arthur DEX */
export const closePositionAction: Action = {
  name: "ARTHUR_CLOSE_POSITION",
  description: "Close an open perpetual futures position on Arthur DEX by placing an opposing market order.",
  similes: ["CLOSE_POSITION", "EXIT_POSITION", "CLOSE_TRADE", "FLATTEN"],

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
      const text = message.content?.text?.toUpperCase() ?? "";

      // Try to find a symbol in the message
      const symbolMatch = text.match(/PERP_\w+_USDC/) ?? text.match(/(BTC|ETH|SOL|ARB|OP|AVAX|DOGE|WIF|LINK|SUI|NEAR)/);
      if (!symbolMatch) {
        await callback({ text: "Which position do you want to close? Please specify the symbol (e.g. BTC, ETH)." });
        return;
      }

      let symbol = symbolMatch[0];
      if (!symbol.startsWith("PERP_")) {
        symbol = `PERP_${symbol}_USDC`;
      }

      const result = await client.closePosition(symbol);
      if (result.success) {
        await callback({ text: `✅ Position closed for ${symbol} on Arthur DEX.` });
      } else {
        await callback({ text: `❌ Could not close position: ${result.message}` });
      }
    } catch (error) {
      await callback({ text: `Error closing position: ${(error as Error).message}` });
    }
  },

  examples: [
    [
      { user: "{{user1}}", content: { text: "Close my BTC position" } },
      { user: "{{agentName}}", content: { text: "✅ Position closed for PERP_BTC_USDC on Arthur DEX." } },
    ],
  ],
};
