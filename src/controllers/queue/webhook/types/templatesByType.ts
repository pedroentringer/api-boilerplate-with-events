import { WebhookType } from '@prisma/client';
import WebhookEvent from '../WebhookContextTypes';

export const TEMPLATE_BY_WEBHOOK: Record<WebhookEvent['type'], string> = {
  [WebhookType.MESSAGE_RECEIVED]: 'message-received',
  [WebhookType.MESSAGE_REPLY]: 'message-reply',
  [WebhookType.MENU_UPDATED]: 'menu-updated',
  [WebhookType.MENU_CREATED]: 'menu-created',
  [WebhookType.MENU_AI_TRAINED]: 'menu-ai-trained',
  [WebhookType.ORDER_CANCELED]: 'order-canceled',
  [WebhookType.ORDER_UPDATED]: 'order-updated',
  [WebhookType.ORDER_CREATED]: 'order-created',
};
