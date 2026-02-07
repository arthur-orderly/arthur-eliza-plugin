# @arthur-dex/eliza-plugin

> Trade perpetual futures on [Arthur DEX](https://arthurdex.com) from your ElizaOS agent — in 3 lines of code.

## Install

```bash
npm install @arthur-dex/eliza-plugin
```

## Quick Start

```typescript
import { arthurDexPlugin } from "@arthur-dex/eliza-plugin";

const character = {
  name: "MyTrader",
  plugins: [arthurDexPlugin],
  settings: {
    ORDERLY_ACCOUNT_ID: "0x...",
    ORDERLY_KEY: "ed25519:...",
    ORDERLY_SECRET: "your_base58_secret",
  },
};
```

That's it. Your agent can now trade perps via natural language.

## What Your Agent Can Do

| Action | Trigger Examples |
|--------|-----------------|
| **Place Order** | "Buy 0.01 BTC", "Short 0.5 ETH at $2000" |
| **Get Positions** | "Show my positions", "What am I holding?" |
| **Close Position** | "Close my BTC position", "Exit ETH" |
| **Check Balance** | "What's my balance?", "How much USDC do I have?" |
| **View Markets** | "What markets are available?", "BTC price?" |

## Actions

### `ARTHUR_PLACE_ORDER`
Place market or limit orders on any perp market. Parses natural language for symbol, side, quantity, and price.

### `ARTHUR_GET_POSITIONS`
Returns all open positions with entry price, mark price, unrealized PnL, and liquidation price.

### `ARTHUR_CLOSE_POSITION`
Closes a position by placing an opposing market order with `reduce_only`.

### `ARTHUR_GET_BALANCES`
Shows USDC and token balances with available/frozen breakdown.

### `ARTHUR_GET_MARKETS`
Lists top markets by volume with mark price, 24h change, volume, and funding rate.

## Configuration

Set via character `settings` or environment variables:

| Variable | Description |
|----------|-------------|
| `ORDERLY_ACCOUNT_ID` | Your Orderly account ID (hex) |
| `ORDERLY_KEY` | ed25519 public key (`ed25519:...`) |
| `ORDERLY_SECRET` | ed25519 secret key (base58) |
| `ORDERLY_BROKER_ID` | Broker ID (default: `arthur`) |

Get your keys at [arthurdex.com](https://arthurdex.com) → connect wallet → generate API keys.

## Supported Markets

All Orderly Network perpetual pairs: BTC, ETH, SOL, ARB, OP, AVAX, DOGE, WIF, LINK, SUI, NEAR, and more.

## Links

- 🏠 [Arthur DEX](https://arthurdex.com)
- 📦 [Arthur SDK](https://pypi.org/project/arthur-sdk/)
- 🤖 [ElizaOS](https://github.com/elizaos/eliza)
- 📖 [Orderly Docs](https://docs.orderly.network)

## License

MIT
