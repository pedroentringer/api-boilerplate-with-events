import { FastifyRouter } from '@/@types/fastify';

import withAuth from '@/hoc/withAuth';
import prisma from '@/databases/prisma';
import { viewSchema } from './invitations.view';
import { InvitationAlreadyUsed, InvitationExpired, InvitationNotFound } from '@/utils/errors';
import { updateSchema } from './invitations.update';

const routes: FastifyRouter = (fastify, _, done) => {
  fastify.get('/', { schema: viewSchema }, async (request) => {
    let companyInvitation = await prisma.companyInvitations.findFirst({
      include: {
        company: true,
        userInvitation: true,
      },
      where: {
        externalReference: request.params.invitationExternalReference,
        guestEmail: request.user.email,
      },
    });

    if (!companyInvitation) {
      throw new InvitationNotFound();
    }

    if (new Date() > companyInvitation.expiresAt) {
      companyInvitation = await prisma.companyInvitations.update({
        include: {
          company: true,
          userInvitation: true,
        },
        data: { status: 'EXPIRED' },
        where: { id: companyInvitation.id },
      });
    }

    return companyInvitation;
  });

  fastify.post('/', { schema: updateSchema }, async (request) => {
    const companyInvitation = await prisma.companyInvitations.findFirst({
      include: {
        company: true,
        userInvitation: true,
      },
      where: {
        externalReference: request.params.invitationExternalReference,
        guestEmail: request.user.email,
      },
    });

    if (!companyInvitation) {
      throw new InvitationNotFound();
    }

    if (companyInvitation.status !== 'PENDING') {
      throw new InvitationAlreadyUsed();
    }

    if (new Date() > companyInvitation.expiresAt) {
      await prisma.companyInvitations.update({
        data: { status: 'EXPIRED' },
        where: { id: companyInvitation.id },
      });
      throw new InvitationExpired();
    }

    await prisma.companyInvitations.update({
      where: {
        externalReference: request.params.invitationExternalReference,
        guestEmail: request.user.email,
      },
      data: {
        status: request.body.status,
      },
    });

    if (request.body.status === 'ACCEPTED') {
      await prisma.companyUsers.deleteMany({
        where: {
          userId: request.user.id,
        },
      });

      await prisma.companyUsers.create({
        data: {
          companyId: companyInvitation.companyId,
          userId: request.user.id,
          role: 'EMPLOYEE',
        },
      });
    }

    return { success: true };
  });

  done();
};

export default withAuth(routes);
