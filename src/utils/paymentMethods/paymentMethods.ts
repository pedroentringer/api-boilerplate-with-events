import prisma from '@/databases/prisma';
import { PaymentMethod } from '@prisma/client';
import { InvalidPaymentMethod } from '../errors';
import { GetAvailablePaymentMethodsByUser } from './paymentMethods.models';

export const getAvailablePaymentMethodsByUser = async ({
  userId,
  onlyFixedValuePerUnit,
  onlyRecurringPaymentMethods = false,
}: GetAvailablePaymentMethodsByUser): Promise<PaymentMethod[]> => {
  const allowTaxFixedValuePerUnit = onlyFixedValuePerUnit ? true : undefined;
  const allowRecurringPaymentParamWhere = onlyRecurringPaymentMethods ? true : undefined;

  const paymentMethodsByUser = await prisma.paymentMethodConfigByUser.findMany({
    where: {
      userId,
      paymentMethodConfig: {
        available: true,
        allowRecurringPayment: allowRecurringPaymentParamWhere,
        allowTaxFixedValuePerUnit,
      },
    },
    include: {
      paymentMethodConfig: true,
    },
  });

  if (paymentMethodsByUser.length > 0) {
    return paymentMethodsByUser.map((byUser) => byUser.paymentMethodConfig.method);
  }

  const paymentMethods = await prisma.paymentMethodConfig.findMany({
    where: {
      available: true,
      allowRecurringPayment: allowRecurringPaymentParamWhere,
      allowTaxFixedValuePerUnit,
    },
  });

  return paymentMethods.map((config) => config.method);
};

export const getRequiredInformationByPaymentMethod = async (paymentMethod: PaymentMethod) => {
  const config = await prisma.paymentMethodConfig.findFirst({
    where: { method: paymentMethod, available: true },
  });

  if (!config) {
    throw new InvalidPaymentMethod();
  }

  return {
    customerAddressRequired: config.customerAddressRequired,
  };
};
