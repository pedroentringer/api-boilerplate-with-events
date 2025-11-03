export type SMSSendMessageOptions = {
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
