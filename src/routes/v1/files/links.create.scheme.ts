import { schemaWithAuth } from '@/hoc/withAuth';
import { FileNotFoundZodSchema } from '@/utils/errors';
import z from 'zod';

const createdByUser = z.object({
  id: z.number().int(),
});

const fileSchema = z.object({
  externalReference: z.string(),
  originalName: z.string(),
  provider: z.string(),
  bucket: z.string(),
  isPublic: z.boolean(),
  key: z.string(),
  size: z.number(),
  mimeType: z.string(),
  user: createdByUser.required(),
});

export const createSchema = {
  ...schemaWithAuth,
  summary: 'Create - Private',
  description: 'Uploads a private file',
  tags: ['Files'],
  operationId: 'files-create-private',
  consumes: ['multipart/form-data'],
  response: {
    200: fileSchema.describe('Private file created'),
    500: FileNotFoundZodSchema,
  },
};

export const createPublicSchema = {
  ...schemaWithAuth,
  summary: 'Create - Public',
  description: 'Uploads a public file',
  tags: ['Files'],
  operationId: 'files-create-public',
  consumes: ['multipart/form-data'],
  response: {
    200: fileSchema.describe('Public file created'),
    500: FileNotFoundZodSchema,
  },
};
