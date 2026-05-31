import { query, queryOne } from '../db';
import type { RemovalRequest, RequestBroker } from '../types';
import { submissionQueue } from '../workers/queue';
import { listBrokers } from './broker.service';

export async function createRemovalRequest(userId: string): Promise<RemovalRequest> {
  const existing = await queryOne<RemovalRequest>(
    `SELECT * FROM removal_requests
     WHERE user_id = $1 AND status NOT IN ('completed','cancelled','failed')`,
    [userId]
  );
  if (existing) return existing;

  const requests = await query<RemovalRequest>(
    `INSERT INTO removal_requests (user_id) VALUES ($1) RETURNING *`,
    [userId]
  );
  const request = requests[0];

  const brokers = await listBrokers(true);
  for (const broker of brokers) {
    await query(
      `INSERT INTO request_brokers (removal_request_id, broker_id) VALUES ($1, $2)
       ON CONFLICT DO NOTHING`,
      [request.id, broker.id]
    );

    await submissionQueue.add(
      { userId, removalRequestId: request.id, brokerId: broker.id },
      {
        attempts: 4,
        backoff: { type: 'exponential', delay: 3600000 },
        removeOnComplete: false,
        removeOnFail: false,
      }
    );
  }

  await query(
    `UPDATE removal_requests SET status = 'in_progress' WHERE id = $1`,
    [request.id]
  );

  return request;
}

export async function getRequestWithBrokers(
  requestId: string,
  userId: string
): Promise<{ request: RemovalRequest; brokers: RequestBroker[] } | null> {
  const request = await queryOne<RemovalRequest>(
    'SELECT * FROM removal_requests WHERE id = $1 AND user_id = $2',
    [requestId, userId]
  );
  if (!request) return null;

  const brokers = await query<RequestBroker>(
    `SELECT rb.*, b.name as broker_name, b.category
     FROM request_brokers rb
     JOIN brokers b ON b.id = rb.broker_id
     WHERE rb.removal_request_id = $1
     ORDER BY b.name`,
    [requestId]
  );

  return { request, brokers };
}

export async function getUserRequests(userId: string): Promise<RemovalRequest[]> {
  return query<RemovalRequest>(
    `SELECT * FROM removal_requests WHERE user_id = $1 ORDER BY created_at DESC`,
    [userId]
  );
}

export async function cancelRequest(requestId: string, userId: string): Promise<boolean> {
  const result = await query(
    `UPDATE removal_requests SET status = 'cancelled'
     WHERE id = $1 AND user_id = $2 AND status NOT IN ('completed','cancelled')
     RETURNING id`,
    [requestId, userId]
  );
  return result.length > 0;
}
