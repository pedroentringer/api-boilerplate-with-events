import { schemaWithAuth } from '@/hoc/withAuth';
import { FileNotFoundZodSchema } from '@/utils/errors';
import z from 'zod';

const createdByUser = z.object({
  id: z.number().int(),
});

const filesSchema = z.array(
  z.object({
    externalReference: z.string(),
    originalName: z.string(),
    provider: z.string(),
    bucket: z.string(),
    isPublic: z.boolean(),
    key: z.string(),
    size: z.number(),
    mimeType: z.string(),
    user: createdByUser.required(),
  }),
);

export const createListSchema = {
  ...schemaWithAuth,
  summary: 'Create List - Private',
  description: 'Uploads a private files',
  tags: ['Files-List'],
  operationId: 'files-create-list-private',
  consumes: ['multipart/form-data'],
  response: {
    200: filesSchema.describe('Private files created'),
    500: FileNotFoundZodSchema,
  },
};
