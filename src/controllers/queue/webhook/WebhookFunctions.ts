import prisma from '@/databases/prisma';

interface BaseParams {
  id: number;
  subsidiaryId: number;
}

const ensureAllParams = (params: object) => {
  const missingParams = [];

  for (const [key, value] of Object.values(params)) {
    if (value === null || value === undefined) {
      missingParams.push(key);
    }
  }

  if (missingParams.length > 0) {
    throw new Error('missing_params', { cause: missingParams });
  }
};

export const getChatById = async ({ id, subsidiaryId }: BaseParams) => {
  ensureAllParams({ id, subsidiaryId });

  return prisma.chat.findUniqueOrThrow({
    where: {
      id,
      companySubsidiaryId: subsidiaryId,
    },
    select: {
      id: true,
      name: true,
      externalReference: true,
    },
  });
};

export const getChatMessagesByChatId = async ({ id, subsidiaryId }: BaseParams) => {
  ensureAllParams({ id, subsidiaryId });

  return prisma.chatMessage.findFirstOrThrow({
    where: {
      chatId: id,
      chat: {
        companySubsidiaryId: subsidiaryId,
      },
    },
  });
};

export const getChatMessageById = async ({ id, subsidiaryId }: BaseParams) => {
  ensureAllParams({ id, subsidiaryId });

  return prisma.chatMessage.findFirstOrThrow({
    where: {
      id: id,
      chat: {
        companySubsidiaryId: subsidiaryId,
      },
    },
  });
};

export const getUserById = async ({ id, subsidiaryId }: BaseParams) => {
  ensureAllParams({ id, subsidiaryId });

  return prisma.user.findFirstOrThrow({
    where: {
      id,
      activated: true,
      companySubsidiaryOnUsers: {
        some: {
          companySubsidiaryId: subsidiaryId,
        },
      },
    },
  });
};

interface GetUserByEmailParams {
  email: string;
  subsidiaryId: number;
}

export const getUserByEmail = async ({ email, subsidiaryId }: GetUserByEmailParams) => {
  ensureAllParams({ email, subsidiaryId });

  return prisma.user.findFirstOrThrow({
    where: {
      email,
      activated: true,
      companySubsidiaryOnUsers: {
        some: {
          companySubsidiaryId: subsidiaryId,
        },
      },
    },
  });
};
