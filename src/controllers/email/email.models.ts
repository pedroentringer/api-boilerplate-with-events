import { Attachment } from 'nodemailer/lib/mailer';

export type EmailSendMessageOptions = {
  template: {
    name?: string;
    search?: {
      id: number;
      subsidiaryId: number;
    };
  };
  html?: string;
  language?: string;
  from: string;
  to: string;
  subject: string;
  context: object;
  attachments?: Attachment[];
};

export type SendEmailMessageProps = Omit<EmailSendMessageOptions, 'from'>;
