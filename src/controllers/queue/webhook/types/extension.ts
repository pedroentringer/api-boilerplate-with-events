import { WebhookJobData } from '../WebhookContextTypes';
import prisma from '@/databases/prisma';
import { webhookFunctions } from '@/extensions';
import { checkMatchForAllTargets } from '@/utils/getTargetWithAutomation';

export const executeWebhookExtension = async (data: WebhookJobData) => {
  const extensionsBySubsidiary = await prisma.extensionBySubsidiary.findMany({
    where: {
      id: data.context.subsidiary.id,
    },
    include: {
      extension: true,
    },
  });

  for (const extensionBySubsidiary of extensionsBySubsidiary) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const jsFunctions = (webhookFunctions as any)[extensionBySubsidiary.extension.slug];

    if (!jsFunctions) {
      continue;
    }

    for (const webhookFunctionName of Object.keys(jsFunctions)) {
      try {
        const webhookFunction = jsFunctions[webhookFunctionName];

        let functionHasMatch = data.webhook.type === webhookFunction.webhookEvent;

        if (functionHasMatch && webhookFunction.conditions && webhookFunction.conditions.length > 0) {
          functionHasMatch = checkMatchForAllTargets(data.context, webhookFunction.conditions);
        }

        if (functionHasMatch) {
          const result = await webhookFunction.handler({
            prisma,
            extensionId: extensionBySubsidiary.id,
            extensionExternalId: extensionBySubsidiary.externalId,
            extensionConfig: extensionBySubsidiary.config,
            ...data,
          });

          return result;
        }
      } catch (err) {
        console.log(err);
      }
    }
  }
};
