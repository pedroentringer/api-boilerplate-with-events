import { FastifyRouter } from '@/@types/fastify';

import withAuth from '@/hoc/withAuth';
import prisma from '@/databases/prisma';

import { listSchema } from './events.list.scheme';

const routes: FastifyRouter = (fastify, _, done) => {
  fastify.get('/', { schema: listSchema }, async (request) => {
    const where = {
      name: request.query.name,
    };
    const events = await prisma.events.findMany({
      where,
    });

    return events;
  });

  done();
};

export default withAuth(routes);
