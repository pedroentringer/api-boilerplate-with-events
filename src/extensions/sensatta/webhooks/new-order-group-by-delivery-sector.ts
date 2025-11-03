import { WebhookType } from '@prisma/client';

const webhookEvent = WebhookType.ORDER_CREATED;

const conditions = [];

const handler = async () => {};

export { webhookEvent, conditions, handler };
