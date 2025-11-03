import fp from 'fastify-plugin';
import { FastifyInstance } from 'fastify';
import { paginationRequestSchema } from './pagination.schema';

async function paginationPlugin(fastify: FastifyInstance) {
  fastify.addHook('preHandler', async (request, reply) => {
    const parsedQuery = paginationRequestSchema.safeParse(request.query);

    if (!parsedQuery.success) {
      return reply.status(400).send(parsedQuery.error);
    }

    request.pagination = parsedQuery.data;
  });

  fastify.decorateReply('sendWithPagination', function (data, allDataCount) {
    const totalPages = Math.max(1, Math.ceil(allDataCount / this.request.pagination.perPage));

    return {
      pagination: {
        ...this.request.pagination,
        totalPages,
      },
      data,
    };
  });
}

export default fp(paginationPlugin);
