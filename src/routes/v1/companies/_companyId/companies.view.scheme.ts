import { schemaWithAuth } from '@/hoc/withAuth';
import { CompanyNotFoundZodSchema, FileNotFoundZodSchema } from '@/utils/errors';
import { z } from 'zod';

const file = z.object({
  id: z.number().int().optional(),
  externalReference: z.string().cuid(),
  userId: z.number().int(),

  provider: z.string(),
  bucket: z.string(),
  key: z.string(),

  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

const businessSector = z.object({
  code: z.string(),
  description: z.string(),
});

const company = z.object({
  id: z.number(),
  fantasyName: z.string(),
  completeName: z.string(),
  document: z.string(),
  documentType: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
  logo: file.optional().nullable(),
  website: z.string().optional().nullable(),
  businessSector: businessSector.optional().nullable(),
});

const response_200 = company.describe('View company');

export const viewSchema = {
  ...schemaWithAuth,
  summary: 'View',
  description: 'View the company',
  tags: ['Companies'],
  operationId: 'companies-view',
  response: {
    200: response_200,
    500: z.union([FileNotFoundZodSchema, CompanyNotFoundZodSchema]),
  },
};
