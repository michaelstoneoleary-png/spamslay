export interface User {
  id: string;
  email: string;
  password_hash: string;
  first_name: string;
  last_name: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  state: string;
  zip: string;
  phone?: string;
  subscription_status: 'free' | 'active' | 'cancelled' | 'paused';
  stripe_customer_id?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Broker {
  id: string;
  name: string;
  category: 'people_search' | 'credit_agg' | 'marketing' | 'data_agg';
  submit_method: 'http_form' | 'api' | 'postal' | 'email';
  opt_out_url?: string;
  is_fcra_covered: boolean;
  is_glba_covered: boolean;
  requires_id_verification: boolean;
  avg_completion_days: number;
  is_active: boolean;
  notes?: string;
}

export interface RemovalRequest {
  id: string;
  user_id: string;
  status: 'queued' | 'in_progress' | 'completed' | 'failed' | 'cancelled';
  created_at: Date;
  updated_at: Date;
  completed_at?: Date;
}

export interface RequestBroker {
  id: string;
  removal_request_id: string;
  broker_id: string;
  status: 'queued' | 'submitted' | 'confirmed' | 'failed' | 'skipped';
  evidence_key?: string;
  retries: number;
  next_retry_at?: Date;
  submitted_at?: Date;
  confirmed_at?: Date;
  error_message?: string;
}

export interface ConsentLog {
  id: string;
  user_id: string;
  type: 'privacy_policy' | 'terms_of_service' | 'ccpa_consent' | 'tcpa_consent' | 'dnc_registry';
  version: string;
  ip_address: string;
  created_at: Date;
}

export interface AuditLog {
  id: string;
  user_id?: string;
  action: string;
  broker_id?: string;
  request_id?: string;
  ip_address?: string;
  details?: Record<string, unknown>;
  created_at: Date;
}

export interface SessionData {
  userId: string;
  email: string;
  role: 'user' | 'admin';
}

declare module 'fastify' {
  interface Session {
    user?: SessionData;
  }
}
