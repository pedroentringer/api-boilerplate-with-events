import { schemaWithAuth } from '@/hoc/withAuth';
import { InvalidPasswordZodSchema, UserNotFoundZodSchema } from '@/utils/errors';
import { z } from 'zod';

const body = z
  .object({
    old_password: z.string(),
    password: z.string(),
    verify_password: z.string(),
  })
  .refine((data) => data.password === data.verify_password, {
    message: 'Passwords must match',
    path: ['verify_password'],
  });

const refreshPassword = z.object({
  ok: z.boolean(),
});

const response_200 = refreshPassword.describe('New password');

export const resetPassword = {
  ...schemaWithAuth,
  body,
  summary: 'Refresh Password',
  description: 'Update the password with login',
  tags: ['Users'],
  operationId: 'users-password-refresh-login',
  response: {
    200: response_200,
    402: InvalidPasswordZodSchema,
    500: UserNotFoundZodSchema,
  },
};
