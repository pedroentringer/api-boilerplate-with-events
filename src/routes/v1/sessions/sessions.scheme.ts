import {
  InvalidPasswordZodSchema,
  UserAccountIsDeactivatedZodSchema,
  UserNotFoundZodSchema,
} from '@/utils/errors';
import { z } from 'zod';

const currency = z.object({
  id: z.number(),
  code: z.string(),
  name: z.string(),
});

const body = z.object({
  email: z.string(),
  password: z.string(),
});

const file = z.object({
  id: z.number().int().optional(),
  externalReference: z.string().cuid(),
  url: z.string(),
});

const company = z.object({
  id: z.number(),
  role: z.string(),
  fantasyName: z.string(),
  completeName: z.string(),
  document: z.string(),
  documentType: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
  logo: file.optional().nullable(),
});

const user = z.object({
  id: z.number(),
  externalReference: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string(),
  phone: z.string(),
  role: z.enum(['USER', 'MANAGER', 'BEST4SEND_ADMIN', 'BEST4SEND_SALES', 'SYSTEM_ADMIN']),
  preferredLanguage: z.string().nullable(),
  preferredWalletCurrency: currency.optional().nullable(),
  isVerified: z.boolean(),
  company: company.optional().nullable(),
});

export type UserInfo = z.infer<typeof user>;

const response_200 = z
  .object({
    user: user.required(),
    token: z.string(),
  })
  .describe('Session created');

export const schema = {
  summary: 'Create',
  description: 'Create user session',
  tags: ['Authentication'],
  operationId: 'auth',
  body,
  response: {
    200: response_200,
    500: UserNotFoundZodSchema,
    402: InvalidPasswordZodSchema,
    403: UserAccountIsDeactivatedZodSchema,
  },
};
