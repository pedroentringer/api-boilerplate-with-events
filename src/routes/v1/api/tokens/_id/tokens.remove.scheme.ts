import { schemaWithAuth } from '@/hoc/withAuth';
import { TokenNotFoundZodSchema } from '@/utils/errors';

import { z } from 'zod';

const params = z.object({
  id: z.string().cuid(),
});

const removed = z.object({
  removed: z.boolean(),
});

const response_200 = removed.describe('API Token removed');

export const removeSchema = {
  ...schemaWithAuth,
  summary: 'Remove',
  description: 'Remove an API Token',
  tags: ['API - Tokens'],
  operationId: 'api-tokens-remove',
  params,
  response: {
    200: response_200,
    500: TokenNotFoundZodSchema,
  },
};
