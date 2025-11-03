import prisma from '@/databases/prisma';
import { UserNotFound } from './errors';
import { Company, User } from '@prisma/client';

export const getUser = async (id: number): Promise<{ user: User; company: Company | undefined }> => {
  const user = await prisma.user.findUnique({
    where: { id },
  });

  if (!user) {
    throw new UserNotFound();
  }

  const companyUsers = await prisma.companyUsers.findFirst({
    where: {
      userId: user.id,
    },
    include: {
      company: true,
    },
  });

  return { user, company: companyUsers?.company || undefined };
};
