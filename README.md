# 🚀 Airdrop DApp (ERC20) – Quick Start Guide

A simplified summary for running and testing the **Blockchain Airdrop Project** using **Hardhat** and **MetaMask** on **Sepolia Testnet**.

---

## 🧩 Project Summary

| Component           | Description                                                  |
|---------------------|--------------------------------------------------------------|
| **Smart Contracts** | `MockToken.sol` (ERC20 token), `MẻkleAirdrop.sol`            |
| **Frontend**        | HTML + JS + Ethers.js for user/admin interaction             |
| **Network**         | Sepolia Testnet                                              |
| **Framework**       | Hardhat + TypeScript                                         |
| **Admin Role**      | Deploys, funds, sets airdrop, whitelist and withdraws tokens |
| **User Role**       | Connects wallet and claims assigned tokens                   |
| **Token Symbol**    | `MTK`                                                        |

---

## ⚙️ Setup & Environment

Create `.env` file:
```bash
PRIVATE_KEY=<YOUR_WALLET_PRIVATE_KEY>
SEPOLIA_RPC=
ETHERSCAN_API_KEY=<YOUR_ETHERSCAN_API_KEY>
REPORT_GAS=true
AIRDROP_TOKEN=<SET_AFTER_MOCKTOKEN_DEPLOY>
MERKLE_ROOT=
```

---

# Install dependencies
```bash
npm install
```

# Compile contracts
```bash
npx hardhat compile
```

# Create merkle root + proof 
```bash
npx ts-node scripts/generateMerkleRoot.ts
```
After create, copy the merkle root address printed in console and add to .env:
```bash
MERKLE_ROOT=...
```

# Deploy MockToken (ERC20)
```bash
npx hardhat deploy --network sepolia --tags MockToken
```
After deploy, copy the token address printed in console and add to .env:
```bash
AIRDROP_TOKEN=...
```

# Deploy Airdrop
```bash
npx hardhat deploy --network sepolia --tags MerkleAirdrop
```
After deploy, copy the airdrop address printed in console and add to .env:
```bash
AIRDROP_ADDRESS=...
```

# Verify contract
```bash
npx hardhat verify --network sepolia <AIRDROP_ADDRESS> <AIRDROP_TOKEN> <MERKLE_ROOT>
```

# Transfer token into Airdrop contract
Send tokens from deployer to airdrop contract:
```bash
npx hardhat run scripts/transferToAirdrop.ts --network sepolia 
```

# Launch UI
Run live server


