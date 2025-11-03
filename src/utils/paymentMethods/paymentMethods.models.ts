import { PaymentMethod } from '@prisma/client';
import { z } from 'zod';

export const initialPaymentMethod = PaymentMethod.PIX;
export const paymentMethodSchema = z.enum([PaymentMethod.PIX, PaymentMethod.BOLETO, PaymentMethod.CREDIT_CARD]);

export type GetAvailablePaymentMethodsByUser = {
  userId: number;
  onlyFixedValuePerUnit?: boolean;
  onlyRecurringPaymentMethods?: boolean;
};
