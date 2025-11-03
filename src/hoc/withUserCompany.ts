import { FastifyRouter } from '@/@types/fastify';
import prisma from '@/databases/prisma';

import {
  UserAccountIsDeactivated,
  UserNotFound,
  UserNotInCompany,
  UserNotInCompanyZodSchema,
  PermissionDenied,
} from '@/utils/errors';
import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

export const responseSchemaWithUserCompany = {
  401: UserNotInCompanyZodSchema,
};

type AuthOptions = {
  managerRoute?: boolean;
};

export default function withUserCompany(handler: FastifyRouter, options?: AuthOptions) {
  return async (fastify: FastifyInstance, _: unknown, done: () => void) => {
    fastify.addHook(
      'preHandler',
      async (request: FastifyRequest<{ Params: { companyId: string } }>, reply: FastifyReply) => {
        try {
          const user = await prisma.user.findFirst({ where: { id: request.user.id } });

          if (!user) {
            throw new UserNotFound();
          }

          if (!user.activated) {
            throw new UserAccountIsDeactivated();
          }

          const company = await prisma.company.findFirst({
            include: {
              usersPivot: true,
            },
            where: {
              id: parseInt(request.params.companyId),
              usersPivot: {
                some: {
                  userId: request.user.id,
                },
              },
            },
          });

          if (!company) {
            throw new UserNotInCompany();
          }

          if (options?.managerRoute && request.user.company?.role !== 'MANAGER') {
            throw new PermissionDenied();
          }
        } catch (err) {
          return reply.send(err);
        }
      },
    );

    handler(fastify, _, done);
  };
}
