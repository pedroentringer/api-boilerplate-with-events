import { schemaWithAuth } from '@/hoc/withAuth';
import { z } from 'zod';

const params = z.object({
  companyId: z.coerce.number(),
  userId: z.string(),
});

const response_201 = z.object({ ok: z.boolean() });

export const deleteSchema = {
  ...schemaWithAuth,
  summary: 'Delete',
  description: 'Delete user of company',
  tags: ['Users / Companies'],
  operationId: 'users-companies-delete',
  params,
  response: {
    201: response_201,
  },
};
