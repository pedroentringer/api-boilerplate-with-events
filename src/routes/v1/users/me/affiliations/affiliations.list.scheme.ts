import { schemaWithAuth } from '@/hoc/withAuth';
import {
  queryWithPaginationZodSchema,
  responseWithPaginationZodSchema,
} from '@/plugins/pagination/pagination.schema';
import { UserNotFoundZodSchema } from '@/utils/errors';
import { paymentMethodSchema } from '@/utils/paymentMethods/paymentMethods.models';
import z from 'zod';

const type = z.enum(['CREDIT', 'DEBIT']);
const status = z.enum(['CREATED', 'PAID', 'REFUSED', 'REFUNDED', 'IN_ANALYSIS', 'PROCESSING']);
const liquidationStatus = z.enum(['UNAVAILABLE', 'ON_HOLDING', 'AVAILABLE', 'PAID', 'IN_PROGRESS']);
const linkStatus = z.enum(['CREATED', 'OPENED', 'PAID', 'EXPIRED', 'REFUNDED']);

const wallet = z.object({
  id: z.number(),
  code: z.string(),
  value: z.number(),
});

const currencyValuesSchema = z.object({
  currency: z.string(),
  totalPercentPayment: z.number(),
  totalFixedValue: z.number(),
  totalPayment: z.number(),
});

const valuesByUser = z.array(
  z.object({
    user: z.string(),
    values: z.array(currencyValuesSchema),
  }),
);

const currency = z.object({
  id: z.number(),
  code: z.string(),
  name: z.string(),
});

const user = z.object({
  id: z.number(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string(),
  phone: z.string(),
});

const link = z.object({
  id: z.number(),
  externalReference: z.string(),
  name: z.string(),
  description: z.string(),
  origin: z.string(),
  status: linkStatus,
  value: z.number(),
  isPermanent: z.boolean(),
  user,
  createdAt: z.date(),
  updatedAt: z.date(),
  currency: currency,
  currencyPayment: currency.optional().nullable(),
  currencyWallet: currency.optional().nullable(),
});

const transaction = z.object({
  id: z.number(),
  externalReference: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  type,
  status,
  liquidationStatus,
  value: z.number(),
  paymentMethod: paymentMethodSchema,
  createdAt: z.date(),
  updatedAt: z.date(),
  currency: currency,
  link: link.optional().nullable(),
  toUser: user,
  wallet,
});

const extendedTransaction = transaction.extend({
  isMine: z.boolean(),
  percentOfTransaction: z.number(),
  fixedValueOfTransaction: z.number(),
  percentPayment: z.number(),
  totalPayment: z.number(),
});

const query = z.object({
  type: type.optional().default('CREDIT'),
  status: status.optional().default('PAID'),
  liquidationStatus: liquidationStatus.optional().nullable(),
  paymentMethod: paymentMethodSchema.optional().nullable(),
  currencyId: z.number().optional().nullable(),
  linkId: z.number().optional().nullable(),
  createdAtStart: z.date().optional().nullable(),
  createdAtEnd: z.date().optional().nullable(),
  updatedAtStart: z.date().optional().nullable(),
  updatedAtEnd: z.date().optional().nullable(),
});

export const listSchema = {
  ...schemaWithAuth,
  querystring: queryWithPaginationZodSchema<typeof query>(query),
  summary: 'List',
  description: 'List affiliations values',
  tags: ['Users / Affiliations'],
  operationId: 'users-affiliations-list',
  response: {
    200: responseWithPaginationZodSchema(extendedTransaction).describe('Affiliations values'),
    500: UserNotFoundZodSchema,
  },
};

export const viewGroupedSchema = {
  ...schemaWithAuth,
  querystring: query,
  summary: 'Group',
  description: 'Group affiliations values',
  tags: ['Users / Affiliations'],
  operationId: 'users-affiliations-grouped',
  response: {
    200: valuesByUser.describe('Affiliations grouped values'),
    500: UserNotFoundZodSchema,
  },
};
