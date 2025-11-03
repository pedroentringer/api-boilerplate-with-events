import { schemaWithAuth } from '@/hoc/withAuth';
import {
  queryWithPaginationZodSchema,
  responseWithPaginationZodSchema,
} from '@/plugins/pagination/pagination.schema';
import { z } from 'zod';

const query = z.object({
  active: z.coerce.boolean().optional(),
});

const apiToken = z.object({
  id: z.string().cuid(),
  name: z.string(),
  isSandbox: z.boolean(),
  active: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

const response_200 = responseWithPaginationZodSchema(apiToken).describe('List of API Tokens');

export const listSchema = {
  ...schemaWithAuth,
  summary: 'List',
  description: 'List all API Tokens',
  tags: ['API - Tokens'],
  operationId: 'api-tokens-list',
  querystring: queryWithPaginationZodSchema<typeof query>(query),
  response: {
    200: response_200,
  },
};
