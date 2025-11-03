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

const address = z.object({
  id: z.number(),
  street: z.string(),
  countryId: z.number(),
  state: z.string(),
  city: z.string(),
  postalCode: z.string(),
  number: z.string(),
  neighborhood: z.string(),
  complement: z.string().optional().nullable(),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
  coordsProvider: z.string().optional().nullable(),
  createdAt: z.date().optional().nullable(),
  updatedAt: z.date().optional().nullable(),
  country,
});

const userAddress = z.object({
  id: z.number(),
  address,
  origin: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

const query = z.object({
  origin: z.string().optional(),
});

const response_200 = responseWithPaginationZodSchema(userAddress).describe('User addresses');

export const viewSchema = {
  ...schemaWithAuth,
  querystring: queryWithPaginationZodSchema<typeof query>(query),
  summary: 'List',
  description: 'List user addresses',
  tags: ['Users / Addresses'],
  operationId: 'users-addresses-list',
  response: {
    200: response_200,
  },
};
