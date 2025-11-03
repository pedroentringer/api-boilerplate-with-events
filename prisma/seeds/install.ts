import { PrismaClient } from '@prisma/client';
import { sha256 } from 'js-sha256';
import { seedBusinessSectors } from './business-sectors';

const prisma = new PrismaClient();

(async () => {
  await seedBusinessSectors();

  await prisma.currency.createMany({
    data: [
      {
        code: 'BRL',
        name: 'Real Brasileiro',
      },
      { code: 'USD', name: 'US Dollar' },
      { code: 'CAD', name: 'Canadian Dollar' },
      { code: 'AUD', name: 'Australian Dollar' },
      { code: 'EUR', name: 'Euro' },
    ],
  });

  const user = await prisma.user.create({
    data: {
      email: 'hi@pedroentringer.dev',
      password: sha256('123'),
      firstName: 'Pedro Octávio',
      lastName: 'Entringer Miranda Daher',
      phone: '+5544999392388',
      role: 'SYSTEM_ADMIN',
      preferredLanguage: 'pt-BR',
    },
  });

  const currencies = await prisma.currency.findMany();

  await prisma.country.createMany({
    data: [
      {
        code: 'BRA',
        shortCode: 'BR',
        fullName: 'Brasil',
        phoneBase: '+55',
        preferredLanguage: 'pt-BR',
        defaultCurrencyId: currencies.find((currency) => currency.code === 'BRL')?.id ?? 1,
      },
      {
        code: 'USA',
        shortCode: 'US',
        fullName: 'United States of America',
        phoneBase: '+1',
        preferredLanguage: 'en-US',
        defaultCurrencyId: currencies.find((currency) => currency.code === 'USD')?.id ?? 1,
      },
    ],
  });

  await prisma.systemConfig.createMany({
    data: [
      { name: 'EMAIL_LOGO_URL', value: '' },
      { name: 'EMAIL_SUPPORT', value: 'hi@lattechat.com' },
      { name: 'EMAIL_COMPANY_ADDRESS', value: 'hi@lattechat.com' },
      { name: 'EMAIL_FROM', value: 'hi@lattechat.com' },
    ],
  });

  console.log('User ', user.id, user.externalReference);
})();
