import { schemaWithAuth } from '@/hoc/withAuth';
import { z } from 'zod';

const params = z.object({
  invitationExternalReference: z.string(),
});

const body = z.object({
  status: z.enum(['ACCEPTED', 'REJECTED']),
});

const response_201 = z.object({ success: z.boolean() }).describe('Accept invitation details');

export const updateSchema = {
  ...schemaWithAuth,
  summary: 'Update',
  description: 'Update invitation',
  tags: ['Invitations'],
  operationId: 'invitations-update',
  params,
  response: {
    201: response_201,
  },
  body,
};
