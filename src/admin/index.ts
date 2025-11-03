/* eslint-disable @typescript-eslint/no-explicit-any */
import { FastifyInstance } from 'fastify';
import prisma, { getAllPrismaModels } from '../databases/prisma';
import { passwordHash } from '../utils/password';
import { UserRole } from '@prisma/client';
import { getAdminCustomResources } from './resources';

export default async function registerAdmin(fastify: FastifyInstance) {
  const { default: AdminJS } = await import('adminjs');
  const AdminJSFastify = await import('@adminjs/fastify');
  const { Database, Resource } = await import('@adminjs/prisma');

  AdminJS.registerAdapter({ Database, Resource });

  const { componentLoader, pages, features } = await getAdminCustomResources();

  const prismaResources = getAllPrismaModels();

  const formattedPrismaResources: any[] = prismaResources.map((resource) => {
    if (resource.name === 'Template') {
      return {
        features,
        resource: { model: resource, client: prisma },
        options: {
          properties: {
            content: {
              type: 'textarea',
            },
          },
        },
      };
    }

    return {
      features,
      resource: { model: resource, client: prisma },
      options: {},
    };
  });

  const admin = new AdminJS({
    rootPath: '/admin',
    branding: {
      companyName: 'LatteChat - Admin',
      favicon: 'https://framerusercontent.com/images/6cDeltIunRLyGFrZWxqm8cJFQh0.png',
      logo: 'https://framerusercontent.com/images/Rk4LMil6nGPAgKB1KXjYrQXz5is.png',
      withMadeWithLove: false,
      theme: {
        colors: {
          primary100: '#22c085',
        },
      },
    },
    pages,
    resources: formattedPrismaResources,
    componentLoader,
  });

  await AdminJSFastify.buildAuthenticatedRouter(
    admin,
    {
      cookiePassword: process.env.ADMINJS_PASSWORD || '',
      async authenticate(email, password) {
        const user = await prisma.user.findUnique({
          where: {
            email,
          },
        });

        if (!user) {
          return null;
        }

        if (user.role !== UserRole.SYSTEM_ADMIN) {
          return null;
        }

        if (passwordHash(password) === user.password) {
          return { email };
        }

        return null;
      },
    },
    fastify,
    {
      secret: process.env.ADMINJS_SECRET || '',
      saveUninitialized: true,
    },
  );

  if (process.env.NODE_ENV === 'production') {
    await admin.initialize();
  } else {
    await admin.watch();
  }
}
