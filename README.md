# ILIF - Identity-Linked Intent Firewall

> Secure your Web3 transactions with intent-based smart accounts powered by **Aleo zkSNARKs** for privacy-first validation

![ILIF Banner](https://img.shields.io/badge/Web3-Security-6366f1?style=for-the-badge)
![ERC-4337](https://img.shields.io/badge/ERC--4337-Compatible-8b5cf6?style=for-the-badge)
![Aleo](https://img.shields.io/badge/Aleo-Privacy-ec4899?style=for-the-badge)

## 🛡️ Overview

ILIF (Identity-Linked Intent Firewall) is a next-generation blockchain security protocol that combines **intent-based transactions** with **Aleo's zero-knowledge proofs** to create a privacy-preserving firewall layer for Web3 interactions. Built with ERC-4337 account abstraction and Aleo's Leo programming language, ILIF ensures that only pre-approved, validated transactions can execute while keeping sensitive transaction data completely private.

### Key Features

- 🔐 **Intent-Based Security**: Sign your intentions, not arbitrary transactions
- 🕵️ **Aleo Privacy**: Complete transaction privacy using zkSNARKs - amounts and recipients remain encrypted
- 🔑 **Leo Wallet Integration**: Connect with Leo Wallet for privacy-preserving authentication
- ⚡ **ERC-4337 Compatible**: Full account abstraction support with gasless transactions
- 🚫 **Firewall Protection**: Automatic validation and blocking of malicious transactions
- 📝 **Intent Manifests**: Define precise transaction parameters with expiration times
- 🔄 **Batch Operations**: Execute multiple transactions atomically with a single signature
- 🌐 **Hybrid Architecture**: Combines Ethereum smart accounts with Aleo privacy layer

## 📁 Project Structure

```
Testrun/
├── aleo/               # Aleo privacy layer (NEW!)
│   └── ilif_intent_validator/
│       ├── src/
│       │   └── main.leo                    # Privacy-preserving intent validation
│       ├── build/                          # Compiled Aleo instructions
│       └── program.json                    # Program manifest
│
├── contracts/          # Ethereum smart contracts
│   ├── contracts/
│   │   ├── ILIFSmartAccount.sol           # Base smart account
│   │   ├── ILIFSmartAccountZk.sol         # zkSync-extended account
│   │   ├── MockZkIdentityRegistry.sol     # zkIdentity registry (mock)
│   │   └── interfaces/
│   │       └── IZkIdentity.sol            # zkIdentity interface
│   ├── test/                             # Contract tests
│   ├── scripts/                          # Deployment scripts
│   └── hardhat.config.cjs                # Hardhat configuration
│
├── sdk/                # TypeScript SDK
│   └── src/
│       ├── index.ts                      # Intent creation utilities
│       ├── aleo.ts                       # Aleo SDK integration (NEW!) 
│       ├── schema.ts                     # Zod validation schemas
│       └── types.ts                      # TypeScript types
│
└── web/                # Next.js web application
    └── src/
        ├── app/                          # Next.js pages
        ├── components/                   # React components
        │   └── AleoWalletButton.tsx     # Leo Wallet connect (NEW!)
        └── config/
            └── aleo.ts                   # Aleo config (NEW!)
```

## 🚀 Quick Start

### Prerequisites

- Node.js v18+ and npm
- MetaMask or compatible Web3 wallet
- (Optional) Private key for testnet deployment

### Installation

1. **Clone the repository**
   ```bash
   cd Testrun
   ```

2. **Install contract dependencies**
   ```bash
   cd contracts
   npm install
   ```

3. **Install SDK dependencies**
   ```bash
   cd ../sdk
   npm install
   ```

4. **Install web app dependencies**
   ```bash
   cd ../web
   npm install
   ```

### Running Locally

#### 1. Start Local Hardhat Node

```bash
cd contracts
npx hardhat node
```

This starts a local Ethereum network at `http://127.0.0.1:8545`

#### 2. Deploy Contracts

In a new terminal:

```bash
cd contracts
npx hardhat run scripts/deploy.js --network hardhat
```

#### 3. Run Tests

```bash
cd contracts
npm test
```

#### 4. Start Web Application

```bash
cd web
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) in your browser.

## 📝 Smart Contracts

### ILIFSmartAccount

Base ERC-4337 smart account with intent validation:

```solidity
function executeWithIntent(
    address to,
    uint256 value,
    bytes calldata data,
    bytes calldata intentSignature,
    uint256 intentExpiration
) external
```

### ILIFSmartAccountZk

Extended version with zkSync identity integration:

```solidity
function executeWithZkIdentity(
    address to,
    uint256 value,
    bytes calldata data,
    bytes calldata intentSignature,
    uint256 intentExpiration,
    bytes32 identityCommitment,
    bytes calldata identityProof,
    bytes32 nonce
) external
```

### Features

- ✅ Intent signature validation
- ✅ Expiration checking
- ✅ Replay protection (nonce-based)
- ✅ zkSync identity verification
- ✅ Batch transaction execution
- ✅ ERC-4337 EntryPoint integration

## 🌐 Web Application

The web interface provides:

- **Wallet Connection**: Connect MetaMask, WalletConnect, etc.
- **Intent Builder**: Create and sign transaction intents
- **Account Dashboard**: View balance and manage zkSync identity
- **Transaction History**: Track all intents (pending/executed/expired)
- **Dark Mode**: Modern, responsive UI with glassmorphism design

### Features Showcase

| Feature | Description |
|---------|-------------|
| Intent Creation | Define target, value, data, and expiration |
| zkSync Integration | Link and verify zkSync identities |
| Real-time Balance | Live wallet balance display |
| Transaction Filtering | Filter by status (pending/executed/expired) |
| Responsive Design | Works on mobile, tablet, and desktop |

## 🔧 Configuration

### Environment Variables

Create `.env` files in the respective directories:

**contracts/.env**:
```env
PRIVATE_KEY=your_private_key_here
SEPOLIA_RPC_URL=https://rpc.sepolia.org
ETHERSCAN_API_KEY=your_etherscan_api_key
```

**web/.env.local**:
```env
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id
```

### Network Configuration

ILIF supports:
- **Local Hardhat**: Development and testing
- **Sepolia**: Ethereum testnet
- **zkSync Sepolia**: zkSync Era testnet
- **zkSync Mainnet**: Production deployment

## 🧪 Testing

### Run Contract Tests

```bash
cd contracts
npm test
```

### Test Files

- `ILIFSmartAccount.test.ts`: Base functionality tests
- `ILIFSmartAccountZk.test.ts`: zkSync integration tests

### Coverage

- ✅ Intent creation and validation
- ✅ Signature verification
- ✅ Expiration checking
- ✅ zkSync identity linking/revocation
- ✅ Replay protection
- ✅ Batch execution

## 📚 How It Works

### Intent Flow

```mermaid
sequenceDiagram
    participant User
    participant Wallet
    participant ILIF
    participant EntryPoint
    participant Target

    User->>Wallet: Create Intent
    Wallet->>User: Sign Intent Hash
    User->>EntryPoint: Submit UserOp
    EntryPoint->>ILIF: Execute with Intent
    ILIF->>ILIF: Validate Signature
    ILIF->>ILIF: Check Expiration
    ILIF->>ILIF: Verify Parameters
    ILIF->>Target: Execute Transaction
    Target->>ILIF: Return Result
    ILIF->>EntryPoint: Emit Event
```

### Security Model

1. **User signs Intent**: Hash of (target, value, data, expiration)
2. **Firewall validates**: Signature, expiration, parameters match
3. **zkSync verifies** (optional): Zero-knowledge identity proof
4. **Transaction executes**: Only if all checks pass

## 🚢 Deployment

### Deploy to Sepolia

```bash
cd contracts
npx hardhat run scripts/deploy.js --network sepolia
```

### Deploy to zkSync

```bash
npx hardhat run scripts/deploy.js --network zkSyncSepoliaTestnet
```

### Verify Contracts

```bash
npx hardhat verify --network sepolia DEPLOYED_CONTRACT_ADDRESS
```

## 🛠️ Development

### Adding New Features

1. Update smart contracts in `contracts/contracts/`
2. Add tests in `contracts/test/`
3. Update SDK types in `sdk/src/types.ts`
4. Update web components in `web/src/components/`

### Code Style

- **Solidity**: Follow Solidity style guide
- **TypeScript**: ESLint + Prettier
- **React**: Functional components with hooks
- **CSS**: CSS Modules with BEM-like naming

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

ISC License

## 🔗 Links

- **Documentation**: Coming soon
- **Discord**: Coming soon
- **Twitter**: Coming soon

## 💡 Use Cases

- **DeFi Protocols**: Pre-approve specific swap parameters
- **DAO Governance**: Sign voting intents with time limits
- **NFT Marketplaces**: Safe trading with price limits
- **Payment Systems**: Recurring payments with constraints
- **Identity Systems**: Privacy-preserving authentication

## ⚠️ Security Notice

> **Warning**: This is experimental software. Smart contracts have not been audited. Use at your own risk. Never use with real funds without proper security review.

## 📞 Support

For questions or issues:
- Open an issue on GitHub
- Check the documentation
- Join our community channels

---

**Built with ❤️ for Web3 Security**
