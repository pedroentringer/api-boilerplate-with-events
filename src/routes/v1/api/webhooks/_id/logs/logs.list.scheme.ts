import { schemaWithAuth } from '@/hoc/withAuth';
import { responseWithPaginationZodSchema } from '@/plugins/pagination/pagination.schema';
import { WebhookNotFoundZodSchema } from '@/utils/errors';

import { z } from 'zod';

const params = z.object({
  id: z.coerce.number(),
});

const log = z.object({
  id: z.number(),
  statusCode: z.number().nullable().optional(),
  requestHeaders: z.any().nullable().optional().describe('JSON Object'),
  requestBody: z.any().nullable().optional().describe('JSON Object'),
  responseHeaders: z.any().nullable().optional().describe('JSON Object'),
  responseBody: z.any().nullable().optional().describe('JSON Object'),
  createdAt: z.date(),
  updatedAt: z.date(),
});

const response_200 = responseWithPaginationZodSchema(log).describe('List of webhook logs');

export const listSchema = {
  ...schemaWithAuth,
  summary: 'Logs',
  description: 'Webhook Logs',
  tags: ['API - Webhooks'],
  operationId: 'api-webhooks-logs',
  params,
  response: {
    200: response_200,
    500: WebhookNotFoundZodSchema,
  },
};
