import { FastifyRouter } from '@/@types/fastify';

import withAuth from '@/hoc/withAuth';
import prisma from '@/databases/prisma';

import { listSchema } from './dashboards.list.scheme';
import { endOfToday, startOfMonth } from 'date-fns';

const routes: FastifyRouter = (fastify, _, done) => {
  fastify.get('/', { schema: listSchema }, async (request) => {
    const start = request.query.startDate || startOfMonth(new Date());
    const end = request.query.endDate || endOfToday();
    const walletCurrency = request.user.preferredWalletCurrency?.code ?? 'USD';
    const userId = request.user.id;

    const [
      walletValue,
      paidTransactionsCount,
      createdOrOpenedLinksCount,
      customersCount,
      transactionsByPaymentMethod,
      topCustomers,
    ] = await Promise.all([
      // wallet value
      await prisma.transaction.aggregate({
        _sum: {
          valueWallet: true,
        },
        where: {
          status: 'PAID',
          currencyWallet: {
            code: walletCurrency,
          },
          toUserId: userId,
          createdAt: {
            gte: start,
            lte: end,
          },
        },
      }),

      // paid transactions count
      await prisma.transaction.count({
        where: {
          toUserId: userId,
          status: 'PAID',
          createdAt: {
            gte: start,
            lte: end,
          },
        },
      }),

      // available link count
      await prisma.link.count({
        where: {
          userId: userId,
          status: {
            in: ['CREATED', 'OPENED'],
          },
          createdAt: {
            gte: start,
            lte: end,
          },
        },
      }),

      // customer count
      await prisma.customer.count({
        where: {
          transactions: {
            some: {
              toUserId: userId,
              createdAt: {
                gte: start,
                lte: end,
              },
            },
          },
        },
      }),

      // count transactions by payment method
      await prisma.transaction.groupBy({
        by: ['paymentMethod'],
        _count: {
          id: true,
        },
        where: {
          toUserId: userId,
          createdAt: {
            gte: start,
            lte: end,
          },
        },
        orderBy: {
          _count: {
            id: 'desc',
          },
        },
      }),

      // top customers
      await prisma.transaction.groupBy({
        by: ['customerId'],
        _count: {
          id: true,
        },
        where: {
          toUserId: userId,
          createdAt: {
            gte: start,
            lte: end,
          },
        },
        orderBy: {
          _count: {
            id: 'desc',
          },
        },
        take: 5,
      }),
    ]);

    const topCustomerDetails = await Promise.all(
      topCustomers.map(async (transaction) => {
        if (!transaction.customerId) {
          return;
        }

        const customer = await prisma.customer.findUnique({
          where: { id: transaction.customerId },
        });

        if (!customer) {
          return;
        }

        return {
          customerId: customer.id,
          count: transaction._count.id,
          customer,
        };
      }),
    );

    return {
      walletCurrency,
      walletValue: walletValue._sum.valueWallet || 0,
      paidTransactionsCount,
      createdOrOpenedLinksCount,
      customersCount,
      transactionsByPaymentMethod: transactionsByPaymentMethod.map((item) => ({
        paymentMethod: item.paymentMethod,
        count: item._count.id,
      })),
      topCustomerDetails: topCustomerDetails.filter(Boolean),
    };
  });

  done();
};
export default withAuth(routes);
