import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

(async () => {
  const user = await prisma.user.findFirst({ where: { email: 'danielgguerra2@gmail.com' } });

  if (user) {
    const company = await prisma.company.create({
      data: {
        fantasyName: 'Guerra Test',
        completeName: 'Guerra Name Test',
        document: '123',
        documentType: 'CNPJ',
      },
    });
    await prisma.companyUsers.create({
      data: {
        companyId: company.id,
        userId: user.id,
        role: 'MANAGER',
      },
    });
  }
  console.log('Done');

  await prisma.$disconnect();
})();
