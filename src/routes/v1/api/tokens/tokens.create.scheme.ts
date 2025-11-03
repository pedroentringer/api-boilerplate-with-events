import { schemaWithAuth } from '@/hoc/withAuth';
import { z } from 'zod';

const body = z.object({
  name: z.string(),
  isSandbox: z.boolean().optional().default(false),
});

const apiToken = z.object({
  id: z.string().cuid(),
  name: z.string(),
  active: z.boolean(),
  isSandbox: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

const response_200 = apiToken.describe('API Token created');

export const createSchema = {
  ...schemaWithAuth,
  summary: 'Create',
  description: 'Create a new API Token',
  tags: ['API - Tokens'],
  operationId: 'api-tokens-create',
  body,
  response: {
    200: response_200,
  },
};
