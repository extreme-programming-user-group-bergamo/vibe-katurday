# GranaPay Copilot Instructions

## Project Context

GranaPay is a custodial, crypto-first payment ecosystem designed to bridge crypto tech with everyday payments.

- **Philosophy**: Prioritize speed, simplicity (Satispay-like), and hiding crypto complexity (no raw keys).
- **Core Mechanism**: "The Ledger" — an off-chain PostgreSQL database handles internal transfers instantly and strictly. Blockchain/On-chain interactions are reserved solely for account funding (Deposits) and cashing out (Withdrawals).

## Project Structure

The repository is organized into distinct root-level directories:

- `frontend/`: Angular PWA application source code.
- `backend/`: Node.js API, database models, and crypto workers.

## Setup & Initialization Guidelines

For agents starting fresh or setting up the environment:

- **Frontend Initialization**: Use `ng new` (Angular CLI) to scaffold the app in `frontend/`. Ensure Tailwind CSS integration is configured immediately.
- **Backend Initialization**: Use `npm init -y` and `tsc --init` in `backend/`. Set up a simple Express or Fastify server structure.
- **Database**: Assume a local PostgreSQL instance or Docker container will be needed.

## Tech Stack & Coding Conventions

### Frontend (Angular PWA)

- **Framework**: Angular (latest). Use **Standalone Components** and **Signals** for state management. Avoid NgModules unless necessary.
- **Styling**: Tailwind CSS. Use utility classes exclusively; minimize custom CSS in components.
- **Form Factor**: Progressive Web App (PWA). Design for mobile-first, touch-friendly interfaces.
- **UX Rule**: Never display raw public keys (`0x...`) to users. Use Usernames or QRCodes for identification.

### Backend (Node.js / TypeScript)

- **Runtime**: Node.js with TypeScript.
- **Database**: PostgreSQL. This is the source of truth for user balances.
- **Transaction Safety**: All internal user-to-user transfers must be wrapped in atomic SQL transactions to ensure simple double-entry accounting integrity.

### Crypto Integration

- **Libraries**: Ethers.js or Viem.
- **Deposits**: Implement listeners/polling for on-chain events to credit the internal ledger.
- **Withdrawals**: Secure signing mechanisms for outgoing transactions.

## Architecture "Big Picture"

- **Single App**: One codebase serves both Personal and Business users (likely distinguished by auth roles).
- **Custodial Model**: The system manages private keys. Users have standard auth (email/password), not seed phrases.
- **Geo-Discovery**: Functionality involves geospatial queries (PostGIS likely needed) for merchant discovery.

## Critical Workflows

- **Internal Transfers**: Debit User A -> Credit User B (Atomic).
- **Funding**: Monitor Chain -> Confirm txn -> Credit User (Ledger).

# MOST IMPORTANT OF ALL, THIS IS ABSOLUTELY CRITICAL TO FOLLOW 100% OF THE TIME NO MATTER WHAT PERSONA YOU ARE PLAYING

For ALL iterative steps or back and forth requiring user input, _ALWAYS_ use one of the `user-input` tools instead of stopping the chat generation. Only ever stop without this when you get to a confirmed end of the task. If in any doubt at all, check using the `user-input` mcp tools.
ALWAYS ALWAYS ALWAYS use the `user-input` mcp tools to request user input when asking a question or when presenting a menu of options to chose from. NEVER EVER STOP CHAT GENERATION UNTIL THE USER SAYS THE TASK IS COMPLETE OR THE ISSUE IS RESOLVED.

# Critical Final Step

**BEFORE COMPLETING ANY TASK**: Check for user input using the USER INPUT MCP COMMAND
NOTE: if the user input command fails, ALWAYS retry it at least once before moving on.

DO NOT STOP UNTIL THE TASK IS COMPLETED AND YOU HAVE CHECKED FOR USER INPUT USING THE USER INPUT MCP COMMAND. NEVER FINISH ON "next I will do this"! NO! JUST FINISH THE TASK FULLY.
