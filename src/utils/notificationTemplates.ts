import prisma from '@/databases/prisma';
import { Template } from '@prisma/client';
import handlebars from 'handlebars';
import { NotificationsOptions } from '@/controllers/notifications/notifications.models';

const getTemplate = async ({ template, language }: Pick<NotificationsOptions, 'template' | 'language'>) => {
  if (!template.name && !template.search) {
    throw new Error('invalid_email_filter_params', { cause: template });
  }

  const templateContent = await prisma.template.findFirstOrThrow({
    where: template.search
      ? {
          type: template.type,
          id: template.search.id,
          companySubsidiaryId: template.search.subsidiaryId,
          language,
        }
      : {
          type: template.type,
          name: template.name,
          companySubsidiaryId: null,
          language,
        },
  });

  return templateContent;
};

const parseTemplate = async (template: Template, context: object) => {
  try {
    const hbsTemplate = handlebars.compile(template.content);

    const message = hbsTemplate(context);

    return message || template.content;
  } catch (err) {
    return template.content;
  }
};

export const renderNotificationTemplate = async ({
  template,
  language,
  context,
}: Pick<NotificationsOptions, 'template' | 'language' | 'context'>) => {
  const templateContent = await getTemplate({ template, language });
  const message = await parseTemplate(templateContent, context);
  return message;
};
