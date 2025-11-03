import { FastifyRouter } from '@/@types/fastify';

import withAuth from '@/hoc/withAuth';
import prisma from '@/databases/prisma';

import withUserCompany from '@/hoc/withUserCompany';
import { listSchema, User } from './users.list.scheme';
import { prismaPagination } from '@/utils/prismaPagination';
import { Prisma } from '@prisma/client';

const routes: FastifyRouter = (fastify, _, done) => {
  fastify.get(
    '/',
    {
      schema: listSchema,
    },
    async (request, reply) => {
      const where: Prisma.CompanyUsersWhereInput = {
        companyId: request.params.companyId,
        user: {
          externalReference: request.query.externalReference,
          email: request.query.email,
          phone: request.query.phone,
        },
      };

      const usersByCompany = await prisma.companyUsers.findMany({
        ...prismaPagination(request.pagination),
        include: {
          user: true,
        },
        orderBy: {
          [request.query.sortBy]: request.query.sortRule,
        },
        where,
      });
      const count = await prisma.companyUsers.count({ where });

      const formatted = usersByCompany.map<User>(({ user, role }) => ({
        ...user,
        fullName: `${user.firstName} ${user.lastName}`,
        role,
      }));

      return reply.sendWithPagination(formatted, count);
    },
  );

  done();
};

export default withAuth(withUserCompany(routes));
