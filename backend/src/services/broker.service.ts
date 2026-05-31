import { query, queryOne } from '../db';
import type { Broker } from '../types';

export async function listBrokers(activeOnly = true): Promise<Broker[]> {
  const sql = activeOnly
    ? 'SELECT * FROM brokers WHERE is_active = TRUE ORDER BY name'
    : 'SELECT * FROM brokers ORDER BY name';
  return query<Broker>(sql);
}

export async function getBrokerById(id: string): Promise<Broker | null> {
  return queryOne<Broker>('SELECT * FROM brokers WHERE id = $1', [id]);
}

export async function getNonFcraBrokers(): Promise<Broker[]> {
  return query<Broker>(
    'SELECT * FROM brokers WHERE is_active = TRUE AND is_fcra_covered = FALSE ORDER BY name'
  );
}
