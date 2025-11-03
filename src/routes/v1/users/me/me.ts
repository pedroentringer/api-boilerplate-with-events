import { FastifyRouter } from '@/@types/fastify';

import withAuth from '@/hoc/withAuth';
import prisma from '@/databases/prisma';

import { viewSchema } from './me.view.scheme';
import { InvalidPassword, UserNotFound } from '@/utils/errors';
import { notificationQueueController } from '@/plugins/queue/queue';
import { resetPassword } from './me.resetPassword.scheme';
import { passwordVerify } from '@/utils/password';

const routes: FastifyRouter = (fastify, _, done) => {
  fastify.get('/', { schema: viewSchema }, async (request) => {
    const user = await prisma.user.findUnique({
      where: {
        id: request.user.id,
      },
    });

    if (!user) {
      throw new UserNotFound();
    }

    return user;
  });

  fastify.put('/reset-password', { schema: resetPassword }, async (request) => {
    const user = await prisma.user.findUnique({
      where: {
        id: request.user.id,
      },
    });

    if (!user) {
      throw new UserNotFound();
    }

    const passwordMatch = passwordVerify(request.body.old_password, user.password);

    if (!passwordMatch) {
      throw new InvalidPassword();
    }

    await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        password: request.body.password,
      },
    });

    const language = user.preferredLanguage ?? 'pt-BR';

    await notificationQueueController.addNotificationJob({
      label: 'Transactions',
      language,
      subject: 'Sua senha foi atualizada',
      template: 'user-password-redefined',
      email: user.email,
      phone: user.phone,
      context: {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
      },
    });

    return { ok: true };
  });

  done();
};

export default withAuth(routes);
