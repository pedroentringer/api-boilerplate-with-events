import prisma from '@/databases/prisma';
import { getWalletConfig } from '@/utils/affiliation';
import { PaymentMethod } from '@prisma/client';
import { differenceInBusinessDays } from 'date-fns';

const getDeadlineByPaymentMethod = (paymentMethod: PaymentMethod): number => {
  const defaultDeadline = 1;

  const deadlines: { [key in PaymentMethod]?: number } = {
    [PaymentMethod.PIX]: 0,
  };

  return deadlines[paymentMethod] || defaultDeadline;
};

const walletLiquidationStatus = async () => {
  const transactions = await prisma.transaction.findMany({
    where: {
      status: 'PAID',
      liquidationStatus: 'ON_HOLDING',
      type: 'CREDIT',
    },
    include: {
      currency: true,
      currencyWallet: true,
      toUser: true,
      link: {
        include: {
          currency: true,
          currencyPayment: true,
          currencyWallet: true,
          user: true,
        },
      },
    },
  });

  try {
    const today = new Date();

    for (const transaction of transactions) {
      const dateDiff = differenceInBusinessDays(today, transaction.createdAt);
      const deadline = getDeadlineByPaymentMethod(transaction.paymentMethod);

      if (dateDiff > deadline) {
        //TODO - remove this
        console.log('###################');
        console.log({
          transactionId: transaction.id,
          value: transaction.value,
          valueWallet: transaction.valueWallet,
        });

        const walletConfig = getWalletConfig(transaction);

        console.log(JSON.stringify(walletConfig));

        if (walletConfig.isValidWallet) {
          try {
            await prisma.$transaction(async (tx) => {
              await tx.transaction.update({
                where: {
                  id: transaction.id,
                },
                data: {
                  liquidationStatus: 'AVAILABLE',
                },
              });

              await tx.wallet.update({
                where: {
                  userId_currencyId: {
                    userId: transaction.toUserId,
                    currencyId: walletConfig.id,
                  },
                },
                data: {
                  onHoldingValue: {
                    decrement: walletConfig.value,
                  },
                  value: {
                    increment: walletConfig.value,
                  },
                },
              });
            });
          } catch (err) {
            console.error(err);
          }
        }
      }
    }
  } catch (err) {
    console.error(err);
  }
};

export default walletLiquidationStatus;
