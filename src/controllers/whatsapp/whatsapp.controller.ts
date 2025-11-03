import { renderNotificationTemplate } from '@/utils/notificationTemplates';
import axios from 'axios';
import { AxiosInstance } from 'axios';
import { WhatsappConfig, WhatsappSendMessageOptions } from './whatsapp.models';

export default class WhatsappController {
  private api: AxiosInstance;
  private instanceName: string;

  constructor({ notificationUrl, instanceName, apiKey }: WhatsappConfig) {
    this.instanceName = instanceName;
    this.api = axios.create({
      baseURL: `${notificationUrl}/message`,
      headers: {
        apiKey,
      },
      timeout: 7_000,
    });
  }

  async sendMessage(options: WhatsappSendMessageOptions): Promise<string> {
    const message = await renderNotificationTemplate({
      ...options,
      template: {
        ...options.template,
        type: 'WHATSAPP',
      },
    });

    const { data } = await this.api.post(`/sendText/${this.instanceName}`, {
      number: options.to,
      text: message,
    });

    return data.id;
  }
}
