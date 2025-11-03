import { renderNotificationTemplate } from '@/utils/notificationTemplates';
import nodemailer from 'nodemailer';
import * as aws from '@aws-sdk/client-ses';
import SESTransport from 'nodemailer/lib/ses-transport';
import { EmailSendMessageOptions } from './email.models';

export default class EmailController {
  private transporter: nodemailer.Transporter<SESTransport.SentMessageInfo>;

  constructor() {
    const ses = new aws.SES({
      apiVersion: '2010-12-01',
      region: process.env.AWS_REGION,
    });

    this.transporter = nodemailer.createTransport({
      SES: { ses, aws },
      sendingRate: 1,
    });
  }

  async sendMessage(options: EmailSendMessageOptions): Promise<string> {
    const message = await renderNotificationTemplate({
      ...options,
      template: { ...options.template, type: 'EMAIL' },
    });

    return new Promise((resolve, reject) => {
      this.transporter.sendMail(
        {
          from: options.from,
          to: options.to,
          html: message,
          subject: options.subject,
          attachments: options.attachments,
        },
        function (err, info) {
          if (err) {
            return reject(err);
          } else {
            return resolve(info.messageId);
          }
        },
      );
    });
  }
}
