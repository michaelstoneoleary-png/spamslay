import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../middleware/auth';
import { listBrokers, getBrokerById } from '../services/broker.service';

export const brokerRoutes: FastifyPluginAsync = async (app) => {
  app.get('/', { preHandler: requireAuth }, async () => {
    return listBrokers(true);
  });

  app.get('/:id', { preHandler: requireAuth }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const broker = await getBrokerById(id);
    if (!broker) return reply.code(404).send({ error: 'Not found' });
    return broker;
  });
};
