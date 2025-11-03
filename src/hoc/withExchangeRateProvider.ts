import prisma from '@/databases/prisma';
import { ExchangeRateProvider } from '@prisma/client';

export const withExchangeRateProvider = (
  slug: string,
  handler: (exchangeRage: ExchangeRateProvider) => Promise<void>,
) => {
  return async () => {
    try {
      const exchangeRateProvider = await prisma.exchangeRateProvider.findFirstOrThrow({
        where: {
          slug,
        },
      });

      await handler(exchangeRateProvider);
    } catch (err) {
      console.log(err);
    }
  };
};
