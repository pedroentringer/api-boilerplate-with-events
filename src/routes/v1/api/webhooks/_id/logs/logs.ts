import { FastifyRouter } from '@/@types/fastify';

import withAuth from '@/hoc/withAuth';
import prisma from '@/databases/prisma';

import { listSchema } from './logs.list.scheme';
import { WebhookNotFound } from '@/utils/errors';
import { prismaPagination } from '@/utils/prismaPagination';

const routes: FastifyRouter = (fastify, _, done) => {
  fastify.get('/', { schema: listSchema }, async (request, reply) => {
    const where = {
      createdByUserId: request.user.id,
      id: request.params.id,
    };

    const webhook = await prisma.webhooks.findFirst({
      where,
      include: {
        webhookEvents: {
          include: {
            event: true,
          },
        },
      },
    });

    if (!webhook) {
      throw new WebhookNotFound();
    }

    const logsCount = await prisma.webhooksLogs.count({ where });
    const logs = await prisma.webhooksLogs.findMany({
      ...prismaPagination(request.pagination),
      where,
      orderBy: {
        id: 'desc',
      },
    });

    return reply.sendWithPagination(logs, logsCount);
  });

  done();
};

export default withAuth(routes);
