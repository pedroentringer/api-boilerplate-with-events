import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const businessSectors = [
  {
    code: 'GBS001',
    description: 'Agropecuária, Produção Florestal e Pesca',
  },
  {
    code: 'GBS002',
    description: 'Mineração e Extração de Petróleo e Gás',
  },
  {
    code: 'GBS003',
    description: 'Indústria da Transformação / Manufatura',
  },
  {
    code: 'GBS004',
    description: 'Energia, Gás e Saneamento',
  },
  {
    code: 'GBS005',
    description: 'Construção Civil',
  },
  {
    code: 'GBS006',
    description: 'Comércio Atacadista',
  },
  {
    code: 'GBS007',
    description: 'Comércio Varejista',
  },
  {
    code: 'GBS008',
    description: 'Transporte e Logística',
  },
  {
    code: 'GBS009',
    description: 'Alojamento e Alimentação (Hotelaria e Restaurantes)',
  },
  {
    code: 'GBS010',
    description: 'Tecnologia, Informação e Comunicação',
  },
  {
    code: 'GBS011',
    description: 'Atividades Financeiras e Seguros',
  },
  {
    code: 'GBS012',
    description: 'Atividades Imobiliárias',
  },
  {
    code: 'GBS013',
    description: 'Serviços Profissionais, Científicos e Técnicos',
  },
  {
    code: 'GBS014',
    description: 'Gestão de Empresas e Holdings',
  },
  {
    code: 'GBS015',
    description: 'Serviços Administrativos e de Apoio',
  },
  {
    code: 'GBS016',
    description: 'Educação',
  },
  {
    code: 'GBS017',
    description: 'Saúde e Assistência Social',
  },
  {
    code: 'GBS018',
    description: 'Artes, Cultura, Esporte e Recreação',
  },
  {
    code: 'GBS019',
    description: 'Serviços Pessoais (Salões, Reparos, etc.)',
  },
  {
    code: 'GBS020',
    description: 'Administração Pública e Defesa',
  },
];

export async function seedBusinessSectors() {
  await prisma.businessSectors.createMany({
    data: businessSectors,
  });

  await prisma.$disconnect();
}

seedBusinessSectors();
