import { FastifyRouter } from '@/@types/fastify';

import withAuth from '@/hoc/withAuth';

import withUserCompany from '@/hoc/withUserCompany';
import { createSchema } from './invitations.create';
import prisma from '@/databases/prisma';
import { addHours } from 'date-fns';
import { notificationQueueController } from '@/plugins/queue/queue';
import { UserAlreadyRegistered } from '@/utils/errors';

const routes: FastifyRouter = (fastify, _, done) => {
  fastify.post('/', { schema: createSchema }, async (request) => {
    const isExistUserInCompany = await prisma.companyUsers.findFirst({
      where: {
        user: {
          email: request.body.guestEmail,
        },
        companyId: request.user.company!.id,
      },
    });

    if (isExistUserInCompany) {
      throw new UserAlreadyRegistered();
    }

    const removeInHours = 24;

    const invite = await prisma.companyInvitations.create({
      include: {
        company: true,
        userInvitation: true,
      },
      data: {
        companyId: request.params.companyId,
        expiresAt: addHours(new Date(), removeInHours),
        userInvitationId: request.user.id,
        guestEmail: request.body.guestEmail,
      },
    });

    const isExistUser = await prisma.user.findFirst({
      where: {
        email: request.body.guestEmail,
      },
    });

    const urlInvite = isExistUser
      ? `${process.env.APP_BASE_URL}/companyInvitation/${invite.externalReference}`
      : `${process.env.APP_BASE_URL}/register?companyInvitation=${invite.externalReference}`;

    try {
      await notificationQueueController.addNotificationEmailJob({
        language: request.user.preferredLanguage ?? 'pt-BR',
        subject: 'Invitation to Register',
        label: 'Invitation to Register',
        to: invite.guestEmail,
        template: 'email-invitation-company',
        context: {
          email: invite.guestEmail,
          urlInvite,
          companyName: invite.company.fantasyName,
          userName: `${invite.userInvitation.firstName} ${invite.userInvitation.lastName}`,
          removeInHours,
        },
      });
    } catch (err) {
      /* empty */
    }

    return { ok: true };
  });

  done();
};

export default withAuth(withUserCompany(routes, { managerRoute: true }));
