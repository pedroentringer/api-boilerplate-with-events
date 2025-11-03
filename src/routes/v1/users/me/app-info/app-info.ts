import { FastifyRouter } from '@/@types/fastify';

import withAuth from '@/hoc/withAuth';

import prisma from '@/databases/prisma';
import { AppInfoNotFound } from '@/utils/errors';
import { viewSchema } from './app-info.view.scheme';
import { createSchema } from './app-info.create.scheme';
import { formatResponse } from './app-info.utils';

const routes: FastifyRouter = (fastify, _, done) => {
  fastify.get('/', { schema: viewSchema }, async (request) => {
    const appInfo = await prisma.appInfo.findUnique({
      where: {
        userId: request.user.id,
      },
    });

    if (!appInfo) {
      throw new AppInfoNotFound();
    }

    return formatResponse(appInfo);
  });

  fastify.post('/', { schema: createSchema }, async (request) => {
    const payload = {
      name: request.body.name,
      version: request.body.version,
      blurHeight: request.body.blurHeight,
      notificationType: request.body.notification.type,
      notificationToken: request.body.notification.token,
      notificationPermission: request.body.notification.permission,
      locationPermission: request.body.location.permission,
      locationLatitude: request.body.location.latitude,
      locationLongitude: request.body.location.longitude,
      locationAltitude: request.body.location.altitude,
      device: request.body.device.device,
      deviceName: request.body.device.name,
      deviceType: request.body.device.type,
      deviceModel: request.body.device.model,
      osName: request.body.os.name,
      osVersion: request.body.os.version,
    };

    const appInfo = await prisma.appInfo.upsert({
      where: {
        userId: request.user.id,
      },
      create: {
        ...payload,
        userId: request.user.id,
      },
      update: payload,
    });

    return formatResponse(appInfo);
  });

  done();
};

export default withAuth(routes);
