import { schemaWithAuth } from '@/hoc/withAuth';
import { AppInfoNotFoundZodSchema } from '@/utils/errors';
import z from 'zod';

const appInfoSchema = z.object({
  name: z.string().nullable(),
  version: z.string().nullable(),
  blurHeight: z.string().nullable(),
  notification: z.object({
    type: z.string().nullable(),
    token: z.string().nullable(),
    permission: z.string().nullable(),
  }),
  location: z.object({
    permission: z.string().nullable(),
    latitude: z.string().nullable(),
    longitude: z.string().nullable(),
    altitude: z.string().nullable(),
  }),
  device: z.object({
    device: z.string().nullable(),
    name: z.string().nullable(),
    type: z.string().nullable(),
    model: z.string().nullable(),
  }),
  os: z.object({
    name: z.string().nullable(),
    version: z.string().nullable(),
  }),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const viewSchema = {
  ...schemaWithAuth,
  summary: 'View',
  description: 'View app info',
  tags: ['Users / APP Info'],
  operationId: 'users-app-info-view',
  response: {
    200: appInfoSchema.describe('App Info'),
    500: AppInfoNotFoundZodSchema,
  },
};
