import { schemaWithAuth } from '@/hoc/withAuth';
import { WebhookNotFoundZodSchema } from '@/utils/errors';

import { z } from 'zod';

const params = z.object({
  id: z.coerce.number(),
});

const body = z.object({
  name: z.string(),
  url: z.string(),
  active: z.boolean(),
  headers: z.any().nullable().optional().describe('JSON Object'),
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
});

const response_200 = webhook.describe('Webhook Updated');

export const updateSchema = {
  ...schemaWithAuth,
  summary: 'Update',
  description: 'Webhook Update',
  tags: ['API - Webhooks'],
  operationId: 'api-webhooks-update',
  params,
  body,
  response: {
    200: response_200,
    500: WebhookNotFoundZodSchema,
  },
};
