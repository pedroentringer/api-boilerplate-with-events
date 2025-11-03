import { FastifyRouter } from '@/@types/fastify';

import withAuth from '@/hoc/withAuth';
import prisma from '@/databases/prisma';

import { updateSchema } from './bankAccounts.update.scheme';
import { CountryNotFound, UserBankAccountNotFound } from '@/utils/errors';
import { removeSchema } from './bankAccounts.remove';
import { viewSchema } from './bankAccounts.view.scheme';

const routes: FastifyRouter = (fastify, _, done) => {
  fastify.get('/', { schema: viewSchema }, async (request) => {
    const account = await prisma.userBankAccount.findUnique({
      where: {
        id: request.params.accountId,
        userId: request.user.id,
      },
      include: {
        country: true,
      },
    });

    if (!account) {
      throw new UserBankAccountNotFound();
    }

    return account;
  });

  fastify.put('/', { schema: updateSchema }, async (request) => {
    const account = await prisma.userBankAccount.findUnique({
      where: {
        id: request.params.accountId,
        userId: request.user.id,
      },
    });

    if (!account) {
      throw new UserBankAccountNotFound();
    }

    const country = await prisma.country.findFirst({ where: { code: request.body.countryCode } });

    if (!country) {
      throw new CountryNotFound();
    }

    const updated = await prisma.userBankAccount.update({
      include: {
        country: true,
      },
      where: {
        id: account.id,
      },
      data: {
        countryId: country.id,

        bankName: request.body.bankName,
        holderName: request.body.holderName,

        ag: request.body.ag,
        account: request.body.account,
        accountDigit: request.body.accountDigit,

        wireTransferRoutingNumber: request.body.wireTransferRoutingNumber,
        electronicRoutingNumber: request.body.electronicRoutingNumber,
        zelle: request.body.zelle,
      },
    });

    return updated;
  });

  fastify.delete('/', { schema: removeSchema }, async (request) => {
    const account = await prisma.userBankAccount.findUnique({
      where: {
        id: request.params.accountId,
        userId: request.user.id,
      },
    });

    if (!account) {
      throw new UserBankAccountNotFound();
    }

    await prisma.userBankAccount.delete({
      where: {
        id: account.id,
      },
    });

    return { ok: true };
  });

  done();
};

export default withAuth(routes);
