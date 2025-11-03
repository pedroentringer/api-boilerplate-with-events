import { SomeZodObject, z } from 'zod';

export const paginationRequestSchema = z.object({
  page: z.coerce.number().min(1).default(1),
  perPage: z.coerce.number().min(1).default(10),
});

export const paginationResponseSchema = z.intersection(
  paginationRequestSchema,
  z.object({
    totalPages: z.number().min(1).default(1),
  }),
);

export type PaginationRequest = z.infer<typeof paginationRequestSchema>;
export type PaginationResponse = z.infer<typeof paginationResponseSchema>;

type PaginatedReplySender = <T>(data: T[], allDataCount: number) => { pagination: PaginationResponse; data: T[] };

declare module 'fastify' {
  interface FastifyRequest {
    pagination: PaginationRequest;
  }

  interface FastifyReply {
    sendWithPagination: PaginatedReplySender;
  }
}

export const queryWithPaginationZodSchema = <T extends SomeZodObject>(schema: T) => {
  return z.intersection(paginationRequestSchema, schema);
};

export const responseWithPaginationZodSchema = <T extends SomeZodObject>(dataSchema: T) => {
  return z.object({
    pagination: paginationResponseSchema,
    data: z.array(dataSchema),
  });
};
