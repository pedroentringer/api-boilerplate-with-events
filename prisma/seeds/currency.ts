import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

(async () => {
  await prisma.currency.createMany({
    data: [
      { code: 'CAD', acamId: '220', name: 'Canadian Dollar' },
      { code: 'AUD', acamId: '220', name: 'Australian Dollar' },
      { code: 'EUR', acamId: '220', name: 'Euro' },
      { code: 'ARS', acamId: '220', name: 'Argentine Peso' },
      { code: 'BOB', acamId: '220', name: 'Bolivian Boliviano' },
      { code: 'BRL', acamId: '220', name: 'Brazilian Real' },
      { code: 'CLP', acamId: '220', name: 'Chilean Peso' },
      { code: 'COP', acamId: '220', name: 'Colombian Peso' },
      { code: 'CRC', acamId: '220', name: 'Costa Rican Colón' },
      { code: 'CUP', acamId: '220', name: 'Cuban Peso' },
      { code: 'DOP', acamId: '220', name: 'Dominican Peso' },
      { code: 'USD', acamId: '220', name: 'United States Dollar' },
      { code: 'GTQ', acamId: '220', name: 'Guatemalan Quetzal' },
      { code: 'HNL', acamId: '220', name: 'Honduran Lempira' },
      { code: 'MXN', acamId: '220', name: 'Mexican Peso' },
      { code: 'NIO', acamId: '220', name: 'Nicaraguan Córdoba' },
      { code: 'PAB', acamId: '220', name: 'Panamanian Balboa' },
      { code: 'PYG', acamId: '220', name: 'Paraguayan Guarani' },
      { code: 'PEN', acamId: '220', name: 'Peruvian Sol' },
      { code: 'UYU', acamId: '220', name: 'Uruguayan Peso' },
      { code: 'VES', acamId: '220', name: 'Venezuelan Bolívar' },
    ],
  });

  console.log('Done');

  await prisma.$disconnect();
})();
