import { query } from '../db';
import type { ConsentLog } from '../types';

export const POLICY_VERSIONS = {
  privacy_policy: '1.0',
  terms_of_service: '1.0',
  ccpa_consent: '1.0',
  tcpa_consent: '1.0',
  dnc_registry: '1.0',
} as const;

type ConsentType = ConsentLog['type'];

export async function recordConsent(
  userId: string,
  types: ConsentType[],
  ipAddress: string
): Promise<void> {
  for (const type of types) {
    await query(
      `INSERT INTO consent_logs (user_id, type, version, ip_address)
       VALUES ($1, $2, $3, $4::inet)`,
      [userId, type, POLICY_VERSIONS[type], ipAddress]
    );
  }
}

export async function getUserConsents(userId: string): Promise<ConsentLog[]> {
  return query<ConsentLog>(
    `SELECT * FROM consent_logs WHERE user_id = $1 ORDER BY created_at DESC`,
    [userId]
  );
}

export async function hasConsented(
  userId: string,
  type: ConsentType
): Promise<boolean> {
  const rows = await query(
    `SELECT id FROM consent_logs WHERE user_id = $1 AND type = $2 LIMIT 1`,
    [userId, type]
  );
  return rows.length > 0;
}

export async function auditLog(
  action: string,
  opts: {
    userId?: string;
    brokerId?: string;
    requestId?: string;
    ipAddress?: string;
    details?: Record<string, unknown>;
  } = {}
): Promise<void> {
  await query(
    `INSERT INTO audit_logs (user_id, action, broker_id, request_id, ip_address, details)
     VALUES ($1, $2, $3, $4, $5::inet, $6)`,
    [
      opts.userId ?? null,
      action,
      opts.brokerId ?? null,
      opts.requestId ?? null,
      opts.ipAddress ?? null,
      opts.details ? JSON.stringify(opts.details) : null,
    ]
  );
}
