import { FastifyRouter } from '@/@types/fastify';

import withAuth from '@/hoc/withAuth';
import prisma from '@/databases/prisma';

import { listSchema } from './webhooks.list.scheme';
import { prismaPagination } from '@/utils/prismaPagination';
import { createSchema } from './webhooks.create.scheme';

const routes: FastifyRouter = (fastify, _, done) => {
  fastify.get('/', { schema: listSchema }, async (request, reply) => {
    const where = {
      createdByUserId: request.user.id,
      active: request.query.active,
    };

    const webhooksCount = await prisma.webhooks.count({ where });
    const webhooks = await prisma.webhooks.findMany({
      ...prismaPagination(request.pagination),
      where,
      include: {
        webhookEvents: {
          include: {
            event: true,
          },
        },
      },
      orderBy: {
        id: 'desc',
      },
    });

    return reply.sendWithPagination(webhooks, webhooksCount);
  });

  fastify.post('/', { schema: createSchema }, async (request) => {
    const payload = request.body;

    const apiToken = await prisma.webhooks.create({
      data: {
        name: payload.name,
        url: payload.url,
        headers: payload.headers,
        createdByUser: {
          connect: {
            id: request.user.id,
          },
        },
        webhookEvents: {
          createMany: {
            data: payload.events.map((event) => ({
              eventName: event,
            })),
          },
        },
      },
      include: {
        webhookEvents: {
          include: {
            event: true,
          },
        },
      },
    });

    return apiToken;
  });

  done();
};

export default withAuth(routes);
