import prisma from '@/databases/prisma';
import { UserInfo } from '@/routes/v1/sessions/sessions.scheme';
import { Prisma, User } from '@prisma/client';
import { UserNotInCompany } from './errors';

type GetFilterByUserCompanyProps = {
  userInRequest: UserInfo;
  userIdInQuery?: number;
};

export async function getUserWhereInputForCompany({
  userInRequest,
  userIdInQuery,
}: GetFilterByUserCompanyProps): Promise<Prisma.UserWhereInput> {
  if (userIdInQuery && userInRequest.company && userInRequest.company.role === 'MANAGER') {
    const companyUser = await prisma.companyUsers.findFirst({
      where: {
        companyId: userInRequest.company.id,
        userId: userIdInQuery,
      },
    });

    if (!companyUser) {
      throw new UserNotInCompany();
    }

    return { id: userIdInQuery };
  }

  if (userInRequest.company && userInRequest.company.role === 'MANAGER') {
    const companyUsers = await prisma.companyUsers.findMany({ where: { companyId: userInRequest.company.id } });
    if (companyUsers.length) {
      return {
        id: {
          in: companyUsers.map(({ userId }) => userId),
        },
      };
    }
  }

  return { id: userInRequest.id };
}

export async function getUserResponsibleCompany(companyId: number) {
  const companyUser = await prisma.companyUsers.findFirst({
    include: { user: true },
    where: {
      companyId: companyId,
      role: 'MANAGER',
    },
  });
  return companyUser!.user;
}

/**
 * Retrieves the user responsible for a company based on a member user.
 * If there's no company found or no responsible user (MANAGER), returns the original member user.
 *
 * @param userMember - The user member to search for company association
 * @returns The user responsible for the company (MANAGER) if found, otherwise returns the original userMember
 */
export async function getUserResponsibleCompanyByUserMember(userMember: User) {
  const company = await prisma.company.findFirst({
    include: {
      usersPivot: {
        include: {
          user: true,
        },
      },
    },
    where: {
      usersPivot: {
        some: {
          userId: userMember.id,
        },
      },
    },
  });

  if (!company) return userMember;

  const userPivotResponsible = company.usersPivot.find((userPivot) => userPivot.role === 'MANAGER');

  if (!userPivotResponsible) return userMember;

  return userPivotResponsible.user;
}

/**
 * Retrieves the user responsible for a company based on a member user.
 * If there's no company found or no responsible user (MANAGER), returns the original member user.
 *
 * @param userId - The user member to search for company association
 * @returns The user responsible for the company (MANAGER) if found, otherwise returns the original userMember
 */
export async function getUserResponsibleCompanyIdByUserMemberId(userId: number) {
  const user = await prisma.user.findFirst({ where: { id: userId } });

  return await getUserResponsibleCompanyByUserMember(user!);
}
