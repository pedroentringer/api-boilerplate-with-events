import { sendEmailMessage } from '../email';
import { sendSMSMessage } from '../sms';
import { sendWhatsappMessage } from '../whatsapp';
import { NotificationsOptions } from './notifications.models';

const safeEmail = async (options: NotificationsOptions) => {
  try {
    if (options.email) {
      await sendEmailMessage({
        ...options,
        template: `email-${options.template}`,
        to: options.email,
      });
    }
  } catch (err) {
    /* empty */
  }
};

const safeWhatsApp = async (options: NotificationsOptions) => {
  try {
    if (options.phone) {
      await sendWhatsappMessage({
        ...options,
        template: `whatsapp-${options.template}`,
        to: options.phone,
      });
    }
  } catch (err) {
    /* empty */
  }
};

const safeSms = async (options: NotificationsOptions) => {
  try {
    if (options.phone) {
      await sendSMSMessage({
        ...options,
        template: `sms-${options.template}`,
        to: options.phone,
      });
    }
  } catch (err) {
    /* empty */
  }
};

export const sendNotification = async (options: NotificationsOptions) => {
  await safeEmail(options);
  await safeWhatsApp(options);
  await safeSms(options);
};
