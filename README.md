# Parity

> A real-time, globally-consistent **event exchange** on **Amazon Aurora DSQL** + **Vercel**.
> Binary YES/NO contracts, a continuous limit order book per market, instant settlement.

**The one sentence:** an exchange normally needs a clearinghouse, a distributed ledger, and an
infra team — Aurora DSQL collapses that into a serverless primitive, so one developer can build a
globally-fair, always-on exchange that settles instantly, with zero ops.

## Why DSQL (the design is the point)

DSQL uses **optimistic concurrency control with snapshot isolation** — excellent when transactions
touch **distinct rows**, bad under hot-row contention. Parity is designed *with that grain*:

- **Matching is scoped per-market** — each market is its own contention domain.
- **The ledger is rows of distinct accounts/positions** — every fill debits the buyer and credits
  the seller (distinct rows): the OCC sweet spot.
- **Conflicts retry** — on `SQLSTATE 40001` the whole transaction retries with exponential backoff +
  jitter ([src/lib/tx.ts](src/lib/tx.ts)).
- **DSQL-aware schema** — UUID PKs (no sequences), no foreign keys (enforced in app logic), `CREATE
  INDEX ASYNC` ([db/schema.sql](db/schema.sql)).
- **No secrets** — the Postgres password is a short-lived IAM auth token minted on demand; on Vercel
  the Marketplace integration federates OIDC → IAM ([src/lib/db.ts](src/lib/db.ts)).

## Core modules (hand-written, unit-tested)

| File | Role |
|---|---|
| [src/lib/match.ts](src/lib/match.ts) | Pure price-time matcher + the atomic match/ledger transaction |
| [src/lib/tx.ts](src/lib/tx.ts) | OCC retry wrapper (40001 → backoff + jitter) |
| [src/lib/settle.ts](src/lib/settle.ts) | Instant market settlement (winners → 100¢, losers → 0¢) |
| [src/lib/db.ts](src/lib/db.ts) | DSQL pool with IAM-token auth |
| [src/lib/accounts.ts](src/lib/accounts.ts) | Guest sessions (one click → funded demo account) |

The conditional debit (`UPDATE … WHERE balance >= cost`) makes **no negative balance / no
double-spend** hold atomically. Cash is conserved on every fill, so the ledger nets to exactly 0.

## API

```
POST   /api/session              mint a funded guest account (sets cookie)
GET    /api/session              current user
GET    /api/markets              list markets (+ last price)
POST   /api/markets              create a market
GET    /api/markets/[id]/book    order book + recent trades (poll ~400ms)
POST   /api/markets/[id]/settle  resolve a market { outcome: yes|no }
POST   /api/orders               place a limit order (matches + settles fills)
DELETE /api/orders/[id]          cancel an open order
GET    /api/portfolio            balance, positions, open orders
```

## Run it

```bash
cp .env.example .env.local      # set DSQL_ENDPOINT + DSQL_REGION
npm run db:migrate              # apply db/schema.sql (waits for ASYNC indexes)
npm run db:seed                 # demo markets + house liquidity
npm run dev                     # http://localhost:3000

npm test                        # pure matcher unit tests
npx tsx scripts/stress.ts       # consistency proof: fire ~200 trades → ledger nets to 0
```

Built with Next.js (App Router) + TypeScript + Tailwind v4 + Geist, deployed on Vercel.
Created for the H0 Hackathon · Track 1.
