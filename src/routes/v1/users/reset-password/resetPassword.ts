import { FastifyRouter } from '@/@types/fastify';

import prisma from '@/databases/prisma';

import { UserNotFound, UserRefreshPasswordTokenExpired, UserRefreshPasswordTokenNotFound } from '@/utils/errors';
import { createResetPasswordToken } from './resetPassword.createToken.scheme';
import { addDays, isAfter } from 'date-fns';
import { notificationQueueController } from '@/plugins/queue/queue';
import { fixLanguageToDateFns, formatDate, formatDateToHuman } from '@/utils/date';
import { resetPassword } from './resetPassword.reset.scheme';

const routes: FastifyRouter = (fastify, _, done) => {
  fastify.post('/', { schema: createResetPasswordToken }, async (request) => {
    const user = await prisma.user.findUnique({
      where: {
        email: request.body.email,
      },
    });

    if (!user) {
      throw new UserNotFound();
    }

    const createdAt = new Date();
    const expiresAt = addDays(createdAt, 1);

    const refreshPassword = await prisma.userRefreshPasswordToken.create({
      data: {
        userId: user.id,
        createdAt,
        expiresAt,
      },
    });

    const language = user.preferredLanguage ?? 'pt-BR';

    await notificationQueueController.addNotificationJob({
      label: 'Transactions',
      language,
      subject: 'Redefinição de senha solicitada',
      template: 'user-password-token',
      email: user.email,
      phone: user.phone,
      context: {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        token: refreshPassword.token,
        expiresAtFormatted: formatDate(
          refreshPassword.expiresAt,
          'dd/MM/yyyy HH:mm',
          fixLanguageToDateFns(language),
        ),
        expiresAtFormattedToHuman: formatDateToHuman(refreshPassword.expiresAt, fixLanguageToDateFns(language)),
      },
    });

    return { ok: true };
  });

  fastify.put('/', { schema: resetPassword }, async (request) => {
    const refreshPassword = await prisma.userRefreshPasswordToken.findUnique({
      where: {
        token: request.body.token,
      },
      include: {
        user: true,
      },
    });

    if (!refreshPassword) {
      throw new UserRefreshPasswordTokenNotFound();
    }

    const currentDate = new Date();

    if (isAfter(currentDate, refreshPassword.expiresAt)) {
      throw new UserRefreshPasswordTokenExpired();
    }

    await prisma.user.update({
      where: {
        id: refreshPassword.user.id,
      },
      data: {
        password: request.body.password,
      },
    });

    const language = refreshPassword.user.preferredLanguage ?? 'pt-BR';

    await notificationQueueController.addNotificationJob({
      label: 'Transactions',
      language,
      subject: 'Sua senha foi atualizada',
      template: 'user-password-redefined',
      email: refreshPassword.user.email,
      phone: refreshPassword.user.phone,
      context: {
        firstName: refreshPassword.user.firstName,
        lastName: refreshPassword.user.lastName,
        email: refreshPassword.user.email,
        phone: refreshPassword.user.phone,
      },
    });

    return { ok: true };
  });

  done();
};

export default routes;
