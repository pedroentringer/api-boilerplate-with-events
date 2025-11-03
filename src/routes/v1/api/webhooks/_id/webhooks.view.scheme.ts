import { schemaWithAuth } from '@/hoc/withAuth';
import { WebhookNotFoundZodSchema } from '@/utils/errors';

import { z } from 'zod';

const params = z.object({
  id: z.coerce.number(),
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

const response_200 = webhook.describe('Webhook View');

export const viewSchema = {
  ...schemaWithAuth,
  summary: 'View',
  description: 'Webhook View',
  tags: ['API - Webhooks'],
  operationId: 'api-webhooks-view',
  params,
  response: {
    200: response_200,
    500: WebhookNotFoundZodSchema,
  },
};
