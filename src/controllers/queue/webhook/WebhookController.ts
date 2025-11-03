import { QueueController } from '../QueueController';
import prisma from '@/databases/prisma';
import WebhookEvent, { WebhookJobData, WebhookResult } from './WebhookContextTypes';
import { checkMatchForAllTargets } from '@/utils/getTargetWithAutomation';
import { executeWebhookAPI } from './types/api';
import { executeWebhookEmail } from './types/email';
import { executeWebhookSMS } from './types/sms';
import { executeWebhookWhatsapp } from './types/whatsapp';
import { executeWebhookExtension } from './types/extension';

export class WebhookController extends QueueController {
  private webhooksProcessor: QueueController;
  constructor() {
    super('webhooks-find');

    this.webhooksProcessor = new QueueController('webhooks-processor');
    this.initializeWorkers();
  }

  private initializeWorkers() {
    //execute each webhook
    this.webhooksProcessor.createWorker<WebhookJobData, WebhookResult>(async (job) => {
      const result: WebhookResult = {
        hasMatch: true,
        hasAutomationConditions: false,
        api: null,
        email: null,
        sms: null,
        whatsapp: null,
        extension: null,
      };

      if (job.data.webhook.automationConditions && job.data.webhook.automationConditions.length > 0) {
        result.hasAutomationConditions = true;
        result.hasMatch = checkMatchForAllTargets(job.data.context, job.data.webhook.automationConditions);
      }

      if (result.hasMatch) {
        return result;
      }

      if (job.data.webhook.sendAPI) {
        result.api = await executeWebhookAPI(job.data);
      }

      if (job.data.webhook.sendEmail) {
        result.email = await executeWebhookEmail(job.data);
      }

      if (job.data.webhook.sendSMS) {
        result.sms = await executeWebhookSMS(job.data);
      }

      if (job.data.webhook.sendWhatsapp) {
        result.whatsapp = await executeWebhookWhatsapp(job.data);
      }

      if (job.data.webhook.extensionBySubsidiaryId) {
        result.extension = await executeWebhookExtension(job.data);
      }

      return result;
    });

    //find webhooks by user and event
    this.createWorker<WebhookEvent, number>(async (job) => {
      const webhooks = await prisma.webhooks.findMany({
        where: {
          companySubsidiaryId: job.data.context.subsidiary.id,
          activated: true,
          type: job.data.type,
        },
      });

      for (const webhook of webhooks) {
        await this.webhooksProcessor.addJob('webhook-processor-event', {
          webhook,
          type: job.data.type,
          context: job.data.context,
        });
      }

      return webhooks.length;
    });
  }

  public async addEvent(options: WebhookEvent) {
    return await this.addJob('webhook-event', options);
  }
}
