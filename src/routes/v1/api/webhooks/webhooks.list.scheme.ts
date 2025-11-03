import { schemaWithAuth } from '@/hoc/withAuth';
import {
  queryWithPaginationZodSchema,
  responseWithPaginationZodSchema,
} from '@/plugins/pagination/pagination.schema';
import { z } from 'zod';

const query = z.object({
  active: z.coerce.boolean().optional(),
});

const event = z.object({
  name: z.string().describe('See available Events on "events" webhook route'),
});

const webhookEvent = z.object({
  id: z.number(),
  event: event.describe('See available Events on "events" webhook route'),
});

const webhook = z.object({
  id: z.number(),
  name: z.string(),
  url: z.string(),
  active: z.boolean(),
  token: z.string().cuid(),
  headers: z.any().nullable().optional().describe('JSON Object'),
  createdAt: z.date(),
  updatedAt: z.date(),
  webhookEvents: z.array(webhookEvent),
});

const response_200 = responseWithPaginationZodSchema(webhook).describe('List of Webhooks');

export const listSchema = {
  ...schemaWithAuth,
  summary: 'List',
  description: 'List all Webhooks',
  tags: ['API - Webhooks'],
  operationId: 'api-webhooks-list',
  querystring: queryWithPaginationZodSchema<typeof query>(query),
  response: {
    200: response_200,
  },
};
