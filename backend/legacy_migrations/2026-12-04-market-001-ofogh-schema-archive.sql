-- ARCHIVED: incompatible with the independent Bazar Ahan production D1 schema. Never apply.
-- Additive market schema for bazar-ahan-production D1 database.
-- Existing site tables are intentionally not altered.
CREATE TABLE IF NOT EXISTS market_schema_migrations (
  version TEXT PRIMARY KEY,
  description TEXT NOT NULL,
  applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS market_categories (
  id TEXT PRIMARY KEY,
  parent_id TEXT REFERENCES market_categories(id) ON DELETE RESTRICT,
  code TEXT NOT NULL UNIQUE,
  name_fa TEXT NOT NULL,
  market_path TEXT NOT NULL DEFAULT 'goods',
  sort_order INTEGER NOT NULL DEFAULT 100,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS market_businesses (
  id TEXT PRIMARY KEY,
  owner_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  legal_name TEXT NOT NULL,
  display_name TEXT NOT NULL,
  business_type TEXT NOT NULL DEFAULT 'company' CHECK (business_type IN ('company','shop','manufacturer','contractor','individual','carrier')),
  description TEXT NOT NULL DEFAULT '',
  website_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending_review' CHECK (status IN ('pending_review','active','suspended','rejected')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS market_business_members (
  business_id TEXT NOT NULL REFERENCES market_businesses(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  member_role TEXT NOT NULL DEFAULT 'member' CHECK (member_role IN ('owner','manager','publisher','member')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('invited','active','suspended','left')),
  joined_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (business_id,user_id)
);

CREATE TABLE IF NOT EXISTS market_listings (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL REFERENCES market_businesses(id) ON DELETE RESTRICT,
  category_id TEXT NOT NULL REFERENCES market_categories(id) ON DELETE RESTRICT,
  created_by TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  listing_kind TEXT NOT NULL DEFAULT 'product' CHECK (listing_kind IN ('product','service','job','worker','contractor')),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  specifications_json TEXT NOT NULL DEFAULT '{}',
  quantity REAL CHECK (quantity IS NULL OR quantity >= 0),
  quantity_unit TEXT,
  price_amount_minor INTEGER CHECK (price_amount_minor IS NULL OR price_amount_minor >= 0),
  currency_code TEXT NOT NULL DEFAULT 'IRR',
  price_basis TEXT NOT NULL DEFAULT 'negotiable' CHECK (price_basis IN ('fixed','negotiable','quote_only')),
  city TEXT,
  region TEXT,
  country_code TEXT NOT NULL DEFAULT 'IR',
  status TEXT NOT NULL DEFAULT 'pending_review' CHECK (status IN ('draft','pending_review','published','rejected','archived')),
  published_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS market_listing_media (
  id TEXT PRIMARY KEY,
  listing_id TEXT NOT NULL REFERENCES market_listings(id) ON DELETE CASCADE,
  storage_key TEXT NOT NULL,
  content_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL CHECK (size_bytes >= 0),
  alt_text TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS market_trades (
  id TEXT PRIMARY KEY,
  listing_id TEXT NOT NULL REFERENCES market_listings(id) ON DELETE RESTRICT,
  buyer_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  seller_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  quantity REAL NOT NULL CHECK (quantity > 0),
  amount_minor INTEGER NOT NULL CHECK (amount_minor >= 0),
  currency_code TEXT NOT NULL,
  terms_json TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'terms_pending' CHECK (status IN ('terms_pending','terms_agreed','carrier_assigned','loading','loaded','in_transit','arrived','payment_pending','payment_confirmed','delivery_authorized','delivered','closed','exception_open','cancelled','return_review','returned')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS market_shipments (
  id TEXT PRIMARY KEY,
  trade_id TEXT NOT NULL UNIQUE REFERENCES market_trades(id) ON DELETE RESTRICT,
  carrier_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  vehicle_registration TEXT,
  driver_name TEXT,
  loading_location_json TEXT NOT NULL DEFAULT '{}',
  destination_location_json TEXT NOT NULL DEFAULT '{}',
  cargo_description TEXT NOT NULL DEFAULT '',
  loaded_at TEXT,
  arrived_at TEXT,
  delivered_at TEXT,
  status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned','assigned','loading','loaded','in_transit','arrived','delivered','incident','returned','cancelled')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS market_payment_events (
  id TEXT PRIMARY KEY,
  trade_id TEXT NOT NULL REFERENCES market_trades(id) ON DELETE RESTRICT,
  provider TEXT NOT NULL,
  provider_event_id TEXT NOT NULL,
  payment_status TEXT NOT NULL CHECK (payment_status IN ('pending','processing','confirmed','failed','reversed','disputed')),
  amount_minor INTEGER NOT NULL CHECK (amount_minor >= 0),
  currency_code TEXT NOT NULL,
  signature_verified INTEGER NOT NULL CHECK (signature_verified IN (0,1)),
  payload_hash TEXT NOT NULL,
  occurred_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(provider,provider_event_id)
);

CREATE TABLE IF NOT EXISTS market_delivery_authorizations (
  id TEXT PRIMARY KEY,
  trade_id TEXT NOT NULL REFERENCES market_trades(id) ON DELETE RESTRICT,
  shipment_id TEXT NOT NULL REFERENCES market_shipments(id) ON DELETE RESTRICT,
  token_hash TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','used','revoked','expired')),
  expires_at TEXT NOT NULL,
  used_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS market_exceptions (
  id TEXT PRIMARY KEY,
  trade_id TEXT NOT NULL REFERENCES market_trades(id) ON DELETE RESTRICT,
  shipment_id TEXT REFERENCES market_shipments(id) ON DELETE RESTRICT,
  opened_by TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  evidence_json TEXT NOT NULL DEFAULT '[]',
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low','normal','high','urgent')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','under_review','awaiting_party','referred','resolved','rejected')),
  assigned_to TEXT REFERENCES users(id) ON DELETE SET NULL,
  resolution TEXT,
  resolved_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS market_insurance_policies (
  id TEXT PRIMARY KEY,
  shipment_id TEXT NOT NULL REFERENCES market_shipments(id) ON DELETE CASCADE,
  insurer_name TEXT NOT NULL,
  policy_number TEXT NOT NULL,
  coverage_description TEXT NOT NULL DEFAULT '',
  coverage_limit_minor INTEGER,
  currency_code TEXT NOT NULL DEFAULT 'IRR',
  valid_from TEXT NOT NULL,
  valid_until TEXT NOT NULL,
  evidence_storage_key TEXT,
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted','verified','expired','rejected')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS market_compensation_claims (
  id TEXT PRIMARY KEY,
  exception_id TEXT NOT NULL REFERENCES market_exceptions(id) ON DELETE RESTRICT,
  claimant_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  amount_minor INTEGER NOT NULL CHECK (amount_minor >= 0),
  currency_code TEXT NOT NULL,
  court_order_reference TEXT,
  court_order_verified INTEGER NOT NULL DEFAULT 0 CHECK (court_order_verified IN (0,1)),
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted','under_review','approved','rejected','paid')),
  decision_note TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS market_audit_events (
  id TEXT PRIMARY KEY,
  actor_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL,
  target_type TEXT,
  target_id TEXT,
  outcome TEXT NOT NULL CHECK (outcome IN ('success','denied','failure')),
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_market_listings_public ON market_listings(status,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_market_listings_category ON market_listings(category_id,status,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_market_listings_business ON market_listings(business_id,status);
CREATE INDEX IF NOT EXISTS idx_market_trades_buyer ON market_trades(buyer_user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_market_trades_seller ON market_trades(seller_user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_market_exceptions_status ON market_exceptions(status,priority,created_at);
CREATE INDEX IF NOT EXISTS idx_market_audit_target ON market_audit_events(target_type,target_id,created_at);

INSERT OR IGNORE INTO market_categories(id,code,name_fa,market_path,sort_order) VALUES
 ('steel-products','steel-products','محصولات فولادی','goods',10),
 ('roofing','roofing','مصالح و خدمات شیروانی','roofing',20),
 ('roofing-corrugated','roofing-corrugated','ورق کرکره','roofing',21),
 ('roofing-flashing','roofing-flashing','فلاشینگ و آب‌بندی','roofing',22),
 ('roofing-accessories','roofing-accessories','متعلقات شیروانی','roofing',23),
 ('construction-services','construction-services','خدمات ساختمانی','services',30),
 ('jobs','jobs','استخدام و فرصت شغلی','jobs',40),
 ('workers','workers','کارگر و نیروی اجرایی','jobs',41),
 ('contractors','contractors','پیمانکاران','services',42);

INSERT OR IGNORE INTO market_schema_migrations(version,description)
VALUES ('2026-12-04-market-001','Additive market, trade, shipment and MIRSST operational schema for Ofogh Andishe CMS D1');
