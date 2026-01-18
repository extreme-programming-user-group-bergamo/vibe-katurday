# GranaPay Documentation

> Technical documentation for the GranaPay custodial payment ecosystem.

## Structure

```
docs/
├── README.md                           # This file
├── implementation-plan-phase1-setup.md # Phase 1: Project Setup
├── architecture/                       # Architecture Decision Records
│   └── ADR-001-project-structure.md
└── api/                                # API Documentation (future)
```

## Implementation Plans

| Phase | Document | Description | Status |
|-------|----------|-------------|--------|
| 1 | [Phase 1: Setup](implementation-plan-phase1-setup.md) | Frontend/Backend scaffolding, database setup | 📋 Ready |
| 2 | Phase 2: Auth & Ledger | Authentication, basic ledger operations | 🔜 Planned |
| 3 | Phase 3: Payments | P2P transfers, transaction history | 🔜 Planned |
| 4 | Phase 4: Crypto | Deposits monitoring, withdrawals | 🔜 Planned |
| 5 | Phase 5: Discovery | Merchant profiles, geo-search | 🔜 Planned |

## Architecture Decision Records (ADRs)

| ADR | Title | Status |
|-----|-------|--------|
| [ADR-001](architecture/ADR-001-project-structure.md) | Project Structure & Tech Stack | Accepted |

## Quick Links

- **Frontend**: Angular PWA with Standalone Components + Signals + Tailwind CSS
- **Backend**: Node.js + TypeScript + Express + PostgreSQL/PostGIS
- **Crypto**: Ethers.js for blockchain interactions

## Agent Usage

These documents are designed to be consumed by the GranaPay custom agents:

- **`webdev` agent**: Use implementation plans for step-by-step execution
- **`qa-tester` agent**: Use verification checklists and test guidelines
- **`analyst-architect` agent**: Maintain and expand documentation

---

*Documentation maintained by GranaPay Analyst & Architect agent*
