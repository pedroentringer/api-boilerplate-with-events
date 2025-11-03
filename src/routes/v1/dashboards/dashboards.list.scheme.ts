import { schemaWithAuth } from '@/hoc/withAuth';
import { paymentMethodSchema } from '@/utils/paymentMethods/paymentMethods.models';
import { z } from 'zod';

const queryParamsSchema = z.object({
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
});

export const dashboardDataSchema = z.object({
  walletCurrency: z.string(),
  walletValue: z.number(),
  paidTransactionsCount: z.number(),
  createdOrOpenedLinksCount: z.number(),
  customersCount: z.number(),
  transactionsByPaymentMethod: z.array(
    z.object({
      paymentMethod: paymentMethodSchema,
      count: z.number(),
    }),
  ),
  topCustomerDetails: z.array(
    z
      .object({
        customerId: z.number(),
        count: z.number(),
        customer: z.object({
          id: z.number(),
          legalName: z.string(),
          fantasyName: z.string(),
        }),
      })
      .optional(),
  ),
});

const response_200 = dashboardDataSchema.describe('Dashboard data');

export const listSchema = {
  ...schemaWithAuth,
  querystring: queryParamsSchema,
  summary: 'View',
  description: 'View the dashboard data',
  tags: ['Dashboards'],
  operationId: 'dashboards-view',
  response: {
    200: response_200,
  },
};
