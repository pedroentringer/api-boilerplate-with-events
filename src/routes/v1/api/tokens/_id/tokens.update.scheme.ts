import { schemaWithAuth } from '@/hoc/withAuth';
import { TokenNotFoundZodSchema } from '@/utils/errors';

import { z } from 'zod';

const params = z.object({
  id: z.string().cuid(),
});

const body = z.object({
  name: z.string().optional(),
  active: z.boolean().optional(),
});

const apiToken = z.object({
  id: z.string().cuid(),
  name: z.string(),
  active: z.boolean(),
  isSandbox: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

const response_200 = apiToken.describe('API Token updated');

export const updateSchema = {
  ...schemaWithAuth,
  summary: 'Update',
  description: 'Update a new API Token',
  tags: ['API - Tokens'],
  operationId: 'api-tokens-update',
  body,
  params,
  response: {
    200: response_200,
    500: TokenNotFoundZodSchema,
  },
};
