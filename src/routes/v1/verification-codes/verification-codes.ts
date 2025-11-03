import { schemaCreate } from './verification-codes.create.scheme';
import { FastifyRouter } from '@/@types/fastify';

import prisma from '@/databases/prisma';
import { generateRandomNumbers } from '@/utils/generateRandomNumbers';
import { addHours, isAfter } from 'date-fns';
import { schemaValid } from './verification-codes.valid.scheme';
import {
  VerificationCodeAlreadyUsed,
  VerificationCodeExpired,
  VerificationCodeInvalid,
  VerificationCodeNotFound,
} from '@/utils/errors';
import { notificationQueueController } from '@/plugins/queue/queue';

const routes: FastifyRouter = (fastify, _, done) => {
  fastify.post('/', { schema: schemaCreate }, async (request) => {
    const payload = request.body;

    const secretCode = generateRandomNumbers(6).join('');
    const expiresAt = addHours(new Date(), 2);

    const verificationCode = await prisma.verificationCode.create({
      data: {
        code: secretCode,
        expiresAt,
        target: payload.target,
        type: payload.type,
      },
    });

    if (verificationCode.type === 'EMAIL') {
      try {
        await notificationQueueController.addNotificationEmailJob({
          language: payload.language,
          subject: 'Verification Code',
          label: 'Verification Code',
          to: payload.target,
          template: 'email-verification-code',
          context: {
            email: payload.target,
            code: secretCode,
          },
        });
      } catch (err) {
        /* empty */
      }
    }

    if (verificationCode.type === 'PHONE') {
      try {
        await notificationQueueController.addNotificationWhatsappJob({
          language: payload.language,
          label: 'Verification Code',
          to: payload.target,
          template: 'whatsapp-verification-code',
          context: {
            to: payload.target,
            code: secretCode,
          },
        });
      } catch (err) {
        /* empty */
      }
      try {
        await notificationQueueController.addNotificationSMSJob({
          language: payload.language,
          label: 'Verification Code',
          to: payload.target,
          template: 'sms-verification-code',
          context: {
            to: payload.target,
            code: secretCode,
          },
        });
      } catch (err) {
        /* empty */
      }
    }

    return verificationCode;
  });

  fastify.post('/:id', { schema: schemaValid }, async (request) => {
    const payload = request.body;
    const id = request.params.id;

    const verificationCode = await prisma.verificationCode.findUnique({
      where: {
        id,
      },
    });

    if (!verificationCode) {
      throw new VerificationCodeNotFound();
    }

    if (verificationCode.code !== payload.code) {
      throw new VerificationCodeInvalid();
    }

    if (verificationCode.verified) {
      throw new VerificationCodeAlreadyUsed();
    }

    if (isAfter(new Date(), verificationCode.expiresAt)) {
      throw new VerificationCodeExpired();
    }

    await prisma.verificationCode.update({
      where: {
        id: verificationCode.id,
      },
      data: {
        verified: true,
      },
    });

    return { isValid: true };
  });

  done();
};

export default routes;
