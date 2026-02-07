/**
 * Basic example: Using the Arthur DEX plugin with ElizaOS
 *
 * This shows how to register the plugin so your Eliza agent
 * can trade perps on Arthur DEX via natural language.
 */

import { arthurDexPlugin } from "@arthur-dex/eliza-plugin";

// In your ElizaOS character config:
const character = {
  name: "TradingAgent",
  plugins: [arthurDexPlugin],
  settings: {
    // Option 1: Set keys in character config
    ORDERLY_ACCOUNT_ID: "0x...",
    ORDERLY_KEY: "ed25519:...",
    ORDERLY_SECRET: "your_base58_secret",

    // Option 2: Or use environment variables:
    // ORDERLY_ACCOUNT_ID, ORDERLY_KEY, ORDERLY_SECRET
  },
};

/**
 * Once registered, your agent responds to natural language:
 *
 * User: "Buy 0.01 BTC"
 * Agent: ✅ Order placed on Arthur DEX! BUY 0.01 PERP_BTC_USDC (market)
 *
 * User: "What are my positions?"
 * Agent: 📊 Open Positions (1): PERP_BTC_USDC — LONG 0.01 ...
 *
 * User: "Close my BTC position"
 * Agent: ✅ Position closed for PERP_BTC_USDC
 *
 * User: "What's my balance?"
 * Agent: 💰 Account Balances: USDC: 1000.0000
 *
 * User: "Show me the markets"
 * Agent: 📈 Arthur DEX Markets: BTC: $43,500 (+1.2%) ...
 */

export default character;
