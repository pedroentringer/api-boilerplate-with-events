import { FastifyRouter } from '@/@types/fastify';

import withAuth from '@/hoc/withAuth';
import prisma from '@/databases/prisma';

import { viewSchema } from './bankAccounts.list.scheme';
import { prismaPagination } from '@/utils/prismaPagination';
import { createSchema } from './bankAccounts.create.scheme';
import { CountryNotFound } from '@/utils/errors';
import { Prisma } from '@prisma/client';

const routes: FastifyRouter = (fastify, _, done) => {
  fastify.get('/', { schema: viewSchema }, async (request, reply) => {
    const where: Prisma.UserBankAccountWhereInput = {
      userId: request.user.id,
      origin: request.query.origin,
      bankName: {
        contains: request.query.bankName,
        mode: 'insensitive',
      },
      country: {
        code: request.query.countryCode,
      },
    };

    const count = await prisma.userBankAccount.count({ where });
    const entities = await prisma.userBankAccount.findMany({
      ...prismaPagination(request.pagination),
      where,
      orderBy: {
        id: 'desc',
      },
      include: {
        country: true,
      },
    });

    return reply.sendWithPagination(entities, count);
  });

  fastify.post('/', { schema: createSchema }, async (request) => {
    const country = await prisma.country.findUnique({ where: { code: request.body.countryCode } });

    if (!country) {
      throw new CountryNotFound();
    }

    const account = await prisma.userBankAccount.create({
      include: {
        country: true,
      },
      data: {
        userId: request.user.id,

        bankName: request.body.bankName,
        holderName: request.body.holderName,
        countryId: country.id,

        ag: request.body.ag,
        account: request.body.account,
        accountDigit: request.body.accountDigit,
        pix: request.body.pix,

        electronicRoutingNumber: request.body.electronicRoutingNumber,
        wireTransferRoutingNumber: request.body.wireTransferRoutingNumber,
        zelle: request.body.zelle,
      },
    });

    return account;
  });

  done();
};

export default withAuth(routes);
