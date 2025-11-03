import {
  UserNotFoundZodSchema,
  UserRefreshPasswordTokenExpiredZodSchema,
  UserRefreshPasswordTokenNotFoundZodSchema,
} from '@/utils/errors';
import { z } from 'zod';

const body = z
  .object({
    token: z.string(),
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
  body,
  summary: 'Public - Refresh Password - Update',
  description: 'Update the password',
  tags: ['Users'],
  operationId: 'users-password-refresh',
  response: {
    200: response_200,
    500: z.union([
      UserNotFoundZodSchema,
      UserRefreshPasswordTokenNotFoundZodSchema,
      UserRefreshPasswordTokenExpiredZodSchema,
    ]),
  },
};
