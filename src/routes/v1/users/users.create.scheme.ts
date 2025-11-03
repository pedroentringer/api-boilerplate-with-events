import {
  CurrencyNotFoundZodSchema,
  InvitationAlreadyUsedZodSchema,
  InvitationExpiredZodSchema,
  InvitationNotFoundZodSchema,
  UserAlreadyRegisteredZodSchema,
} from '@/utils/errors';
import { z } from 'zod';

const company = z.object({
  fantasyName: z.string(),
  completeName: z.string(),
  document: z.string(),
  documentType: z.enum(['CNPJ']),
});

const userPersonalInfo = z.object({
  document: z.string(),
  documentType: z.enum(['CPF']),
  countryCode: z.string().min(3).max(3),
});

const body = z.object({
  referencedUser: z.string().nullable().optional(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().trim().toLowerCase().email(),
  phone: z.string().trim().toLowerCase(),
  password: z.string(),
  preferredLanguage: z.string().optional().nullable(),
  company: company.optional().nullable(),
  info: userPersonalInfo.optional().nullable(),
  companyInvitation: z.string().nullable().optional(),
});

const user = z.object({
  externalReference: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string(),
  phone: z.string(),
  preferredLanguage: z.string().optional().nullable(),
});

const response_200 = user.describe('User created');

export const createSchema = {
  summary: 'Create',
  description: 'Create a new user',
  tags: ['Users'],
  operationId: 'users-create',
  body,
  response: {
    200: response_200,
    500: z.union([
      UserAlreadyRegisteredZodSchema,
      CurrencyNotFoundZodSchema,
      InvitationNotFoundZodSchema,
      InvitationAlreadyUsedZodSchema,
      InvitationExpiredZodSchema,
    ]),
  },
};
