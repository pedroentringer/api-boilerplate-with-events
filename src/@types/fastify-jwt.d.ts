import { UserInfo } from '../routes/v1/sessions/sessions.scheme';
import '@fastify/jwt';

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: UserInfo;
    user: UserInfo;
  }
}
