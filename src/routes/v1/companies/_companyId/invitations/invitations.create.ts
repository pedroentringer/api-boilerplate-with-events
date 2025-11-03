import { schemaWithAuth } from '@/hoc/withAuth';
import { z } from 'zod';

const params = z.object({
  companyId: z.coerce.number(),
});

const body = z.object({
  guestEmail: z.string(),
});

const response_200 = z.object({ ok: z.boolean() }).describe('Invite created');

export const createSchema = {
  ...schemaWithAuth,
  summary: 'Create',
  description: 'Create a new invite',
  tags: ['Invitations'],
  operationId: 'invitations-create',
  params,
  body,
  response: {
    200: response_200,
  },
};
