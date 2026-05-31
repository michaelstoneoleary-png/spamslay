import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import {
  createUser,
  findUserByEmail,
  verifyPassword,
} from '../services/user.service';
import {
  recordConsent,
  auditLog,
  POLICY_VERSIONS,
} from '../services/compliance.service';

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  first_name: z.string().min(1).max(100),
  last_name: z.string().min(1).max(100),
  address_line1: z.string().min(1).max(255),
  address_line2: z.string().max(255).optional(),
  city: z.string().min(1).max(100),
  state: z.string().min(2).max(50),
  zip: z.string().min(5).max(20),
  phone: z.string().max(30).optional(),
  consent_privacy: z.literal(true, {
    errorMap: () => ({ message: 'Privacy policy consent required' }),
  }),
  consent_terms: z.literal(true, {
    errorMap: () => ({ message: 'Terms of service consent required' }),
  }),
  consent_ccpa: z.boolean().optional(),
  consent_dnc: z.boolean().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export const authRoutes: FastifyPluginAsync = async (app) => {
  app.post('/signup', async (request, reply) => {
    const parsed = signupSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.flatten() });
    }

    const {
      consent_privacy: _cp,
      consent_terms: _ct,
      consent_ccpa,
      consent_dnc,
      ...userData
    } = parsed.data;

    const existing = await findUserByEmail(userData.email);
    if (existing) {
      return reply.code(409).send({ error: 'Email already registered' });
    }

    const user = await createUser(userData);

    const consentTypes: Parameters<typeof recordConsent>[1] = [
      'privacy_policy',
      'terms_of_service',
    ];
    if (consent_ccpa) consentTypes.push('ccpa_consent');
    if (consent_dnc) consentTypes.push('dnc_registry');

    const ip = request.ip;
    await recordConsent(user.id, consentTypes, ip);
    await auditLog('user_signup', { userId: user.id, ipAddress: ip });

    request.session.user = {
      userId: user.id,
      email: user.email,
      role: 'user',
    };

    return reply.code(201).send({
      id: user.id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      subscription_status: user.subscription_status,
    });
  });

  app.post('/login', async (request, reply) => {
    const parsed = loginSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.flatten() });
    }

    const user = await findUserByEmail(parsed.data.email);
    if (!user || !(await verifyPassword(parsed.data.password, user.password_hash))) {
      return reply.code(401).send({ error: 'Invalid credentials' });
    }

    await auditLog('user_login', { userId: user.id, ipAddress: request.ip });

    request.session.user = {
      userId: user.id,
      email: user.email,
      role: (user as User & { role: 'user' | 'admin' }).role ?? 'user',
    };

    return {
      id: user.id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      subscription_status: user.subscription_status,
    };
  });

  app.post('/logout', async (request, reply) => {
    if (request.session.user) {
      await auditLog('user_logout', {
        userId: request.session.user.userId,
        ipAddress: request.ip,
      });
    }
    await request.session.destroy();
    return reply.code(204).send();
  });

  app.get('/me', async (request, reply) => {
    if (!request.session.user) {
      return reply.code(401).send({ error: 'Unauthorized' });
    }
    const { findUserById } = await import('../services/user.service');
    const user = await findUserById(request.session.user.userId);
    if (!user) return reply.code(404).send({ error: 'User not found' });

    return {
      id: user.id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      subscription_status: user.subscription_status,
    };
  });

  app.get('/policy-versions', async () => POLICY_VERSIONS);
};

// Local type import to avoid circular dep
import type { User } from '../types';
