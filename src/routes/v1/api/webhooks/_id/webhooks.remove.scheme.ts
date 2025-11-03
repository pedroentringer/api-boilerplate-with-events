import { schemaWithAuth } from '@/hoc/withAuth';
import { WebhookNotFoundZodSchema } from '@/utils/errors';

import { z } from 'zod';

const params = z.object({
  id: z.coerce.number(),
});

const removed = z.object({
  removed: z.boolean(),
});

const response_200 = removed.describe('Remove Webhook');

export const removeSchema = {
  ...schemaWithAuth,
  summary: 'Remove',
  description: 'Remove Webhook',
  tags: ['API - Webhooks'],
  operationId: 'api-webhooks-remove',
  params,
  response: {
    200: response_200,
    500: WebhookNotFoundZodSchema,
  },
};
