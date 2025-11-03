import { UserInfo } from '@/routes/v1/sessions/sessions.scheme';
import {
  FastifyBaseLogger,
  FastifyInstance,
  FastifyRequest,
  RawReplyDefaultExpression,
  RawRequestDefaultExpression,
  RawServerDefault,
} from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';

export type FastifyInstanceWithTypeProvider = FastifyInstance<
  RawServerDefault,
  RawRequestDefaultExpression,
  RawReplyDefaultExpression,
  FastifyBaseLogger,
  ZodTypeProvider
>;

export type FastifyRouter = (fastify: FastifyInstanceWithTypeProvider, _: unknown, done: () => void) => void;

export interface File {
  buffer: Buffer;
  encoding: string;
  fieldname: string;
  key: string;
  mimetype: string;
  originalname: string;
  size: number;
}

export interface FastifyRequestWithFile extends FastifyRequest {
  file?: File;
  files?: File[];
  user: UserInfo;
}
