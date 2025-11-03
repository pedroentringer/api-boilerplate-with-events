import { renderNotificationTemplate } from '@/utils/notificationTemplates';
import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';
import { SMSSendMessageOptions } from './sms.models';

export default class SMSController {
  private client: SNSClient;

  constructor() {
    this.client = new SNSClient({ region: process.env.AWS_REGION });
  }

  async sendMessage(options: SMSSendMessageOptions): Promise<string> {
    const message = await renderNotificationTemplate({
      ...options,
      template: { ...options.template, type: 'SMS' },
    });

    const params = {
      Message: message,
      PhoneNumber: options.to,
    };

    const data = await this.client.send(new PublishCommand(params));

    return data.MessageId ?? '';
  }
}
