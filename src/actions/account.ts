import type { Action, IAgentRuntime, Memory, State, HandlerCallback } from "@elizaos/core";
import { getClient } from "./trade";

/** Get account balances on Arthur DEX */
export const getBalancesAction: Action = {
  name: "ARTHUR_GET_BALANCES",
  description: "Check your account balances and holdings on Arthur DEX.",
  similes: ["CHECK_BALANCE", "MY_BALANCE", "ACCOUNT_BALANCE", "WALLET_BALANCE", "HOW_MUCH_MONEY"],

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
      const { holding } = await client.getBalances();

      if (!holding || holding.length === 0) {
        await callback({ text: "📭 No balances found on Arthur DEX." });
        return;
      }

      const lines = holding
        .filter((h) => h.holding > 0 || h.frozen > 0)
        .map((h) => {
          const available = (h.holding - h.frozen).toFixed(4);
          const frozen = h.frozen > 0 ? ` (${h.frozen.toFixed(4)} frozen)` : "";
          return `• ${h.token}: ${available}${frozen}`;
        });

      if (lines.length === 0) {
        await callback({ text: "📭 No balances found on Arthur DEX. Deposit USDC to start trading!" });
        return;
      }

      await callback({ text: `💰 Account Balances:\n\n${lines.join("\n")}` });
    } catch (error) {
      await callback({ text: `Error fetching balances: ${(error as Error).message}` });
    }
  },

  examples: [
    [
      { user: "{{user1}}", content: { text: "What's my balance?" } },
      { user: "{{agentName}}", content: { text: "💰 Account Balances:\n\n• USDC: 1000.0000" } },
    ],
  ],
};
