import { FastifyRouter } from '@/@types/fastify';

import withAuth from '@/hoc/withAuth';
import prisma from '@/databases/prisma';

import { TokenNotFound } from '@/utils/errors';
import { removeSchema } from './tokens.remove.scheme';
import { updateSchema } from './tokens.update.scheme';

const routes: FastifyRouter = (fastify, _, done) => {
  fastify.delete('/', { schema: removeSchema }, async (request) => {
    const where = {
      createdByUserId: request.user.id,
      id: request.params.id,
    };

    const token = await prisma.apiToken.findFirst({
      where,
    });

    if (!token) {
      throw new TokenNotFound();
    }

    await prisma.apiToken.delete({
      where: { id: token.id },
    });

    return { removed: true };
  });

  fastify.put('/', { schema: updateSchema }, async (request) => {
    const where = {
      createdByUserId: request.user.id,
      id: request.params.id,
    };

    const token = await prisma.apiToken.findFirst({
      where,
    });

    if (!token) {
      throw new TokenNotFound();
    }

    const updatedToken = await prisma.apiToken.update({
      where: { id: token.id },
      data: {
        active: request.body.active,
        name: request.body.name,
      },
    });

    return updatedToken;
  });

  done();
};

export default withAuth(routes);
