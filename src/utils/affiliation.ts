import prisma from '@/databases/prisma';
import { PaginationRequest } from '@/plugins/pagination/pagination.schema';
import { prismaPagination } from './prismaPagination';
import { PaymentMethod, Prisma } from '@prisma/client';
import { NotFoundAffiliateConfig, UserNotFound } from './errors';

type Wallet = {
  isValidWallet: boolean;
  id: number;
  code: string;
  value: number;
};

type AffiliationFilters = {
  userId?: string | null;
  status?: string | null;
  liquidationStatus?: string | null;
  type?: string | null;
  paymentMethod?: PaymentMethod | null;
  currencyId?: number | null;
  linkId?: number | null;
  createdAtStart?: Date | null;
  createdAtEnd?: Date | null;
  updatedAtStart?: Date | null;
  updatedAtEnd?: Date | null;
};

interface LinkWalletCurrencyInfo {
  totalPercentPayment: number;
  totalFixedValue: number;
  totalPayment: number;
}

interface GroupedValues {
  [userId: string]: {
    [currencyCode: string]: LinkWalletCurrencyInfo;
  };
}

type TransactionWithRelations = Prisma.TransactionGetPayload<{
  include: {
    currency: true;
    currencyWallet: true;
    toUser: true;
    link: {
      include: {
        currency: true;
        currencyPayment: true;
        currencyWallet: true;
        user: true;
      };
    };
  };
}>;

export type ExtendedTransaction = TransactionWithRelations & {
  isMine: boolean;
  percentOfTransaction: number;
  fixedValueOfTransaction: number;
  percentPayment: number;
  totalPayment: number;
  wallet: Wallet;
};

export const getWalletConfig = (transaction: TransactionWithRelations): Wallet => {
  if (transaction.currencyWallet) {
    return {
      isValidWallet: true,
      id: transaction.currencyWallet.id,
      code: transaction.currencyWallet.code,
      value: transaction.valueWallet ?? 0,
    };
  }

  if (transaction.link?.currencyWallet) {
    return {
      isValidWallet: true,
      id: transaction.link.currencyWallet.id,
      code: transaction.link.currencyWallet.code,
      value: transaction.valueWallet ?? 0,
    };
  }

  if (transaction.link?.currency) {
    return {
      isValidWallet: true,
      id: transaction.link.currency.id,
      code: transaction.link.currency.code,
      value: transaction.link.value,
    };
  }

  return {
    isValidWallet: false,
    id: 0,
    code: '-',
    value: 0,
  };
};

export const getTransactionsByAffiliation = async (
  userId: number,
  filters: AffiliationFilters,
  pagination: PaginationRequest = { perPage: Number.MAX_SAFE_INTEGER, page: 1 },
) => {
  const hasCreatedAtFilter = filters.createdAtStart || filters.createdAtEnd;
  const hasUpdatedAtFilter = filters.updatedAtStart || filters.updatedAtEnd;

  const where: { [key: string]: unknown } = {
    toUser: {
      OR: [
        {
          id: userId,
        },
        {
          invitedByUserId: userId,
        },
      ],
    },
    status: filters.status ?? 'PAID',
    liquidationStatus: filters.liquidationStatus,
    type: filters.type ?? 'CREDIT',
    paymentMethod: filters.paymentMethod,
    currencyId: filters.currencyId,
    linkId: filters.linkId,
    createdAt: hasCreatedAtFilter ? { gte: filters.createdAtStart, lte: filters.createdAtEnd } : undefined,
    updatedAt: hasUpdatedAtFilter ? { gte: filters.updatedAtStart, lte: filters.updatedAtEnd } : undefined,
  };

  const count = await prisma.transaction.count({ where });
  const transactions = await prisma.transaction.findMany({
    ...prismaPagination(pagination),
    where,
    orderBy: {
      id: 'desc',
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

  return { count, transactions };
};

const getAffiliationConfig = async (filters: AffiliationFilters) => {
  if (!filters.userId) {
    throw new UserNotFound();
  }

  const userId = parseInt(filters.userId);

  const affiliationConfig = await prisma.userAfiliationConfig.findUnique({
    where: {
      userId,
    },
  });

  if (!affiliationConfig) {
    throw new NotFoundAffiliateConfig();
  }

  return {
    userId,
    affiliationConfig,
  };
};

export const getAffiliationValuesList = async (filters: AffiliationFilters, pagination?: PaginationRequest) => {
  const { userId, affiliationConfig } = await getAffiliationConfig(filters);

  const { count, transactions } = await getTransactionsByAffiliation(userId, filters, pagination);

  const extendedTransactions: ExtendedTransaction[] = transactions.map((transaction) => {
    const isMine = transaction.toUser.id === userId;

    const percentOfTransaction = isMine
      ? affiliationConfig.percentOfMyOwnTransactions
      : affiliationConfig.percentOfMyInvitedUsersTransactions;

    const fixedValueOfTransaction = isMine
      ? affiliationConfig.fixedValueOfMyOwnTransactions
      : affiliationConfig.fixedValueOfMyInvitedUsersTransactions;

    const wallet = getWalletConfig(transaction);

    const percentPayment = wallet.value * (percentOfTransaction / 100);
    const fixedValuePerUnit = wallet.value * fixedValueOfTransaction;
    const totalPayment = percentPayment + fixedValuePerUnit;

    return {
      ...transaction,
      wallet,
      isMine,
      percentOfTransaction,
      fixedValueOfTransaction,
      percentPayment,
      totalPayment,
    };
  });

  return { count, transactions: extendedTransactions };
};

export const getAffiliationValuesSum = async (filters: AffiliationFilters) => {
  const { userId, affiliationConfig } = await getAffiliationConfig(filters);

  const { transactions } = await getTransactionsByAffiliation(userId, filters);

  const groupedValues: GroupedValues = {};

  transactions.forEach((transaction) => {
    const userIdentifier = `${transaction.toUser.id} - ${transaction.toUser.firstName} ${transaction.toUser.lastName}`;

    const isMine = transaction.toUser.id === userId;

    const percentOfTransaction = isMine
      ? affiliationConfig.percentOfMyOwnTransactions
      : affiliationConfig.percentOfMyInvitedUsersTransactions;

    const fixedValueOfTransaction = isMine
      ? affiliationConfig.fixedValueOfMyOwnTransactions
      : affiliationConfig.fixedValueOfMyInvitedUsersTransactions;

    const wallet = getWalletConfig(transaction);

    const percentPayment = wallet.value * (percentOfTransaction / 100);
    const fixedValuePerUnit = wallet.value * fixedValueOfTransaction;
    const totalPayment = percentPayment + fixedValuePerUnit;

    if (!groupedValues[userIdentifier]) {
      groupedValues[userIdentifier] = {};
    }

    if (!groupedValues[userIdentifier][wallet.code]) {
      groupedValues[userIdentifier][wallet.code] = {
        totalPercentPayment: 0,
        totalFixedValue: 0,
        totalPayment: 0,
      };
    }

    groupedValues[userIdentifier][wallet.code].totalPercentPayment += percentPayment;
    groupedValues[userIdentifier][wallet.code].totalFixedValue += fixedValueOfTransaction;
    groupedValues[userIdentifier][wallet.code].totalPayment += totalPayment;
  });

  const valuesByUser = Object.entries(groupedValues).map(([user, currencies]) => ({
    user,
    values: Object.entries(currencies).map(([currency, values]) => ({
      currency,
      ...values,
    })),
  }));

  return valuesByUser;
};
