import { schemaWithAuth } from '@/hoc/withAuth';
import { UserBankAccountNotFoundZodSchema } from '@/utils/errors';
import { z } from 'zod';

const params = z.object({
  accountId: z.coerce.number(),
});

const response_200 = z.object({ ok: z.boolean() }).describe('User bank account removed');

export const removeSchema = {
  ...schemaWithAuth,
  params,
  summary: 'Remove',
  description: 'Remove user bank accounts',
  tags: ['Users / Bank Accounts'],
  operationId: 'users-bank-accounts-remove',
  response: {
    200: response_200,
    500: UserBankAccountNotFoundZodSchema,
  },
};
