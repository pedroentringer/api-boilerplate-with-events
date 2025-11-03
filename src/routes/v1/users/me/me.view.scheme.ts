import { schemaWithAuth } from '@/hoc/withAuth';
import { UserNotFoundZodSchema } from '@/utils/errors';
import { z } from 'zod';

const user = z.object({
  externalReference: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string(),
  phone: z.string(),
  preferredLanguage: z.string().optional().nullable(),
  verifiedAt: z.date().nullable().optional(),
  emailVerifiedAt: z.date().nullable().optional(),
  phoneVerifiedAt: z.date().nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

const response_200 = user.describe('User details');

export const viewSchema = {
  ...schemaWithAuth,
  summary: 'View',
  description: 'View user details',
  tags: ['Users'],
  operationId: 'users-me-view',
  response: {
    200: response_200,
    500: UserNotFoundZodSchema,
  },
};
