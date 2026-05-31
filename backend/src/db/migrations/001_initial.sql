-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Users
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  address_line1 VARCHAR(255) NOT NULL,
  address_line2 VARCHAR(255),
  city VARCHAR(100) NOT NULL,
  state VARCHAR(50) NOT NULL,
  zip VARCHAR(20) NOT NULL,
  phone VARCHAR(30),
  subscription_status VARCHAR(20) NOT NULL DEFAULT 'free'
    CHECK (subscription_status IN ('free', 'active', 'cancelled', 'paused')),
  stripe_customer_id VARCHAR(255),
  role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Brokers
CREATE TABLE IF NOT EXISTS brokers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) UNIQUE NOT NULL,
  category VARCHAR(50) NOT NULL
    CHECK (category IN ('people_search', 'credit_agg', 'marketing', 'data_agg')),
  submit_method VARCHAR(20) NOT NULL
    CHECK (submit_method IN ('http_form', 'api', 'postal', 'email')),
  opt_out_url TEXT,
  is_fcra_covered BOOLEAN NOT NULL DEFAULT FALSE,
  is_glba_covered BOOLEAN NOT NULL DEFAULT FALSE,
  requires_id_verification BOOLEAN NOT NULL DEFAULT FALSE,
  avg_completion_days INT NOT NULL DEFAULT 30,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Removal requests (one per user "campaign")
CREATE TABLE IF NOT EXISTS removal_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL DEFAULT 'queued'
    CHECK (status IN ('queued', 'in_progress', 'completed', 'failed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- Per-broker status within a removal request
CREATE TABLE IF NOT EXISTS request_brokers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  removal_request_id UUID NOT NULL REFERENCES removal_requests(id) ON DELETE CASCADE,
  broker_id UUID NOT NULL REFERENCES brokers(id),
  status VARCHAR(20) NOT NULL DEFAULT 'queued'
    CHECK (status IN ('queued', 'submitted', 'confirmed', 'failed', 'skipped')),
  evidence_key TEXT,
  retries INT NOT NULL DEFAULT 0,
  next_retry_at TIMESTAMPTZ,
  submitted_at TIMESTAMPTZ,
  confirmed_at TIMESTAMPTZ,
  error_message TEXT,
  UNIQUE(removal_request_id, broker_id)
);

-- Consent logs (versioned, immutable)
CREATE TABLE IF NOT EXISTS consent_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL
    CHECK (type IN ('privacy_policy', 'terms_of_service', 'ccpa_consent', 'tcpa_consent', 'dnc_registry')),
  version VARCHAR(20) NOT NULL,
  ip_address INET NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Audit log (append-only)
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(100) NOT NULL,
  broker_id UUID REFERENCES brokers(id) ON DELETE SET NULL,
  request_id UUID REFERENCES removal_requests(id) ON DELETE SET NULL,
  ip_address INET,
  details JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_removal_requests_user ON removal_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_request_brokers_request ON request_brokers(removal_request_id);
CREATE INDEX IF NOT EXISTS idx_request_brokers_status ON request_brokers(status);
CREATE INDEX IF NOT EXISTS idx_consent_logs_user ON consent_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at);

-- updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER removal_requests_updated_at
  BEFORE UPDATE ON removal_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
