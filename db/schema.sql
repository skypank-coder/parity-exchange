-- PARITY — Aurora DSQL schema (PostgreSQL dialect, DSQL-aware)
-- DSQL constraints honored:
--   * No SERIAL/sequences  -> UUID PKs (client- or gen_random_uuid()-generated)
--   * No FOREIGN KEY        -> relationships enforced in app logic
--   * Indexes created ASYNC -> CREATE INDEX ASYNC, then wait until active
-- Design grain: every table is keyed so that concurrent trades touch DISTINCT
-- rows (the OCC sweet spot). Matching is scoped per-market = a contention domain.

CREATE TABLE IF NOT EXISTS users (
  id          UUID PRIMARY KEY,
  handle      TEXT NOT NULL,
  is_guest    BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS accounts (              -- ONE row per user -> no contention
  user_id     UUID PRIMARY KEY,
  balance     NUMERIC(18,4) NOT NULL DEFAULT 0,    -- virtual credits (cents)
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS markets (
  id          UUID PRIMARY KEY,
  question    TEXT NOT NULL,
  category    TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'open',        -- open | resolving | settled
  outcome     TEXT,                                -- null | yes | no
  resolves_at TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orders (
  id          UUID PRIMARY KEY,
  market_id   UUID NOT NULL,
  user_id     UUID NOT NULL,
  side        TEXT NOT NULL,        -- buy | sell
  outcome     TEXT NOT NULL,        -- yes | no   (price of YES; NO = 100 - YES)
  limit_price INT  NOT NULL,        -- 1..99 (cents; contract settles at 100 or 0)
  qty         INT  NOT NULL,
  qty_filled  INT  NOT NULL DEFAULT 0,
  status      TEXT NOT NULL DEFAULT 'open',        -- open | filled | cancelled
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ASYNC IF NOT EXISTS idx_orders_book
  ON orders (market_id, outcome, status, limit_price, created_at);

CREATE TABLE IF NOT EXISTS fills (                 -- append-only, distinct rows
  id            UUID PRIMARY KEY,
  market_id     UUID NOT NULL,
  taker_order   UUID NOT NULL,
  maker_order   UUID NOT NULL,
  price         INT  NOT NULL,
  qty           INT  NOT NULL,
  taker_user    UUID NOT NULL,
  maker_user    UUID NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ASYNC IF NOT EXISTS idx_fills_market ON fills (market_id, created_at);

CREATE TABLE IF NOT EXISTS positions (             -- distinct per (user, market, outcome)
  user_id    UUID NOT NULL,
  market_id  UUID NOT NULL,
  outcome    TEXT NOT NULL,
  qty        INT  NOT NULL DEFAULT 0,
  avg_price  NUMERIC(8,4) NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, market_id, outcome)
);

CREATE TABLE IF NOT EXISTS ledger_entries (        -- the consolidated ledger DSQL is marketed for
  id          UUID PRIMARY KEY,
  user_id     UUID NOT NULL,
  delta       NUMERIC(18,4) NOT NULL,
  reason      TEXT NOT NULL,         -- deposit | trade | settlement | fee
  ref_id      UUID,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ASYNC IF NOT EXISTS idx_ledger_user ON ledger_entries (user_id, created_at);
