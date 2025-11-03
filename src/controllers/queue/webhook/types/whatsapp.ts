import { WebhookJobData } from '../WebhookContextTypes';
import { sendWhatsappMessage } from '@/controllers/whatsapp';
import { WhatsappSendMessageOptions } from '@/controllers/whatsapp/whatsapp.models';
import { TEMPLATE_BY_WEBHOOK } from './templatesByType';

type Params = Pick<WhatsappSendMessageOptions, 'to' | 'template'> & {
  context: WebhookJobData['context'];
};

export const executeWebhookWhatsapp = async (data: WebhookJobData) => {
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

  const email = await sendWhatsappMessage(params);

  return email;
};
