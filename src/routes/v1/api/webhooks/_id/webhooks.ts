import { FastifyRouter } from '@/@types/fastify';

import withAuth from '@/hoc/withAuth';
import prisma from '@/databases/prisma';

import { viewSchema } from './webhooks.view.scheme';
import { WebhookNotFound } from '@/utils/errors';
import { removeSchema } from './webhooks.remove.scheme';
import { updateSchema } from './webhooks.update.scheme';

const routes: FastifyRouter = (fastify, _, done) => {
  fastify.get('/', { schema: viewSchema }, async (request) => {
    const where = {
      createdByUserId: request.user.id,
      id: request.params.id,
    };

    const webhook = await prisma.webhooks.findFirst({
      where,
      include: {
        webhookEvents: {
          include: {
            event: true,
          },
        },
      },
    });

    if (!webhook) {
      throw new WebhookNotFound();
    }

    return webhook;
  });

  fastify.delete('/', { schema: removeSchema }, async (request) => {
    const where = {
      createdByUserId: request.user.id,
      id: request.params.id,
    };

    const webhook = await prisma.webhooks.findFirst({
      where,
    });

    if (!webhook) {
      throw new WebhookNotFound();
    }

    await prisma.webhooks.delete({
      where: { id: webhook.id },
    });

    return { removed: true };
  });

  fastify.put('/', { schema: updateSchema }, async (request) => {
    const where = {
      createdByUserId: request.user.id,
      id: request.params.id,
    };

    const webhook = await prisma.webhooks.findFirst({
      where,
    });

    if (!webhook) {
      throw new WebhookNotFound();
    }

    const updatedWebhook = await prisma.webhooks.update({
      where: { id: webhook.id },
      data: {
        name: request.body.name,
        url: request.body.url,
        headers: request.body.headers,
        active: request.body.active,
      },
    });

    return updatedWebhook;
  });

  done();
};

export default withAuth(routes);
