import { getSystemConfig } from '@/utils/getSystemConfig';
import EmailController from './email.controller';
import { SendEmailMessageProps } from './email.models';

export const sendEmailMessage = async (options: SendEmailMessageProps) => {
  const systemConfig = await getSystemConfig([
    'EMAIL_LOGO_URL',
    'EMAIL_SUPPORT',
    'EMAIL_COMPANY_ADDRESS',
    'EMAIL_FROM',
  ]);

  const emailMessage = {
    ...options,
    from: systemConfig.EMAIL_FROM,
    context: {
      ...options.context,
      apiUrl: process.env.API_BASE_URL || '',
      appUrl: process.env.APP_BASE_URL || '',
      logoUrl: systemConfig.EMAIL_LOGO_URL,
      supportEmail: systemConfig.EMAIL_SUPPORT,
      companyAddress: systemConfig.EMAIL_COMPANY_ADDRESS,
    },
  };

  const email = new EmailController();
  const messageId = await email.sendMessage(emailMessage);
  return messageId;
};
