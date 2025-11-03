import { FastifyRouter } from '@/@types/fastify';

import withAuth from '@/hoc/withAuth';

import { listSchema, viewGroupedSchema } from './affiliations.list.scheme';
import { getAffiliationValuesList, getAffiliationValuesSum } from '@/utils/affiliation';

const routes: FastifyRouter = (fastify, _, done) => {
  fastify.get('/', { schema: listSchema }, async (request, reply) => {
    const { count, transactions } = await getAffiliationValuesList(
      { ...request.query, userId: request.user.id.toString() },
      request.pagination,
    );

    return reply.sendWithPagination(transactions, count);
  });

  fastify.get('/grouped', { schema: viewGroupedSchema }, async (request) => {
    return await getAffiliationValuesSum({ ...request.query, userId: request.user.id.toString() });
  });

  done();
};

export default withAuth(routes);
