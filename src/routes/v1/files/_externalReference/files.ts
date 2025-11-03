import { FastifyRouter } from '@/@types/fastify';

import { FastifyRequestWithPossibleToken, validAuth } from '@/hoc/withAuth';
import prisma from '@/databases/prisma';

import { viewSchema } from './files.view.scheme';

import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { FileNotFound } from '@/utils/errors';

const bucket = 'lattechat-uploads';

const s3 = new S3Client({
  region: 'us-east-1',
});

const routes: FastifyRouter = (fastify, _, done) => {
  fastify.get('/', { schema: viewSchema }, async (request, reply) => {
    const file = await prisma.file.findUnique({
      where: {
        externalReference: request.params.externalReference,
      },
    });

    if (!file) {
      throw new FileNotFound();
    }

    if (!file.isPublic) {
      await validAuth(request as FastifyRequestWithPossibleToken, reply);
    }

    const command = new GetObjectCommand({
      Bucket: bucket,
      Key: file.key,
    });

    try {
      const { Body, ContentType } = await s3.send(command);

      if (!Body) {
        throw new FileNotFound();
      }

      reply.header('Content-Type', file.mimeType || ContentType || 'application/octet-stream');

      return reply.send(Body.transformToWebStream());
    } catch (error) {
      throw new FileNotFound();
    }
  });

  done();
};

export default routes;
