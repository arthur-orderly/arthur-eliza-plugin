import type { Plugin } from "@elizaos/core";
import { tradeAction } from "./actions/trade";
import { getPositionsAction, closePositionAction } from "./actions/positions";
import { getBalancesAction } from "./actions/account";
import { getMarketsAction } from "./actions/markets";

/**
 * Arthur DEX Plugin for ElizaOS
 *
 * Enables AI agents to trade perpetual futures on Arthur DEX (powered by Orderly Network).
 * Supports market/limit orders, position management, balance checks, and market data.
 *
 * @see https://arthurdex.com
 */
export const arthurDexPlugin: Plugin = {
  name: "arthur-dex",
  description: "Trade perpetual futures on Arthur DEX (Orderly Network) — place orders, manage positions, check balances and markets.",
  actions: [
    tradeAction,
    getPositionsAction,
    closePositionAction,
    getBalancesAction,
    getMarketsAction,
  ],
  providers: [],
  evaluators: [],
};

export default arthurDexPlugin;

// Re-export everything for direct usage
export { tradeAction } from "./actions/trade";
export { getPositionsAction, closePositionAction } from "./actions/positions";
export { getBalancesAction } from "./actions/account";
export { getMarketsAction } from "./actions/markets";
export { OrderlyClient, createClientFromEnv } from "./providers/orderly";
export * from "./types";
