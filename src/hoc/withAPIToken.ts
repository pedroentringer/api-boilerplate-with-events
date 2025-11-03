import { FastifyRouter } from '@/@types/fastify';
import sandboxController from '@/controllers/sandbox/sandbox.controller';
import prisma from '@/databases/prisma';
import {
  ApiTokenIsDeactivated,
  ApiTokenIsDeactivatedZodSchema,
  ApiTokenIsInvalid,
  ApiTokenIsInvalidZodSchema,
  ApiTokenIsMissing,
  ApiTokenIsMissingZodSchema,
  UserAccountIsDeactivated,
} from '@/utils/errors';
import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

export const schemaWithAPIToken = {
  security: [{ apiTokenAuth: [] }],
};

export const responseSchemaWithAPIToken = {
  401: ApiTokenIsMissingZodSchema,
  402: ApiTokenIsInvalidZodSchema,
  403: ApiTokenIsDeactivatedZodSchema,
};

const getTokenFromHeaders = (headers: Record<string, unknown>) => {
  return headers['x-api-token'] ?? headers['X-API-Token'];
};

export default function withAPIToken(handler: FastifyRouter) {
  return async (fastify: FastifyInstance, _: unknown, done: () => void) => {
    fastify.addHook('preHandler', async (request: FastifyRequest, reply: FastifyReply) => {
      const token = getTokenFromHeaders(request.headers);

      if (!token || typeof token !== 'string') {
        throw new ApiTokenIsMissing();
      }

      try {
        const apiToken = await prisma.apiToken.findUnique({
          where: {
            id: token,
          },
          include: {
            createdByUser: true,
          },
        });

        if (!apiToken) {
          throw new ApiTokenIsInvalid();
        }

        if (!apiToken.active) {
          throw new ApiTokenIsDeactivated();
        }

        if (!apiToken.createdByUser.activated) {
          throw new UserAccountIsDeactivated();
        }

        const userInfo = {
          id: apiToken.createdByUser.id,
          externalReference: apiToken.createdByUser.externalReference,
          firstName: apiToken.createdByUser.firstName,
          lastName: apiToken.createdByUser.lastName,
          email: apiToken.createdByUser.email,
          phone: apiToken.createdByUser.phone,
          role: apiToken.createdByUser.role,
          preferredLanguage: apiToken.createdByUser.preferredLanguage,
          isVerified: !!apiToken.createdByUser.verifiedAt,
        };

        request.user = userInfo;

        if (apiToken.isSandbox) {
          return await sandboxController.handle(request, reply);
        }
      } catch (err) {
        return reply.send(err);
      }
    });

    handler(fastify, _, done);
  };
}
