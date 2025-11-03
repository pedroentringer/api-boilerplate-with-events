import { schemaWithAuth } from '@/hoc/withAuth';
import {
  queryWithPaginationZodSchema,
  responseWithPaginationZodSchema,
} from '@/plugins/pagination/pagination.schema';
import { z } from 'zod';

const params = z.object({
  companyId: z.coerce.number(),
});

const user = z.object({
  id: z.number(),
  externalReference: z.string(),
  role: z.enum(['MANAGER', 'EMPLOYEE']),
  fullName: z.string(),
  email: z.string(),
  phone: z.string(),
});

const query = z.object({
  externalReference: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
  sortBy: z.enum(['id', 'createdAt', 'updatedAt']).default('id'),
  sortRule: z.enum(['asc', 'desc']).default('desc'),
});

export type User = z.infer<typeof user>;

const response_200 = responseWithPaginationZodSchema(user).describe('List of company users');

export const listSchema = {
  ...schemaWithAuth,
  summary: 'List',
  description: 'List of company users',
  tags: ['Users / Companies'],
  operationId: 'users-companies-list',
  params,
  querystring: queryWithPaginationZodSchema<typeof query>(query),
  response: {
    200: response_200,
  },
};
