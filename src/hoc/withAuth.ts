import { FastifyRouter } from '@/@types/fastify';
import prisma from '@/databases/prisma';
import {
  PermissionDenied,
  PermissionDeniedZodSchema,
  UserAccountIsDeactivated,
  UserNotFound,
} from '@/utils/errors';
import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { AnyZodObject, AnyZodTuple, z, ZodArray } from 'zod';

export const schemaWithAuth = {
  security: [{ bearerAuth: [] }],
};

export const createAdminSchemaResponse = (response: {
  [key: string]: AnyZodObject | AnyZodTuple | ZodArray<AnyZodObject>;
}) => {
  if (response['401']) {
    return {
      ...response,
      401: z.union([response['401'], PermissionDeniedZodSchema]),
    };
  }

  return {
    ...response,
    401: PermissionDeniedZodSchema,
  };
};

type AuthOptions = {
  adminRoute?: boolean;
};
export type FastifyRequestWithPossibleToken = FastifyRequest<{
  Querystring: { authorization?: string };
  Headers: { Authorization?: string };
}>;

const fixJWTToken = (request: FastifyRequestWithPossibleToken): FastifyRequestWithPossibleToken => {
  if (request.headers.authorization) {
    return request;
  }

  if (request.query.authorization) {
    request.headers.authorization = `Bearer ${request.query.authorization}`;
  }

  return request;
};

export async function validAuth(
  request: FastifyRequestWithPossibleToken,
  reply: FastifyReply,
  options?: AuthOptions,
) {
  try {
    request = fixJWTToken(request);
    await request.jwtVerify();

    if (options?.adminRoute) {
      if (!['BEST4SEND_ADMIN', 'BEST4SEND_SALES', 'SYSTEM_ADMIN'].includes(request.user.role)) {
        throw new PermissionDenied();
      }
    }

    const user = await prisma.user.findUnique({ where: { id: request.user.id } });

    if (!user) {
      throw new UserNotFound();
    }

    if (!user.activated) {
      throw new UserAccountIsDeactivated();
    }
  } catch (err) {
    return reply.send(err);
  }
}

export default function withAuth(handler: FastifyRouter, options?: AuthOptions) {
  return async (fastify: FastifyInstance, _: unknown, done: () => void) => {
    fastify.addHook('preHandler', async (request: FastifyRequestWithPossibleToken, reply: FastifyReply) => {
      await validAuth(request, reply, options);
    });

    handler(fastify, _, done);
  };
}
