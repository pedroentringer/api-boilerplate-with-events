import {
  VerificationCodeAlreadyUsedZodSchema,
  VerificationCodeExpiredZodSchema,
  VerificationCodeInvalidZodSchema,
  VerificationCodeNotFoundZodSchema,
} from '@/utils/errors';
import { z } from 'zod';

const params = z.object({
  id: z.string(),
});

const body = z.object({
  code: z.string(),
});

const response_200 = z
  .object({
    isValid: z.boolean(),
  })
  .describe('Validation of the code');

export const schemaValid = {
  summary: 'Validation',
  description: 'Validate the verification code',
  tags: ['Code Verification'],
  operationId: 'code-verification-validation',
  params,
  body,
  response: {
    200: response_200,
    500: VerificationCodeNotFoundZodSchema,
    402: z.union([
      VerificationCodeAlreadyUsedZodSchema,
      VerificationCodeExpiredZodSchema,
      VerificationCodeInvalidZodSchema,
    ]),
  },
};
