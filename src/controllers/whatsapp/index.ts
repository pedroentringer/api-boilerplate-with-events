import { getSystemConfig } from '@/utils/getSystemConfig';
import WhatsappController from './whatsapp.controller';
import { WhatsappSendMessageOptions } from './whatsapp.models';

export const sendWhatsappMessage = async (options: WhatsappSendMessageOptions) => {
  const config = await getSystemConfig([
    'WHATSAPP_API_URL',
    'WHATSAPP_API_INSTANCE',
    'WHATSAPP_API_KEY',
    'EMAIL_LOGO_URL',
    'EMAIL_SUPPORT',
    'EMAIL_COMPANY_ADDRESS',
    'EMAIL_FROM',
  ]);

  const whatsAppMessage = {
    ...options,
    context: {
      ...options.context,
      apiUrl: process.env.API_BASE_URL || '',
      appUrl: process.env.APP_BASE_URL || '',
      logoUrl: config.EMAIL_LOGO_URL,
      supportEmail: config.EMAIL_SUPPORT,
      companyAddress: config.EMAIL_COMPANY_ADDRESS,
    },
  };

  const whatsapp = new WhatsappController({
    notificationUrl: config.WHATSAPP_API_URL,
    instanceName: config.WHATSAPP_API_INSTANCE,
    apiKey: config.WHATSAPP_API_KEY,
  });

  const messageId = await whatsapp.sendMessage(whatsAppMessage);

  return messageId;
};
