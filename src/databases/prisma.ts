import { Prisma, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getAllPrismaModels = () => Prisma.dmmf.datamodel.models;

export default prisma;
