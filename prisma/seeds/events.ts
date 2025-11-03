import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

(async () => {
  await prisma.events.deleteMany();

  await prisma.events.createMany({
    data: [{ name: 'link_created' }, { name: 'link_updated' }],
  });

  console.log('done');
})();
