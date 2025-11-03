import { FastifyRouter } from '@/@types/fastify';

import withAuth from '@/hoc/withAuth';
import prisma from '@/databases/prisma';

import { listSchema } from './companies.list.scheme';

const routes: FastifyRouter = (fastify, _, done) => {
  fastify.get('/', { schema: listSchema }, async (request) => {
    const companies = await prisma.company.findMany({
      where: {
        usersPivot: {
          some: {
            userId: request.user.id,
          },
        },
      },
      include: {
        logo: true,
        businessSector: true,
      },
    });

    return companies;
  });

  done();
};

export default withAuth(routes);
