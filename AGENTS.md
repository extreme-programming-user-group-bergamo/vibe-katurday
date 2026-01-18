# AGENTS.md

> **This file dictates how AI agents should interact with this repository.**

## Project Context

**GranaPay** is a custodial, crypto-first payment ecosystem designed to bridge crypto tech with everyday payments.

- **Philosophy**: Prioritize speed, simplicity (Satispay-like), and hiding crypto complexity (no raw keys).
- **Core Mechanism**: "The Ledger" — an off-chain PostgreSQL database handles internal transfers instantly and strictly. Blockchain/On-chain interactions are reserved solely for account funding (Deposits) and cashing out (Withdrawals).
- **Architecture**:
    - **Single App**: One codebase serves both Personal and Business users (likely distinguished by auth roles).
    - **Custodial Model**: The system manages private keys. Users have standard auth (email/password), not seed phrases.
    - **Geo-Discovery**: Functionality involves geospatial queries (PostGIS likely needed) for merchant discovery.

## Repository Structure

- `frontend/`: Angular PWA application source code.
- `backend/`: Node.js API, database models, and crypto workers.
- `.github/agents/`: Custom GitHub Copilot agent configurations.
- `AGENTS.md`: This file.

## Custom Agents

This project includes specialized GitHub Copilot agents in `.github/agents/`:

| Agent | File | Description |
|-------|------|-------------|
| **GranaPay Analyst & Architect** | `analyst-architect.agent.md` | System analyst for requirements gathering, architecture design, ADR creation, and technical specifications |
| **GranaPay WebDev** | `webdev.agent.md` | Full-stack developer for Angular PWA frontend and Node.js/TypeScript backend implementation |
| **GranaPay QA & Test Engineer** | `qa-tester.agent.md` | Quality assurance specialist for test strategy, unit/integration/e2e testing, and security validation |

### Using Custom Agents

In VS Code with GitHub Copilot, you can activate these agents through the Chat interface. Each agent is optimized for specific GranaPay workflows:

- Use **Analyst & Architect** when planning new features, designing APIs, or documenting architectural decisions
- Use **WebDev** when implementing frontend components, backend services, or database operations
- Use **QA & Test Engineer** when writing tests, debugging issues, or validating security

## Setup & Initialization

- **Frontend (`frontend/`)**:
    - Scaffolding: Use `ng new` (Angular CLI).
    - Styling: Ensure Tailwind CSS integration is configured immediately.
- **Backend (`backend/`)**:
    - Initialization: Use `npm init -y` and `tsc --init`.
    - Server: Express or Fastify.
- **Database**: Assume a local PostgreSQL instance or Docker container.

## Tech Stack & Coding Conventions

### Frontend (Angular PWA)

- **Framework**: Angular (latest).
    - Use **Standalone Components**.
    - Use **Signals** for state management.
    - Avoid NgModules unless necessary.
- **Styling**: Tailwind CSS.
    - Use utility classes exclusively.
    - Minimize custom CSS in components.
- **Form Factor**: Progressive Web App (PWA). Design for mobile-first, touch-friendly interfaces.
- **UX Rule**: **Never display raw public keys (`0x...`) to users.** Use Usernames or QRCodes for identification.

### Backend (Node.js / TypeScript)

- **Runtime**: Node.js with TypeScript.
- **Database**: PostgreSQL. This is the source of truth for user balances.
- **Transaction Safety**: All internal user-to-user transfers must be wrapped in atomic SQL transactions to ensure simple double-entry accounting integrity.

### Crypto Integration

- **Libraries**: Ethers.js or Viem.
- **Deposits**: Implement listeners/polling for on-chain events to credit the internal ledger.
- **Withdrawals**: Secure signing mechanisms for outgoing transactions.

## Critical Workflows

- **Internal Transfers**: Debit User A -> Credit User B (Atomic).
- **Funding**: Monitor Chain -> Confirm txn -> Credit User (Ledger).

## Agent Behavior Rules

**CRITICAL: USER INPUT PROTOCOL**
For ALL iterative steps or back and forth requiring user input, **ALWAYS** use one of the `user-input` tools instead of stopping the chat generation.
- **NEVER** stop without this when you get to a confirmed end of the task.
- **ALWAYS** use the `user-input` mcp tools to request user input when asking a question or when presenting a menu of options to chose from.
- **NEVER** stop chat generation until the user says the task is complete or the issue is resolved.

**BEFORE COMPLETING ANY TASK**:
1. Check for user input using the USER INPUT MCP COMMAND.
2. If the user input command fails, ALWAYS retry it at least once before moving on.
