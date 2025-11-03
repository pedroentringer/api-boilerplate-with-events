import { FastifyRouter } from '@/@types/fastify';

import withAuth from '@/hoc/withAuth';
import prisma from '@/databases/prisma';

import withUserCompany from '@/hoc/withUserCompany';
import { deleteSchema } from './users.delete.scheme';
import { UserNotFound, UserNotIsEmployee } from '@/utils/errors';

const routes: FastifyRouter = (fastify, _, done) => {
  fastify.delete('/', { schema: deleteSchema }, async (request) => {
    const { companyId, userId } = request.params;
    const userByCompany = await prisma.companyUsers.findFirst({
      include: {
        user: true,
      },
      where: {
        companyId: companyId,
        user: {
          externalReference: userId,
        },
      },
    });

    if (!userByCompany) {
      throw new UserNotFound();
    }

    if (userByCompany.role === 'MANAGER') {
      throw new UserNotIsEmployee();
    }

    await prisma.companyUsers.delete({
      where: {
        id: userByCompany.id,
      },
    });

    return { ok: true };
  });

  done();
};

export default withAuth(withUserCompany(routes, { managerRoute: true }));
