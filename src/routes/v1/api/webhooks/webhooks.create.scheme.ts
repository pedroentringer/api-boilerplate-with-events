import { schemaWithAuth } from '@/hoc/withAuth';
import { z } from 'zod';

const body = z.object({
  name: z.string(),
  url: z.string(),
  headers: z.any().nullable().optional().describe('JSON Object'),
  events: z.array(z.string()).describe('See available Events on "events" webhook route'),
});

const event = z.object({
  name: z.string().describe('See available Events on "events" webhook route'),
});

const webhookEvent = z.object({
  id: z.number(),
  event: event,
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
  webhookEvents: z.array(webhookEvent).min(1),
});

const response_200 = webhook.describe('Webhook created');

export const createSchema = {
  ...schemaWithAuth,
  summary: 'Create',
  description: 'Create a new Webhook',
  tags: ['API - Webhooks'],
  operationId: 'api-webhooks-create',
  body,
  response: {
    200: response_200,
  },
};
