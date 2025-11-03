import 'dotenv/config';

import fastify from 'fastify';
import autoload from '@fastify/autoload';
import swagger from '@fastify/swagger';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  ZodTypeProvider,
} from 'fastify-type-provider-zod';

declare module 'fastify' {
  interface FastifyReply {
    locals?: {
      payload?: unknown;
    };
  }
}

import registerAdmin from './admin';
import path from 'path';
import { writeFileSync } from 'fs';
import paginationPlugin from '@/plugins/pagination/pagination';
import { ZodError } from 'zod';
import { registerCrons } from './cron';
import queuePlugin from './plugins/queue/queue';
import rateLimit from '@fastify/rate-limit';
import { RateLimitException } from './utils/errors';

import './sentry';
import * as Sentry from '@sentry/node';
import autoLoadExtensionsApi from './extensions/routes';

const server = fastify({ trustProxy: true }).withTypeProvider<ZodTypeProvider>();

const registerPlugins = async () => {
  await server.register(cors, {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  });

  server.register(paginationPlugin);
  server.register(queuePlugin);

  server.setValidatorCompiler(validatorCompiler);
  server.setSerializerCompiler(serializerCompiler);

  server.register(rateLimit, {
    global: false,
    errorResponseBuilder: (_, ctx) => new RateLimitException(`- limit: ${ctx.max}, ttl: ${ctx.ttl}`),
  });

  server.setErrorHandler(async (error, request, reply) => {
    Sentry.withScope((scope) => {
      scope.setExtra('request_url', request.url);
      scope.setExtra('request_method', request.method);

      if ('user' in request && request.user && typeof request.user === 'object') {
        const user = request.user as { id?: number; email?: string };
        if (user.id) {
          scope.setExtra('user_id', user.id);
        }
        if (user.email) {
          scope.setUser({
            id: user.id?.toString(),
            email: user.email,
          });
        }
      }

      Sentry.captureException(error);
    });

    if (error instanceof ZodError) {
      reply.status(400).send({
        statusCode: 400,
        error: 'BAD_REQUEST',
        issues: error.issues,
      });
      return;
    }

    reply.send(error);
  });

  Sentry.setupFastifyErrorHandler(server);

  server.register(jwt, {
    secret: process.env.JWT_SECRET ?? '',
  });

  await server.register(swagger, {
    openapi: {
      info: {
        title: 'LatteChat - API Docs',
        description: 'Back-end services',
        version: '1.0',
      },
      servers: [
        {
          url: 'https://api.lattechat.com',
          description: 'Production server',
        },
      ],
      tags: [
        { name: 'Authentication', description: 'Authentication related end-points' },
        { name: 'Companies', description: 'Companies related end-points' }
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
          apiTokenAuth: {
            type: 'apiKey',
            in: 'header',
            name: 'X-API-Token',
          },
        },
      },
    },
    transform: jsonSchemaTransform,
  });

  server.register(autoload, {
    dir: path.join(__dirname, 'routes'),
    routeParams: true,
  });

  autoLoadExtensionsApi(server);

  await server.ready();
  writeFileSync('api.json', JSON.stringify(server.swagger()));
};

const startApi = async () => {
  console.log('Creating Admin Panel');
  //await registerAdmin(server);

  console.log('Plugins...');
  await registerPlugins();

  console.log('Wait plugins...');
  await server.ready();

  console.log('Starting api on port', process.env.PORT);
  server.listen({ port: parseInt(process.env.PORT || '3000'), host: '0.0.0.0' }, function (err, address) {
    if (err) {
      server.log.error(err);
      process.exit(1);
    }

    console.log(`Server is now listening on ${address}`);
  });

  //last - EVER
  //await registerCrons();
};

startApi();
