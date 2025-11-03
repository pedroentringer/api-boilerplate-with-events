import { sendEmailMessage } from '../../email';
import { SendEmailMessageProps } from '../../email/email.models';
import { sendNotification } from '../../notifications';
import { NotificationsOptions } from '../../notifications/notifications.models';
import { sendSMSMessage } from '../../sms';
import { SMSSendMessageOptions } from '../../sms/sms.models';
import { sendWhatsappMessage } from '../../whatsapp';
import { WhatsappSendMessageOptions } from '../../whatsapp/whatsapp.models';
import { QueueController } from '../QueueController';

export class NotificationController extends QueueController {
  private emailQueue: QueueController;
  private smsQueue: QueueController;
  private whatsappQueue: QueueController;

  constructor() {
    super('notification');
    this.emailQueue = new QueueController('notification-email');
    this.smsQueue = new QueueController('notification-sms');
    this.whatsappQueue = new QueueController('notification-whatsapp');

    this.initializeWorkers();
  }

  private initializeWorkers() {
    this.createWorker<NotificationsOptions, void>(async (job) => {
      await sendNotification(job.data);
    });

    this.emailQueue.createWorker<SendEmailMessageProps, string>(async (job) => await sendEmailMessage(job.data));

    this.smsQueue.createWorker<SMSSendMessageOptions, string>(async (job) => await sendSMSMessage(job.data));

    this.whatsappQueue.createWorker<WhatsappSendMessageOptions, string>(
      async (job) => await sendWhatsappMessage(job.data),
    );
  }

  public async addNotificationJob(options: NotificationsOptions) {
    return await this.addJob('send-notification', options);
  }

  public async addNotificationEmailJob(options: SendEmailMessageProps) {
    return await this.emailQueue.addJob('send-email', options);
  }

  public async addNotificationSMSJob(options: SMSSendMessageOptions) {
    return await this.smsQueue.addJob('send-sms', options);
  }

  public async addNotificationWhatsappJob(options: WhatsappSendMessageOptions) {
    return await this.whatsappQueue.addJob('send-whatsapp', options);
  }

  public getAllQueues() {
    return [this.getQueue(), this.emailQueue.getQueue(), this.smsQueue.getQueue(), this.whatsappQueue.getQueue()];
  }
}
