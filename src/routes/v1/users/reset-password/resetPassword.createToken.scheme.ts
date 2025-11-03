import { UserNotFoundZodSchema } from '@/utils/errors';
import { z } from 'zod';

const body = z.object({
  email: z.string().email(),
});

const refreshPassword = z.object({
  ok: z.boolean(),
});

const response_200 = refreshPassword.describe('Refresh password token');

export const createResetPasswordToken = {
  body,
  summary: 'Public - Refresh Password - Token',
  description: 'Create a token to refresh password',
  tags: ['Users'],
  operationId: 'users-password-refresh-token',
  response: {
    200: response_200,
    500: UserNotFoundZodSchema,
  },
};
