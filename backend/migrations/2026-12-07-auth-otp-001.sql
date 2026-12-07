-- Stage 3: OTP challenge storage and rate-limit counters. Additive only.
-- Do not apply remotely until a fresh D1 backup and schema review are complete.
CREATE TABLE IF NOT EXISTS auth_otp_challenges (
  id TEXT PRIMARY KEY,
  phone_e164 TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 6),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','verified','expired','locked','delivery_failed')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  verified_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_auth_otp_phone_created ON auth_otp_challenges(phone_e164, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_auth_otp_expiry ON auth_otp_challenges(expires_at, status);
CREATE TABLE IF NOT EXISTS auth_otp_rate_limits (
  scope_key TEXT NOT NULL,
  window_started_at TEXT NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(scope_key, window_started_at)
);
