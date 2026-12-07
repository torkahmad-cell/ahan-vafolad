-- Stage 1 additive support tables. Existing site tables remain untouched.
CREATE TABLE IF NOT EXISTS market_audit_events (
  id TEXT PRIMARY KEY, actor_user_id TEXT, action TEXT NOT NULL,
  entity_type TEXT NOT NULL, entity_id TEXT NOT NULL, outcome TEXT NOT NULL,
  metadata_json TEXT NOT NULL DEFAULT '{}', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_market_audit_entity ON market_audit_events(entity_type,entity_id,created_at);
CREATE TABLE IF NOT EXISTS market_rate_limits (
  bucket INTEGER NOT NULL, key TEXT NOT NULL, count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(bucket,key)
);
CREATE TABLE IF NOT EXISTS market_payment_events (
  id TEXT PRIMARY KEY, trade_id TEXT NOT NULL REFERENCES market_trades(id),
  provider TEXT NOT NULL, provider_event_id TEXT NOT NULL UNIQUE,
  event_type TEXT NOT NULL, amount_minor INTEGER, currency_code TEXT,
  signature_verified INTEGER NOT NULL DEFAULT 0 CHECK(signature_verified IN (0,1)),
  payload_hash TEXT NOT NULL, received_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS market_delivery_authorizations (
  id TEXT PRIMARY KEY, trade_id TEXT NOT NULL UNIQUE REFERENCES market_trades(id),
  authorized_by TEXT NOT NULL, payment_event_id TEXT NOT NULL REFERENCES market_payment_events(id),
  authorization_code_hash TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'active'
    CHECK(status IN ('active','used','revoked','expired')),
  expires_at TEXT NOT NULL, used_at TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
