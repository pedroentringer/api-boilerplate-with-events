import type {
  AutomationCondition,
  Chat,
  ChatMessage,
  Company,
  CompanySubsidiary,
  Webhooks,
  WebhookType,
} from '@prisma/client';

interface BaseContext {
  company: Company;
  subsidiary: CompanySubsidiary;
}

type WebhookEventMessageReceived = {
  type: typeof WebhookType.MESSAGE_RECEIVED;
  context: BaseContext & {
    chat: Chat;
    message: ChatMessage;
  };
};

type WebhookEventMessageReply = {
  type: typeof WebhookType.MESSAGE_REPLY;
  context: BaseContext & {
    chat: Chat;
    message: ChatMessage;
  };
};

type WebhookEventMenuCreated = {
  type: typeof WebhookType.MENU_CREATED;
  context: BaseContext;
};

type WebhookEventMenuUpdated = {
  type: typeof WebhookType.MENU_UPDATED;
  context: BaseContext;
};

type WebhookEventMenuAiTrained = {
  type: typeof WebhookType.MENU_AI_TRAINED;
  context: BaseContext;
};

type WebhookEventOrderCreated = {
  type: typeof WebhookType.ORDER_CREATED;
  context: BaseContext;
};

type WebhookEventOrderUpdated = {
  type: typeof WebhookType.ORDER_UPDATED;
  context: BaseContext;
};

type WebhookEventOrderCanceled = {
  type: typeof WebhookType.ORDER_CANCELED;
  context: BaseContext;
};

type WebhookEvent =
  | WebhookEventMessageReceived
  | WebhookEventMessageReply
  | WebhookEventMenuCreated
  | WebhookEventMenuUpdated
  | WebhookEventMenuAiTrained
  | WebhookEventOrderCreated
  | WebhookEventOrderUpdated
  | WebhookEventOrderCanceled;

export default WebhookEvent;

export type WebhookJobData = WebhookEvent & {
  webhook: Webhooks & { automationConditions: AutomationCondition[] };
};

export type WebhookResult = {
  hasMatch: boolean;
  hasAutomationConditions: boolean;
  api?: string | null;
  email?: string | null;
  sms?: string | null;
  whatsapp?: string | null;
  extension?: string | null;
};
