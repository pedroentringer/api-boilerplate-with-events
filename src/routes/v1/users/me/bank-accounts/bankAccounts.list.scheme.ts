import { schemaWithAuth } from '@/hoc/withAuth';
import {
  queryWithPaginationZodSchema,
  responseWithPaginationZodSchema,
} from '@/plugins/pagination/pagination.schema';
import { z } from 'zod';

const country = z.object({
  id: z.number(),
  code: z.string(),
  fullName: z.string(),
});

const userBankAccount = z.object({
  id: z.number(),

  country: country.nullable().optional(),
  origin: z.string(),

  bankName: z.string(),
  holderName: z.string(),

  ag: z.string().nullable().optional(),
  account: z.string().nullable().optional(),
  accountDigit: z.string().nullable().optional(),
  pix: z.string().nullable().optional(),

  wireTransferRoutingNumber: z.string().nullable().optional(),
  electronicRoutingNumber: z.string().nullable().optional(),
  zelle: z.string().nullable().optional(),

  createdAt: z.date(),
  updatedAt: z.date(),
});

const query = z.object({
  origin: z.string().optional(),
  countryCode: z.string().optional(),
  bankName: z.string().optional(),
  holderName: z.string().optional(),
  ag: z.string().optional(),
  account: z.string().optional(),
  accountDigit: z.string().optional(),
});

const response_200 = responseWithPaginationZodSchema(userBankAccount).describe('User bank accounts');

export const viewSchema = {
  ...schemaWithAuth,
  querystring: queryWithPaginationZodSchema<typeof query>(query),
  summary: 'List',
  description: 'List user bank accounts',
  tags: ['Users / Bank Accounts'],
  operationId: 'users-bank-accounts-list',
  response: {
    200: response_200,
  },
};
