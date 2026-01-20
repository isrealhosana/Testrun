# Aleo Integration for ILIF

This directory contains the Leo smart contracts for privacy-preserving transaction intent validation using zero-knowledge proofs on the Aleo blockchain.

## 📁 Structure

```
aleo/
├── ilif_intent_validator/      # Main Leo program
│   ├── src/
│   │   └── main.leo           # Intent validation logic  
│   ├── build/                 # Compiled Aleo instructions
│   ├── program.json          # Program manifest
│   └── .env                  # Private keys (DO NOT COMMIT)
└── README.md                 # This file
```

## 🚀 Quick Start

### Prerequisites

- Leo CLI (already installed: v2.0.0)
- Aleo account with testnet credits

### Build the Program

```bash
cd ilif_intent_validator
leo build
```

### Run Tests Locally

```bash
leo run create_intent "aleo1test..." "1000000u64" "1234567890u64" "12345field"
```

### Deploy to Testnet

```bash
# Make sure you have testnet credits in your account
leo deploy --network testnet3

# The program will be deployed as: ilif_intent_validator.aleo
```

## 🔐 Privacy Features

The Leo program provides:

- **Private Intent Creation**: Create encrypted transaction intents
- **Zero-Knowledge Validation**: Validate intents without revealing data
- **Replay Protection**: Unique nonces prevent intent reuse
- **Expiration Checks**: Automatic validation of time constraints

## 📝 Smart Contract Functions

### `create_intent`

Creates a new privacy-preserving intent record.

**Parameters**:
- `target`: address - Target address for the transaction
- `amount`: u64 - Amount in microcredits  
- `expiration`: u64 - Unix timestamp when intent expires
- `nonce`: field - Unique identifier for replay protection

**Returns**: `Intent` record (encrypted)

### `validate_intent`

Validates an intent using zero-knowledge proofs.

**Parameters**:
- `intent`: Intent - The encrypted intent record
- `current_time`: u64 - Current Unix timestamp

**Returns**: `bool` - True if valid (transaction fails if invalid)

### `execute_intent`

Executes and consumes an intent (prevents replay).

**Parameters**:
- `intent`: Intent - The encrypted intent record
- `current_time`: u64 - Current Unix timestamp

**Returns**: `bool` - True if successfully executed

## 🔗 Integration with TypeScript

The SDK in `../sdk/src/aleo.ts` provides a TypeScript interface:

```typescript
import { AleoIntentManager } from '../sdk/src/aleo';

const manager = new AleoIntentManager(privateKey);
const { txId, intentRecord } = await manager.createIntent(
    'aleo1target...',
    BigInt(1000000), // 1 credit
    Math.floor(Date.now() / 1000) + 3600 // 1 hour expiration
);
```

## 🌐 Testnet Information

- **Network**: Aleo Testnet3
- **RPC URL**: `https://api.explorer.provable.com/v1/testnet3`
- **Explorer**: https://explorer.provable.com/
- **Faucet Tokens**: Available at `aleo1z27349l6dc825evgtv7khc2yw8fsu3x3qgju8d6rgnuprtrang8qvqv3kf`

## 🛠️ Development

### Local Execution

Test functions locally before deploying:

```bash
# Create an intent
leo run create_intent \
    "aleo1qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq3ljyzc" \
    "1000000u64" \
    "1735689600u64" \
    "12345678field"

# Validate an intent  
leo run validate_intent \
    "{owner:aleo1...,target:aleo1...,amount:1000000u64,expiration:1735689600u64,nonce:12345678field}" \
    "1735680000u64"
```

### Debugging

View program execution traces:

```bash
leo execute --trace create_intent ...
```

## 🔒 Security Notes

> **Warning**: Keep your `.env` file secure and NEVER commit it to version control.

> **Privacy**: All transaction data (amounts, targets) remain encrypted on-chain. Only intent owners can decrypt their records.

## 📚 Resources

- [Leo Language Documentation](https://leo-lang.org)
- [Aleo Developer Docs](https://developer.aleo.org)
- [Leo Playground](https://play.leo-lang.org)
- [Aleo Discord](https://discord.gg/aleo)

---

**Built with Aleo for privacy-first Web3 security** 🛡️
