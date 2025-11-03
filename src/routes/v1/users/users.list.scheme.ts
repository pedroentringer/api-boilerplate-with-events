import { schemaWithAuth } from '@/hoc/withAuth';
import { z } from 'zod';

const user = z.object({
  externalReference: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string(),
  phone: z.string(),
  preferredLanguage: z.string().optional().nullable(),
});

const response_200 = z.array(user).describe('Session created');

export const listSchema = {
  ...schemaWithAuth,
  summary: 'List',
  description: 'List all users',
  tags: ['Users'],
  operationId: 'users-list',
  response: {
    200: response_200,
  },
};
