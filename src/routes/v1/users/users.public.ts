import { FastifyRouter } from '@/@types/fastify';

import prisma from '@/databases/prisma';

import {
  CurrencyNotFound,
  InvitationAlreadyUsed,
  InvitationExpired,
  InvitationNotFound,
  UserAlreadyRegistered,
} from '@/utils/errors';
import { createSchema } from './users.create.scheme';
import { CompanyInvitations } from '@prisma/client';

const routes: FastifyRouter = (fastify, _, done) => {
  fastify.post('/', { schema: createSchema }, async (request) => {
    const payload = request.body;

    const userByEmail = await prisma.user.findUnique({
      where: {
        email: payload.email,
      },
    });

    if (userByEmail) {
      throw new UserAlreadyRegistered();
    }

    const initialWalletCurrency = await prisma.currency.findUnique({
      where: {
        code: 'USD',
      },
    });

    if (!initialWalletCurrency) {
      throw new CurrencyNotFound();
    }

    let companyInvitation: CompanyInvitations | null = null;

    if (payload.companyInvitation) {
      companyInvitation = await prisma.companyInvitations.findFirst({
        where: { externalReference: payload.companyInvitation },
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
    }

    const user = await prisma.user.create({
      data: {
        email: payload.email,
        firstName: payload.firstName,
        lastName: payload.lastName,
        phone: payload.phone,
        password: payload.password,
        preferredLanguage: payload.preferredLanguage,
        invitedByUser: undefined,
        preferredWalletCurrency: {
          connect: {
            id: initialWalletCurrency.id,
          },
        },
        wallets: {
          create: {
            value: 0,
            currency: {
              connect: {
                id: initialWalletCurrency.id,
              },
            },
          },
        },
        personalInfo: payload.info
          ? {
              create: {
                document: payload.info.document,
                documentType: payload.info.documentType,
                country: {
                  connect: {
                    code: payload.info.countryCode,
                  },
                },
              },
            }
          : undefined,
      },
    });

    if (payload.company) {
      await prisma.company.create({
        data: {
          fantasyName: payload.company.fantasyName,
          completeName: payload.company.completeName,
          document: payload.company.document,
          documentType: payload.company.documentType,
          usersPivot: {
            create: {
              userId: user.id,
              role: 'MANAGER',
            },
          },
        },
      });
    }

    if (payload.referencedUser) {
      const referencedUser = await prisma.user.findUnique({
        where: {
          externalReference: payload.referencedUser,
        },
        select: {
          id: true,
        },
      });

      if (referencedUser) {
        await prisma.user.update({
          where: {
            id: user.id,
          },
          data: {
            invitedByUserId: referencedUser.id,
          },
        });
      }
    }

    if (companyInvitation) {
      await prisma.companyUsers.create({
        data: {
          userId: user.id,
          companyId: companyInvitation.companyId,
          role: 'EMPLOYEE',
        },
      });
      await prisma.companyInvitations.update({
        data: {
          status: 'ACCEPTED',
        },
        where: {
          id: companyInvitation.id,
        },
      });
    }

    return {
      externalReference: user.externalReference,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      preferredLanguage: user.preferredLanguage,
    };
  });

  done();
};

export default routes;
