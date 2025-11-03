import { z } from 'zod';

const body = z.object({
  target: z.string(),
  type: z.enum(['EMAIL', 'PHONE']),
  language: z.string(),
});

const code = z.object({
  id: z.string(),
});

export type CodeCreated = z.infer<typeof code>;

const response_200 = code.describe('Verification code has been created');

export const schemaCreate = {
  summary: 'Create',
  description: 'Create a verification code',
  tags: ['Code Verification'],
  operationId: 'code-verification-create',
  body,
  response: {
    200: response_200,
  },
};
