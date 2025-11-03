import { Currency, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

(async () => {
  const preferredLanguage = 'en-US';

  const currency = await prisma.currency.findFirst({ where: { code: 'EUR' } });

  if (!currency) throw new Error();

  const defaultCurrencyId = currency.id;

  // Countries of Europe
  await prisma.country.createMany({
    data: [
      {
        fullName: 'Austria',
        phoneBase: '+43',
        shortCode: 'AT',
        code: 'AUT',
        preferredLanguage,
        defaultCurrencyId,
      },
      {
        fullName: 'Belgium',
        phoneBase: '+32',
        shortCode: 'BE',
        code: 'BEL',
        preferredLanguage,
        defaultCurrencyId,
      },
      {
        fullName: 'Bulgaria',
        phoneBase: '+359',
        shortCode: 'BG',
        code: 'BGR',
        preferredLanguage,
        defaultCurrencyId,
      },
      {
        fullName: 'Croatia',
        phoneBase: '+385',
        shortCode: 'HR',
        code: 'HRV',
        preferredLanguage,
        defaultCurrencyId,
      },
      {
        fullName: 'Cyprus',
        phoneBase: '+357',
        shortCode: 'CY',
        code: 'CYP',
        preferredLanguage,
        defaultCurrencyId,
      },
      {
        fullName: 'Czechia',
        phoneBase: '+420',
        shortCode: 'CZ',
        code: 'CZE',
        preferredLanguage,
        defaultCurrencyId,
      },
      {
        fullName: 'Denmark',
        phoneBase: '+45',
        shortCode: 'DK',
        code: 'DNK',
        preferredLanguage,
        defaultCurrencyId,
      },
      {
        fullName: 'Estonia',
        phoneBase: '+372',
        shortCode: 'EE',
        code: 'EST',
        preferredLanguage,
        defaultCurrencyId,
      },
      {
        fullName: 'Finland',
        phoneBase: '+358',
        shortCode: 'FI',
        code: 'FIN',
        preferredLanguage,
        defaultCurrencyId,
      },
      { fullName: 'France', phoneBase: '+33', shortCode: 'FR', code: 'FRA', preferredLanguage, defaultCurrencyId },
      {
        fullName: 'Germany',
        phoneBase: '+49',
        shortCode: 'DE',
        code: 'DEU',
        preferredLanguage,
        defaultCurrencyId,
      },
      { fullName: 'Greece', phoneBase: '+30', shortCode: 'GR', code: 'GRC', preferredLanguage, defaultCurrencyId },
      {
        fullName: 'Hungary',
        phoneBase: '+36',
        shortCode: 'HU',
        code: 'HUN',
        preferredLanguage,
        defaultCurrencyId,
      },
      {
        fullName: 'Ireland',
        phoneBase: '+353',
        shortCode: 'IE',
        code: 'IRL',
        preferredLanguage,
        defaultCurrencyId,
      },
      { fullName: 'Italy', phoneBase: '+39', shortCode: 'IT', code: 'ITA', preferredLanguage, defaultCurrencyId },
      {
        fullName: 'Latvia',
        phoneBase: '+371',
        shortCode: 'LV',
        code: 'LVA',
        preferredLanguage,
        defaultCurrencyId,
      },
      {
        fullName: 'Lithuania',
        phoneBase: '+370',
        shortCode: 'LT',
        code: 'LTU',
        preferredLanguage,
        defaultCurrencyId,
      },
      {
        fullName: 'Luxembourg',
        phoneBase: '+352',
        shortCode: 'LU',
        code: 'LUX',
        preferredLanguage,
        defaultCurrencyId,
      },
      { fullName: 'Malta', phoneBase: '+356', shortCode: 'MT', code: 'MLT', preferredLanguage, defaultCurrencyId },
      {
        fullName: 'Netherlands',
        phoneBase: '+31',
        shortCode: 'NL',
        code: 'NLD',
        preferredLanguage,
        defaultCurrencyId,
      },
      { fullName: 'Poland', phoneBase: '+48', shortCode: 'PL', code: 'POL', preferredLanguage, defaultCurrencyId },
      {
        fullName: 'Portugal',
        phoneBase: '+351',
        shortCode: 'PT',
        code: 'PRT',
        preferredLanguage,
        defaultCurrencyId,
      },
      {
        fullName: 'Romania',
        phoneBase: '+40',
        shortCode: 'RO',
        code: 'ROU',
        preferredLanguage,
        defaultCurrencyId,
      },
      {
        fullName: 'Slovakia',
        phoneBase: '+421',
        shortCode: 'SK',
        code: 'SVK',
        preferredLanguage,
        defaultCurrencyId,
      },
      {
        fullName: 'Slovenia',
        phoneBase: '+386',
        shortCode: 'SI',
        code: 'SVN',
        preferredLanguage,
        defaultCurrencyId,
      },
      { fullName: 'Spain', phoneBase: '+34', shortCode: 'ES', code: 'ESP', preferredLanguage, defaultCurrencyId },
      { fullName: 'Sweden', phoneBase: '+46', shortCode: 'SE', code: 'SWE', preferredLanguage, defaultCurrencyId },
    ],
  });

  // Countries of LATAM
  const currenciesLatam = await prisma.currency.findMany({
    where: {
      code: {
        in: [
          'ARS',
          'BOB',
          'BRL',
          'CLP',
          'COP',
          'CRC',
          'CUP',
          'DOP',
          'USD',
          'GTQ',
          'HNL',
          'MXN',
          'NIO',
          'PAB',
          'PYG',
          'PEN',
          'UYU',
          'VES',
        ],
      },
    },
  });

  const currenciesLatamMap = new Map<string, Currency>();

  for (const currency of currenciesLatam) {
    currenciesLatamMap.set(currency.code, currency);
  }

  await prisma.country.createMany({
    data: [
      {
        fullName: 'Argentina',
        phoneBase: '+54',
        shortCode: 'AR',
        code: 'ARG',
        preferredLanguage,
        defaultCurrencyId: currenciesLatamMap.get('ARS')?.id || 0,
      },
      {
        fullName: 'Bolivia',
        phoneBase: '+591',
        shortCode: 'BO',
        code: 'BOL',
        preferredLanguage,
        defaultCurrencyId: currenciesLatamMap.get('BOB')?.id || 0,
      },
      {
        fullName: 'Brazil',
        phoneBase: '+55',
        shortCode: 'BR',
        code: 'BRA',
        preferredLanguage,
        defaultCurrencyId: currenciesLatamMap.get('BRL')?.id || 0,
      },
      {
        fullName: 'Chile',
        phoneBase: '+56',
        shortCode: 'CL',
        code: 'CHL',
        preferredLanguage,
        defaultCurrencyId: currenciesLatamMap.get('CLP')?.id || 0,
      },
      {
        fullName: 'Colombia',
        phoneBase: '+57',
        shortCode: 'CO',
        code: 'COL',
        preferredLanguage,
        defaultCurrencyId: currenciesLatamMap.get('COP')?.id || 0,
      },
      {
        fullName: 'Costa Rica',
        phoneBase: '+506',
        shortCode: 'CR',
        code: 'CRI',
        preferredLanguage,
        defaultCurrencyId: currenciesLatamMap.get('CRC')?.id || 0,
      },
      {
        fullName: 'Cuba',
        phoneBase: '+53',
        shortCode: 'CU',
        code: 'CUB',
        preferredLanguage,
        defaultCurrencyId: currenciesLatamMap.get('CUP')?.id || 0,
      },
      {
        fullName: 'Dominican Republic',
        phoneBase: '+1-809',
        shortCode: 'DO',
        code: 'DOM',
        preferredLanguage,
        defaultCurrencyId: currenciesLatamMap.get('DOP')?.id || 0,
      },
      {
        fullName: 'Ecuador',
        phoneBase: '+593',
        shortCode: 'EC',
        code: 'ECU',
        preferredLanguage,
        defaultCurrencyId: currenciesLatamMap.get('USD')?.id || 0,
      },
      {
        fullName: 'El Salvador',
        phoneBase: '+503',
        shortCode: 'SV',
        code: 'SLV',
        preferredLanguage,
        defaultCurrencyId: currenciesLatamMap.get('USD')?.id || 0,
      },
      {
        fullName: 'Guatemala',
        phoneBase: '+502',
        shortCode: 'GT',
        code: 'GTM',
        preferredLanguage,
        defaultCurrencyId: currenciesLatamMap.get('GTQ')?.id || 0,
      },
      {
        fullName: 'Honduras',
        phoneBase: '+504',
        shortCode: 'HN',
        code: 'HND',
        preferredLanguage,
        defaultCurrencyId: currenciesLatamMap.get('HNL')?.id || 0,
      },
      {
        fullName: 'Mexico',
        phoneBase: '+52',
        shortCode: 'MX',
        code: 'MEX',
        preferredLanguage,
        defaultCurrencyId: currenciesLatamMap.get('MXN')?.id || 0,
      },
      {
        fullName: 'Nicaragua',
        phoneBase: '+505',
        shortCode: 'NI',
        code: 'NIC',
        preferredLanguage,
        defaultCurrencyId: currenciesLatamMap.get('NIO')?.id || 0,
      },
      {
        fullName: 'Panama',
        phoneBase: '+507',
        shortCode: 'PA',
        code: 'PAN',
        preferredLanguage,
        defaultCurrencyId: currenciesLatamMap.get('PAB')?.id || 0,
      },
      {
        fullName: 'Paraguay',
        phoneBase: '+595',
        shortCode: 'PY',
        code: 'PRY',
        preferredLanguage,
        defaultCurrencyId: currenciesLatamMap.get('PYG')?.id || 0,
      },
      {
        fullName: 'Peru',
        phoneBase: '+51',
        shortCode: 'PE',
        code: 'PER',
        preferredLanguage,
        defaultCurrencyId: currenciesLatamMap.get('PEN')?.id || 0,
      },
      {
        fullName: 'Puerto Rico',
        phoneBase: '+1-787',
        shortCode: 'PR',
        code: 'PRI',
        preferredLanguage,
        defaultCurrencyId: currenciesLatamMap.get('USD')?.id || 0,
      },
      {
        fullName: 'Uruguay',
        phoneBase: '+598',
        shortCode: 'UY',
        code: 'URY',
        preferredLanguage,
        defaultCurrencyId: currenciesLatamMap.get('UYU')?.id || 0,
      },
      {
        fullName: 'Venezuela',
        phoneBase: '+58',
        shortCode: 'VE',
        code: 'VEN',
        preferredLanguage,
        defaultCurrencyId: currenciesLatamMap.get('VES')?.id || 0,
      },
    ],
  });

  await prisma.$disconnect();
})();
