import { schemaWithAuth } from '@/hoc/withAuth';
import {
  queryWithPaginationZodSchema,
  responseWithPaginationZodSchema,
} from '@/plugins/pagination/pagination.schema';
import { z } from 'zod';

const createdByUser = z.object({
  id: z.number().int(),
});

const file = z.object({
  id: z.number().int().optional(),
  externalReference: z.string().cuid(),
  userId: z.number().int(),

  provider: z.string(),
  bucket: z.string(),
  key: z.string(),
  isPublic: z.boolean(),

  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),

  user: createdByUser.required(),
});

const query = z.object({
  provider: z.coerce.string().optional(),
  bucket: z.coerce.string().optional(),
  key: z.coerce.string().optional(),
});

const response_200 = responseWithPaginationZodSchema(file).describe('List of files');

export const listSchema = {
  ...schemaWithAuth,
  summary: 'List',
  description: 'List all files',
  tags: ['Files'],
  operationId: 'files-list',
  querystring: queryWithPaginationZodSchema<typeof query>(query),
  response: {
    200: response_200,
  },
};
