import { FastifyRouter } from '@/@types/fastify';

import withAuth from '@/hoc/withAuth';
import prisma from '@/databases/prisma';

import { listSchema } from './users.list.scheme';

const routes: FastifyRouter = (fastify, _, done) => {
  fastify.get('/', { schema: listSchema }, async (request) => {
    const users = await prisma.user.findMany({
      where: {
        id: request.user.id,
      },
    });
    return users;
  });

  done();
};

export default withAuth(routes);
