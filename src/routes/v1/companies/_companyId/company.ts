import { FastifyRouter } from '@/@types/fastify';

import withAuth from '@/hoc/withAuth';
import prisma from '@/databases/prisma';

import { updateSchema } from './company.update.scheme';
import withUserCompany from '@/hoc/withUserCompany';
import { BusinessSectorNotFound, CompanyNotFound, FileNotFound } from '@/utils/errors';
import { viewSchema } from './companies.view.scheme';

const routes: FastifyRouter = (fastify, _, done) => {
  fastify.get('/', { schema: viewSchema }, async (request) => {
    const company = await prisma.company.findFirst({
      include: {
        businessSector: true,
      },
      where: {
        usersPivot: {
          some: {
            userId: request.user.id,
          },
        },
      },
    });

    if (!company) {
      throw new CompanyNotFound();
    }

    return company;
  });

  fastify.put('/', { schema: updateSchema }, async (request) => {
    const payloadToUpdate = {
      fantasyName: request.body.fantasyName,
      completeName: request.body.completeName,
      document: request.body.document,
      documentType: request.body.documentType,
      logoId: request.body.logoExternalReference ? -1 : null,
      website: request.body.website,
    };

    const businessSector = await prisma.businessSectors.findUnique({
      where: {
        code: request.body.businessSectorCode,
      },
    });

    if (!businessSector) {
      throw new BusinessSectorNotFound();
    }

    if (request.body.logoExternalReference) {
      const file = await prisma.file.findFirst({
        where: {
          externalReference: request.body.logoExternalReference,
          userId: request.user.id,
        },
      });

      if (!file) {
        throw new FileNotFound();
      }

      payloadToUpdate.logoId = file.id;
    }

    const company = await prisma.company.update({
      where: {
        id: request.params.companyId,
      },
      data: {
        ...payloadToUpdate,
        businessSectorId: businessSector.id,
      },
      include: {
        logo: true,
        businessSector: true,
      },
    });

    if (!company) {
      throw new CompanyNotFound();
    }

    return company;
  });

  done();
};

export default withAuth(withUserCompany(routes));
