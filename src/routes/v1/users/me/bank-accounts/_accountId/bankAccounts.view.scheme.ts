import { schemaWithAuth } from '@/hoc/withAuth';
import { UserBankAccountNotFoundZodSchema } from '@/utils/errors';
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
const params = z.object({
  accountId: z.coerce.number(),
});

const response_200 = userBankAccount.describe('User bank account');

export const viewSchema = {
  ...schemaWithAuth,
  params,
  summary: 'View',
  description: 'View user bank account',
  tags: ['Users / Bank Accounts'],
  operationId: 'users-bank-accounts-view',
  response: {
    200: response_200,
    500: UserBankAccountNotFoundZodSchema,
  },
};
