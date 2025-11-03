import { schemaWithAuth } from '@/hoc/withAuth';
import { responseSchemaWithUserCompany } from '@/hoc/withUserCompany';
import { CompanyNotFoundZodSchema, FileNotFoundZodSchema } from '@/utils/errors';
import { z } from 'zod';

const fileSchema = z.object({
  originalName: z.string(),
  provider: z.string(),
  bucket: z.string(),
  key: z.string(),
  size: z.number(),
  mimeType: z.string(),
  userId: z.number(),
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
  logo: fileSchema.optional().nullable(),
  website: z.string().optional().nullable(),
  businessSector: businessSector.nullable().optional(),
});

const body = z.object({
  fantasyName: z.string(),
  completeName: z.string(),
  document: z.string(),
  documentType: z.string(),
  logoExternalReference: z.string().optional().nullable(),
  businessSectorCode: z.string(),
  website: z.string().optional().nullable(),
});

const params = z.object({
  companyId: z.coerce.number(),
});

const response_200 = company.describe('List os companies by user');

export const updateSchema = {
  ...schemaWithAuth,
  body,
  params,
  summary: 'Update',
  description: 'Update the company by user',
  tags: ['Sensatta'],
  operationId: 'sensatta-c-update',
  response: {
    ...responseSchemaWithUserCompany,
    200: response_200,
    500: z.union([FileNotFoundZodSchema, CompanyNotFoundZodSchema]),
  },
};
