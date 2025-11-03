import { schemaWithAuth } from '@/hoc/withAuth';

import { z } from 'zod';

const query = z.object({
  name: z.string().optional(),
});

const event = z.object({
  name: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

const response_200 = z.array(event).describe('List of Webhooks Events');

export const listSchema = {
  ...schemaWithAuth,
  summary: 'Events',
  description: 'List all Webhooks Events',
  tags: ['API - Webhooks'],
  operationId: 'api-webhooks-events-list',
  querystring: query,
  response: {
    200: response_200,
  },
};
