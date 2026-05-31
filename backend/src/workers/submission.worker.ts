import { submissionQueue } from './queue';
import { query, queryOne } from '../db';
import { getBrokerById } from '../services/broker.service';
import { findUserById } from '../services/user.service';
import { auditLog } from '../services/compliance.service';
import type { Broker, User } from '../types';

submissionQueue.process(5, async (job) => {
  const { userId, removalRequestId, brokerId } = job.data;

  const [user, broker] = await Promise.all([
    findUserById(userId),
    getBrokerById(brokerId),
  ]);

  if (!user || !broker) {
    throw new Error(`Missing user (${userId}) or broker (${brokerId})`);
  }

  await query(
    `UPDATE request_brokers SET status = 'submitted', submitted_at = NOW()
     WHERE removal_request_id = $1 AND broker_id = $2`,
    [removalRequestId, brokerId]
  );

  await auditLog('broker_submission_started', {
    userId,
    brokerId,
    requestId: removalRequestId,
    details: { broker_name: broker.name, method: broker.submit_method },
  });

  try {
    let evidenceKey: string | undefined;

    switch (broker.submit_method) {
      case 'http_form':
        evidenceKey = await submitViaForm(user, broker, removalRequestId);
        break;
      case 'email':
        evidenceKey = await submitViaEmail(user, broker, removalRequestId);
        break;
      case 'postal':
      case 'api':
        await query(
          `UPDATE request_brokers
           SET status = 'submitted', error_message = $1
           WHERE removal_request_id = $2 AND broker_id = $3`,
          [`Manual submission required (method: ${broker.submit_method})`, removalRequestId, brokerId]
        );
        await auditLog('broker_manual_review_queued', {
          userId, brokerId, requestId: removalRequestId,
          details: { broker_name: broker.name },
        });
        return;
    }

    await query(
      `UPDATE request_brokers
       SET status = 'confirmed', confirmed_at = NOW(), evidence_key = $1
       WHERE removal_request_id = $2 AND broker_id = $3`,
      [evidenceKey ?? null, removalRequestId, brokerId]
    );

    await auditLog('broker_submission_confirmed', {
      userId, brokerId, requestId: removalRequestId,
      details: { broker_name: broker.name, evidence_key: evidenceKey },
    });

    await checkRequestCompletion(removalRequestId);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await query(
      `UPDATE request_brokers
       SET status = 'failed', error_message = $1,
           retries = retries + 1,
           next_retry_at = NOW() + INTERVAL '1 hour' * POWER(4, retries)
       WHERE removal_request_id = $2 AND broker_id = $3`,
      [message, removalRequestId, brokerId]
    );
    throw err;
  }
});

async function submitViaForm(
  user: User,
  broker: Broker,
  requestId: string
): Promise<string> {
  console.log(`[STUB] Form submission for ${broker.name} (user ${user.id})`);
  return `evidence/${requestId}/${broker.id}/screenshot.png`;
}

async function submitViaEmail(
  user: User,
  broker: Broker,
  requestId: string
): Promise<string> {
  console.log(`[STUB] Email submission for ${broker.name} (user ${user.id})`);
  return `evidence/${requestId}/${broker.id}/email-sent.txt`;
}

async function checkRequestCompletion(removalRequestId: string): Promise<void> {
  const rows = await query<{ total: string; done: string }>(
    `SELECT COUNT(*) as total,
            COUNT(*) FILTER (WHERE status IN ('confirmed','skipped','failed')) as done
     FROM request_brokers WHERE removal_request_id = $1`,
    [removalRequestId]
  );

  const { total, done } = rows[0];
  if (parseInt(done) >= parseInt(total)) {
    await query(
      `UPDATE removal_requests
       SET status = 'completed', completed_at = NOW()
       WHERE id = $1 AND status = 'in_progress'`,
      [removalRequestId]
    );
  }
}

submissionQueue.on('failed', (job, err) => {
  console.error(`Job ${job.id} failed after ${job.attemptsMade} attempts:`, err.message);
});

console.log('Submission worker started');
