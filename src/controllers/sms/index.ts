import { getSystemConfig } from '@/utils/getSystemConfig';
import SMSController from './sms.controller';
import { SMSSendMessageOptions } from './sms.models';

const sms = new SMSController();

export const sendSMSMessage = async (options: SMSSendMessageOptions) => {
  const systemConfig = await getSystemConfig([
    'EMAIL_LOGO_URL',
    'EMAIL_SUPPORT',
    'EMAIL_COMPANY_ADDRESS',
    'EMAIL_FROM',
  ]);

  const smsMessage = {
    ...options,
    context: {
      ...options.context,
      apiUrl: process.env.API_BASE_URL || '',
      appUrl: process.env.APP_BASE_URL || '',
      logoUrl: systemConfig.EMAIL_LOGO_URL,
      supportEmail: systemConfig.EMAIL_SUPPORT,
      companyAddress: systemConfig.EMAIL_COMPANY_ADDRESS,
    },
  };

  const messageId = await sms.sendMessage(smsMessage);
  return messageId;
};
