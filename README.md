# GranaPay 🧀💰

> **GranaPay** is an open-source project aiming to provide a seamless and user-friendly way to manage and transact with cryptocurrencies. Inspired by the frictionless experience of Satispay, this project bridges the gap between complex crypto tech and everyday payments.

## Product Vision
To build a **custodial, crypto-first payment ecosystem** that prioritizes speed, simplicity, and real-world merchant adoption over technical complexity.

## Core Features

### 💸 Payments & Identity
- **Instant Peer-to-Peer Transfers**: Send and receive crypto instantly between users with zero friction.
- **User-Friendly Identity**: Users are identified by unique **Usernames** and **QRCodes**, ensuring no one ever handles a raw public key (`0x...`).
- **Easy Merchant Payments**: A simplified flow for merchants to accept crypto at the Point of Sale.

### 📍 Discovery
- **Geo-located Merchant Discovery**: An in-app map to find nearby shops and businesses that accept payments, driving foot traffic to crypto-friendly merchants.

### 🏦 Architecture & Funding
- **Custodial Design**: The service manages private keys and security, offering familiar "Forgot Password" recovery flows and minimizing user risk.
- **Crypto-First Funding**: Users fund their balances strictly by depositing cryptocurrency from external wallets (no direct fiat on-ramp).
- **Unified Application**: A single app experience for both **Personal** users and **Business** merchants (initially).

## Tech Stack

### Frontend (PWA WebApp)
- **Framework**: **Angular** - Chosen for robust architecture and team expertise.
- **Styling**: **Tailwind CSS** - For a distinctive, modern look.
- **PWA**: Optimized for "Add to Home Screen" to mimic a native app experience.

### Backend ("The Ledger")
- **Runtime**: **Node.js (TypeScript)**.
- **Database**: **PostgreSQL** - Handles the internal off-chain ledger for instant, zero-fee user-to-user transfers.
- **Architecture**: REST API structure prioritizing security and atomic transactions.

### Crypto Engine
- **Libraries**: **Ethers.js / Viem** - Handles on-chain interactions (Deposits monitoring & Withdrawals execution).

