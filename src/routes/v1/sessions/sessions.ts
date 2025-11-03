import { schema } from './sessions.scheme';
import { FastifyRouter } from '@/@types/fastify';
import prisma from '@/databases/prisma';
import { UserAccountIsDeactivated, UserNotFound } from '@/utils/errors';
import { passwordVerify } from '@/utils/password';

const routes: FastifyRouter = (fastify, _, done) => {
  fastify.post('/', { schema }, async (request) => {
    const payload = request.body;

    const user = await prisma.user.findUnique({
      where: {
        email: payload.email,
      },
      include: {
        preferredWalletCurrency: true,
      },
    });

    if (!user) {
      throw new UserNotFound();
    }

    if (!user.activated) {
      throw new UserAccountIsDeactivated();
    }

    const passwordMatch = passwordVerify(payload.password, user.password);

    if (!passwordMatch) {
      throw new UserNotFound();
    }

    const companyUser = await prisma.companyUsers.findFirst({
      include: {
        company: {
          include: {
            logo: true,
          },
        },
      },
      where: {
        userId: user.id,
      },
    });

    const userInfo = {
      id: user.id,
      externalReference: user.externalReference,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      preferredLanguage: user.preferredLanguage,
      isVerified: !!user.verifiedAt,
      preferredWalletCurrency: user.preferredWalletCurrency,
      company: companyUser
        ? {
            ...companyUser.company,
            logo: companyUser.company.logo
              ? {
                  ...companyUser.company.logo,
                  url: `${process.env.API_BASE_URL}/v1/files/${companyUser.company.logo.externalReference}`,
                }
              : null,
            role: companyUser.role,
          }
        : null,
    };

    const token = fastify.jwt.sign(userInfo);

    return { user: userInfo, token };
  });

  done();
};

export default routes;
