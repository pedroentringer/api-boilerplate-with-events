export type WhatsappConfig = {
  notificationUrl: string;
  instanceName: string;
  apiKey: string;
};

export type WhatsappSendMessageOptions = {
  template: {
    name?: string;
    search?: {
      id: number;
      subsidiaryId: number;
    };
  };
  language?: string;
  to: string;
  context: object;
};
