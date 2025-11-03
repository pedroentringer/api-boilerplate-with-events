import { WebhookJobData } from '../WebhookContextTypes';
import { sendEmailMessage } from '@/controllers/email';
import { EmailSendMessageOptions } from '@/controllers/email/email.models';

import { TEMPLATE_BY_WEBHOOK } from './templatesByType';

type Params = Pick<EmailSendMessageOptions, 'to' | 'subject' | 'template'> & {
  context: WebhookJobData['context'];
};

export const executeWebhookEmail = async (data: WebhookJobData) => {
  //const emailSendTo = data.webhook.emailSendToClient ? data.order.customer.email : data.webhook.emailSendTo;
  const emailSendTo = data.webhook.emailSendTo;

  if (!emailSendTo) {
    return 'no_email_to_send';
  }

  const params: Params = {
    to: emailSendTo,
    subject: data.webhook.emailSubject || '',
    context: data.context,
    template: data.webhook.emailNotificationTemplateId
      ? {
          search: {
            id: data.webhook.emailNotificationTemplateId,
            subsidiaryId: data.context.subsidiary.id,
          },
        }
      : { name: TEMPLATE_BY_WEBHOOK[data.type] },
  };

  const email = await sendEmailMessage(params);

  return email;
};
