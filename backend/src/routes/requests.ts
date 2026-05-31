import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../middleware/auth';
import {
  createRemovalRequest,
  getRequestWithBrokers,
  getUserRequests,
  cancelRequest,
} from '../services/request.service';

export const requestRoutes: FastifyPluginAsync = async (app) => {
  app.post('/', { preHandler: requireAuth }, async (request, reply) => {
    const userId = request.session.user!.userId;
    const removalRequest = await createRemovalRequest(userId);
    return reply.code(201).send(removalRequest);
  });

  app.get('/', { preHandler: requireAuth }, async (request) => {
    const userId = request.session.user!.userId;
    return getUserRequests(userId);
  });

  app.get('/:id', { preHandler: requireAuth }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const userId = request.session.user!.userId;
    const result = await getRequestWithBrokers(id, userId);
    if (!result) return reply.code(404).send({ error: 'Not found' });
    return result;
  });

  app.post('/:id/cancel', { preHandler: requireAuth }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const userId = request.session.user!.userId;
    const cancelled = await cancelRequest(id, userId);
    if (!cancelled) return reply.code(404).send({ error: 'Not found or already completed' });
    return { cancelled: true };
  });
};
