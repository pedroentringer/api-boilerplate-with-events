import { TemplateType } from '@prisma/client';

export type NotificationsOptions = {
  template: {
    type: TemplateType;
    name?: string;
    search?: {
      id: number;
      subsidiaryId: number;
    };
  };
  language?: string;
  email?: string | null;
  phone?: string | null;
  subject: string;
  context: object;
  label?: string;
};
