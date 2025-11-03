import { WebhookJobData } from '../WebhookContextTypes';
import axios from 'axios';
import * as webhookFunctions from '../WebhookFunctions';

export const executeWebhookAPI = async (data: WebhookJobData) => {
  if (!data.webhook.urlToIntegrate) {
    throw new Error('no_url');
  }

  let observation = 'ok_default_layout';

  let payloadToSend = {
    ...data,
    variables: data.webhook.variables,
    webhook: {},
    integration: {},
  };

  if (data.webhook.convertPayloadToSend && data.webhook.jsToConvertPayload) {
    try {
      const func = new Function(
        'job',
        'getChatById',
        'getChatMessagesByChatId',
        'getChatMessageById',
        'getUserById',
        'getUserByEmail',
        data.webhook.jsToConvertPayload,
      );

      payloadToSend = func(
        payloadToSend,
        (id: number) => webhookFunctions.getChatById({ id, subsidiaryId: data.context.subsidiary.id }),
        (id: number) => webhookFunctions.getChatMessagesByChatId({ id, subsidiaryId: data.context.subsidiary.id }),
        (id: number) => webhookFunctions.getChatMessageById({ id, subsidiaryId: data.context.subsidiary.id }),
        (id: number) => webhookFunctions.getUserById({ id, subsidiaryId: data.context.subsidiary.id }),
        (email: string) => webhookFunctions.getUserByEmail({ email, subsidiaryId: data.context.subsidiary.id }),
      );

      observation = 'ok_custom_layout';
    } catch (err) {
      throw new Error('custom_layout_failed', { cause: err });
    }
  }

  await axios.post(data.webhook.urlToIntegrate, payloadToSend, {
    headers: data.webhook.headersToSendPayload as object,
  });

  return observation;
};
