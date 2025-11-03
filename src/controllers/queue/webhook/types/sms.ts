import { WebhookJobData } from '../WebhookContextTypes';
import { SMSSendMessageOptions } from '@/controllers/sms/sms.models';
import { sendSMSMessage } from '@/controllers/sms';

import { TEMPLATE_BY_WEBHOOK } from './templatesByType';

type Params = Pick<SMSSendMessageOptions, 'to' | 'template'> & {
  context: WebhookJobData['context'];
};

export const executeWebhookSMS = async (data: WebhookJobData) => {
  //const emailSendTo = data.webhook.whatsappSendToClient ? data.order.customer.phone : data.webhook.whatsappSendTo;
  const emailSendTo = data.webhook.whatsappSendTo;

  if (!emailSendTo) {
    return 'no_number_to_send';
  }

  const params: Params = {
    to: emailSendTo,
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

  const email = await sendSMSMessage(params);

  return email;
};
