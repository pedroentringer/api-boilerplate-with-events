import { FastifyRequestWithFile, FastifyRouter } from '@/@types/fastify';

import withAuth from '@/hoc/withAuth';
import prisma from '@/databases/prisma';

import { listSchema } from './files.list.scheme';
import { prismaPagination } from '@/utils/prismaPagination';
import { createPublicSchema, createSchema } from './links.create.scheme';

import multer from 'fastify-multer';
import { BUCKET, createFileOnS3Bucket, createFilesOnS3Bucket, upload } from '../../../utils/files.utils';
import { createListSchema } from './links.create-list.scheme';

const routes: FastifyRouter = (fastify, _, done) => {
  fastify.get('/', { schema: listSchema }, async (request, reply) => {
    const where = {
      userId: request.user.id,
      provider: request.query.provider,
      bucket: request.query.bucket,
      key: request.query.key,
    };

    const filesCount = await prisma.file.count({ where });
    const files = await prisma.file.findMany({
      ...prismaPagination(request.pagination),
      where,
      include: {
        user: true,
      },
      orderBy: {
        id: 'desc',
      },
    });

    return reply.sendWithPagination(files, filesCount);
  });

  fastify.register(multer.contentParser);

  fastify.post(
    '/',
    { preHandler: upload.single('file'), schema: createSchema },
    async (request: FastifyRequestWithFile) =>
      await createFileOnS3Bucket(request, { bucket: BUCKET, isPublic: false }),
  );

  fastify.post(
    '/list',
    { preHandler: upload.array('files'), schema: createListSchema },
    async (request: FastifyRequestWithFile) =>
      await createFilesOnS3Bucket(request, { bucket: BUCKET, isPublic: false }),
  );

  fastify.post(
    '/public',
    { preHandler: upload.single('file'), schema: createPublicSchema },
    async (request: FastifyRequestWithFile) =>
      await createFileOnS3Bucket(request, { bucket: BUCKET, isPublic: true }),
  );

  done();
};

export default withAuth(routes);
