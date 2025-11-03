import { FastifyRouter } from '@/@types/fastify';

import withAuth from '@/hoc/withAuth';
import prisma from '@/databases/prisma';

import { viewSchema } from './addresses.list.scheme';
import { prismaPagination } from '@/utils/prismaPagination';

const routes: FastifyRouter = (fastify, _, done) => {
  fastify.get('/', { schema: viewSchema }, async (request, reply) => {
    const where = {
      userId: request.user.id,
      origin: request.query.origin,
    };

    const count = await prisma.userAddress.count({ where });
    const entities = await prisma.userAddress.findMany({
      ...prismaPagination(request.pagination),
      where,
      orderBy: {
        id: 'desc',
      },
      include: {
        address: {
          include: {
            country: {
              include: {
                defaultCurrency: true,
              },
            },
          },
        },
      },
    });

    return reply.sendWithPagination(entities, count);
  });

  done();
};

export default withAuth(routes);
