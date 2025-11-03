import { FastifyRouter } from '@/@types/fastify';

import withAuth from '@/hoc/withAuth';
import prisma from '@/databases/prisma';

import { listSchema } from './tokens.list.scheme';
import { prismaPagination } from '@/utils/prismaPagination';
import { createSchema } from './tokens.create.scheme';

const routes: FastifyRouter = (fastify, _, done) => {
  fastify.get('/', { schema: listSchema }, async (request, reply) => {
    const where = {
      createdByUserId: request.user.id,
      active: request.query.active,
    };

    const apiTokensCount = await prisma.apiToken.count({ where });
    const apiTokens = await prisma.apiToken.findMany({
      ...prismaPagination(request.pagination),
      where,
      orderBy: {
        id: 'desc',
      },
    });

    return reply.sendWithPagination(apiTokens, apiTokensCount);
  });

  fastify.post('/', { schema: createSchema }, async (request) => {
    const payload = request.body;

    const apiToken = await prisma.apiToken.create({
      data: {
        name: payload.name,
        isSandbox: payload.isSandbox,
        createdByUser: {
          connect: {
            id: request.user.id,
          },
        },
      },
    });

    return apiToken;
  });

  done();
};

export default withAuth(routes);
