import 'dotenv/config';
import Fastify from 'fastify';
import fastifyCookie from '@fastify/cookie';
import fastifySession from '@fastify/session';
import fastifyHelmet from '@fastify/helmet';
import fastifyCors from '@fastify/cors';
import fastifyRateLimit from '@fastify/rate-limit';
import { authRoutes } from './routes/auth';
import { brokerRoutes } from './routes/brokers';
import { requestRoutes } from './routes/requests';

const app = Fastify({ logger: true, trustProxy: true });

async function start() {
  await app.register(fastifyHelmet, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", 'data:'],
      },
    },
  });

  await app.register(fastifyCors, {
    origin: process.env.FRONTEND_URL ?? 'http://localhost:5173',
    credentials: true,
  });

  await app.register(fastifyRateLimit, {
    max: 100,
    timeWindow: '1 minute',
  });

  await app.register(fastifyCookie);
  await app.register(fastifySession, {
    secret: process.env.SESSION_SECRET ?? 'change-me-in-production-to-32-char-secret',
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
    saveUninitialized: false,
  });

  await app.register(authRoutes, { prefix: '/api/v1/auth' });
  await app.register(brokerRoutes, { prefix: '/api/v1/brokers' });
  await app.register(requestRoutes, { prefix: '/api/v1/requests' });

  app.get('/health', async () => ({ status: 'ok' }));

  const port = parseInt(process.env.PORT ?? '3000');
  await app.listen({ port, host: '0.0.0.0' });
  console.log(`Server running on port ${port}`);
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
