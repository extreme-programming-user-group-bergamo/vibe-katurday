# ADR-001: Project Structure & Technology Stack

## Status

**Accepted** - January 17, 2026

## Context

GranaPay is a custodial, crypto-first payment ecosystem that needs to:

1. Provide a seamless mobile-first user experience (Satispay-like)
2. Handle financial transactions with strict integrity guarantees
3. Support both personal and business users in a single application
4. Enable geo-discovery of merchants
5. Integrate with blockchain for deposits and withdrawals
6. Hide crypto complexity from end users

We need to establish the foundational project structure and technology choices that will support these requirements for the long term.

## Decision

### Repository Structure

We will use a **monorepo** structure with clearly separated `frontend/` and `backend/` directories:

```
vibe-katurday/
├── frontend/    # Angular PWA
├── backend/     # Node.js API
├── docker/      # Container configurations
└── docs/        # Documentation
```

**Rationale**: 
- Clear separation of concerns
- Independent deployment pipelines possible
- Shared tooling at root level (prettier, git hooks)
- Easy onboarding for frontend or backend specialists

### Frontend: Angular PWA

**Framework**: Angular (latest) with:
- **Standalone Components** (no NgModules)
- **Signals** for reactive state management
- **Tailwind CSS** for styling
- **PWA** capabilities for mobile-like experience

**Rationale**:
- Angular provides robust architecture for complex financial apps
- Standalone Components reduce boilerplate and improve tree-shaking
- Signals offer better performance than Zone.js-based change detection
- Tailwind enables rapid, consistent UI development
- PWA allows "Add to Home Screen" without app store deployment

### Backend: Node.js + TypeScript

**Runtime**: Node.js with TypeScript and:
- **Express** (or Fastify) for HTTP server
- **Knex.js** for SQL query building and migrations
- **Zod** for runtime validation
- **JWT** for authentication

**Rationale**:
- TypeScript provides type safety crucial for financial operations
- Express is battle-tested and well-documented
- Knex.js offers flexible query building while maintaining SQL control
- Zod provides runtime validation matching TypeScript types

### Database: PostgreSQL + PostGIS

**Database**: PostgreSQL 15 with PostGIS extension

**Rationale**:
- PostgreSQL is ACID-compliant, essential for financial transactions
- Native support for `CHECK` constraints (e.g., `balance >= 0`)
- PostGIS enables efficient geo-spatial queries for merchant discovery
- Excellent tooling and community support
- JSON/JSONB support for flexible metadata storage

### The Ledger Architecture

**Design**: Off-chain ledger with PostgreSQL as source of truth

```
Internal Transfer: User A → Debit → Credit → User B (single atomic transaction)
Deposit: Blockchain → Monitor → Credit Ledger
Withdrawal: Debit Ledger → Sign → Broadcast → Blockchain
```

**Rationale**:
- Instant, zero-fee internal transfers
- Blockchain interactions only for funding/withdrawal
- Atomic SQL transactions ensure balance integrity
- Full audit trail via transactions table

### Crypto Integration: Ethers.js

**Library**: Ethers.js v6

**Rationale**:
- Well-maintained and widely used
- Excellent TypeScript support
- Clean API for common operations
- Good documentation

*Alternative considered: Viem - newer, potentially better performance, but less mature ecosystem*

## Consequences

### Positive

- **Type Safety**: TypeScript across the stack reduces runtime errors
- **Developer Experience**: Modern tooling and clear patterns
- **Performance**: Signals and PWA caching improve perceived speed
- **Scalability**: PostgreSQL can handle significant transaction volume
- **Flexibility**: Monorepo allows coordinated changes across stack

### Negative

- **Learning Curve**: Signals and Standalone Components are newer Angular patterns
- **PostgreSQL Hosting**: Requires managed PostgreSQL with PostGIS support
- **Build Complexity**: Two separate build processes to maintain

### Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Angular version updates | Pin versions, use LTS releases |
| PostgreSQL availability | Use managed service (e.g., Supabase, Neon) |
| Crypto library changes | Abstract behind service layer |

## Alternatives Considered

### Frontend Alternatives

| Option | Pros | Cons | Decision |
|--------|------|------|----------|
| **Angular** | Robust, typed, team expertise | Larger bundle, learning curve | ✅ Selected |
| React | Flexible, huge ecosystem | State management complexity | ❌ Rejected |
| Vue | Gentle learning curve | Less enterprise adoption | ❌ Rejected |

### Backend Alternatives

| Option | Pros | Cons | Decision |
|--------|------|------|----------|
| **Node.js/Express** | JS ecosystem, TypeScript | Single-threaded | ✅ Selected |
| Fastify | Faster, schema validation | Less ecosystem | ⚖️ Alternative |
| Go | Performance, concurrency | Different language | ❌ Rejected |
| Rust | Safety, performance | Steep learning curve | ❌ Rejected |

### Database Alternatives

| Option | Pros | Cons | Decision |
|--------|------|------|----------|
| **PostgreSQL** | ACID, PostGIS, mature | Ops complexity | ✅ Selected |
| MySQL | Simple, widely hosted | No PostGIS equivalent | ❌ Rejected |
| MongoDB | Flexible schema | Not ideal for financial | ❌ Rejected |

---

*ADR maintained by GranaPay Analyst & Architect agent*
