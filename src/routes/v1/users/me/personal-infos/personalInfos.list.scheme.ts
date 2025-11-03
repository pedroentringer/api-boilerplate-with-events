import { schemaWithAuth } from '@/hoc/withAuth';
import {
  queryWithPaginationZodSchema,
  responseWithPaginationZodSchema,
} from '@/plugins/pagination/pagination.schema';
import { z } from 'zod';

const currency = z.object({
  id: z.number(),
  code: z.string(),
  name: z.string(),
});

const country = z.object({
  id: z.number(),
  code: z.string(),
  shortCode: z.string(),
  fullName: z.string(),
  phoneBase: z.string(),
  preferredLanguage: z.string(),
  defaultCurrency: currency,
});

const userPersonalInfo = z.object({
  id: z.number(),
  origin: z.string(),
  document: z.string(),
  documentType: z.string(),
  country,
  createdAt: z.date(),
  updatedAt: z.date(),
});

const query = z.object({
  origin: z.string().optional(),
  document: z.string().optional(),
  documentType: z.string().optional(),
});

const response_200 = responseWithPaginationZodSchema(userPersonalInfo).describe('User personal infos');

export const viewSchema = {
  ...schemaWithAuth,
  querystring: queryWithPaginationZodSchema<typeof query>(query),
  summary: 'List',
  description: 'List user personal infos',
  tags: ['Users / Personal Infos'],
  operationId: 'users-personal-infos-list',
  response: {
    200: response_200,
  },
};
