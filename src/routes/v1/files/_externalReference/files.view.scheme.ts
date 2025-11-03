import { FileNotFoundZodSchema } from '@/utils/errors';

import { z } from 'zod';

const params = z.object({
  externalReference: z.string(),
});

const query = z.object({
  authorization: z.string().optional().nullable().describe('Required if the file is private'),
});

const response_200 = z.instanceof(ReadableStream).describe('File content as binary data');

export const viewSchema = {
  params,
  querystring: query,
  summary: 'View',
  description: 'View file',
  tags: ['Files'],
  operationId: 'files-view',
  response: {
    200: response_200,
    500: FileNotFoundZodSchema,
  },
};
