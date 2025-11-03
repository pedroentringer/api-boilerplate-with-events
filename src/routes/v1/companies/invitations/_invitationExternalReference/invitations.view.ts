import { schemaWithAuth } from '@/hoc/withAuth';
import { z } from 'zod';

const params = z.object({
  invitationExternalReference: z.string(),
});

const invitation = z.object({
  externalReference: z.string(),
  status: z.enum(['PENDING', 'ACCEPTED', 'EXPIRED', 'REJECTED']),
  guestEmail: z.string(),
  expiresAt: z.date(),
  company: z.object({
    fantasyName: z.string(),
  }),
  userInvitation: z.object({
    firstName: z.string(),
    lastName: z.string(),
    email: z.string(),
    phone: z.string(),
  }),
});

const response_200 = invitation.describe('Invitation details');

export const viewSchema = {
  ...schemaWithAuth,
  summary: 'View',
  description: 'View invitation details',
  tags: ['Invitations'],
  operationId: 'invitations-view',
  params,
  response: {
    200: response_200,
  },
};
