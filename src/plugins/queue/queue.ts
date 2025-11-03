import { FastifyPluginAsync } from 'fastify';
import { FastifyAdapter } from '@bull-board/fastify';

import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { createBullBoard } from '@bull-board/api';
import { NotificationController, WebhookController } from '@/controllers/queue';


export const notificationQueueController = new NotificationController();
export const webhookQueueController = new WebhookController();

const queuePlugin: FastifyPluginAsync = async (fastify) => {
  const notificationQueues = notificationQueueController.getAllQueues();
  const webhookQueue = webhookQueueController.getQueue();

  const serverAdapter = new FastifyAdapter();

  createBullBoard({
    queues: [
      new BullMQAdapter(webhookQueue),
      ...notificationQueues.map((queue) => new BullMQAdapter(queue)),
    ],
    serverAdapter,
  });

  serverAdapter.setBasePath('/queue-admin');
  fastify.register(serverAdapter.registerPlugin(), { basePath: '/', prefix: '/queue-admin' });
};

export default queuePlugin;
