import { schemaWithAuth } from '@/hoc/withAuth';
import { z } from 'zod';

const country = z.object({
  id: z.number(),
  code: z.string(),
  fullName: z.string(),
});

const userBankAccount = z.object({
  id: z.number(),

  country: country.nullable().optional(),
  origin: z.string(),

  bankName: z.string(),
  holderName: z.string(),

  ag: z.string().nullable().optional(),
  account: z.string().nullable().optional(),
  accountDigit: z.string().nullable().optional(),
  pix: z.string().nullable().optional(),

  wireTransferRoutingNumber: z.string().nullable().optional(),
  electronicRoutingNumber: z.string().nullable().optional(),
  zelle: z.string().nullable().optional(),

  createdAt: z.date(),
  updatedAt: z.date(),
});

const requiredFieldByCountry: {
  [key: string]: {
    name: keyof z.infer<typeof body>;
    required: boolean;
  }[];
} = {
  USA: [{ name: 'wireTransferRoutingNumber', required: true }],
  BRA: [
    { name: 'ag', required: true },
    { name: 'account', required: true },
    { name: 'accountDigit', required: true },
  ],
};

export const body = z
  .object({
    bankName: z.string().min(1),
    holderName: z.string().min(1),
    countryCode: z.string(),

    ag: z.string().optional(),
    account: z.string().optional(),
    accountDigit: z.string().optional(),
    pix: z.string().optional(),

    wireTransferRoutingNumber: z.string().optional(),
    electronicRoutingNumber: z.string().optional(),
    zelle: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    const requiredField = requiredFieldByCountry[data.countryCode];
    requiredField.forEach((field) => {
      if (field.required && !data[field.name])
        ctx.addIssue({
          path: [field.name],
          message: 'required',
          code: z.ZodIssueCode.custom,
        });
    });
  });

const response_200 = userBankAccount.describe('User bank account created');

export const createSchema = {
  ...schemaWithAuth,
  body,
  summary: 'Create',
  description: 'Create user bank accounts',
  tags: ['Users / Bank Accounts'],
  operationId: 'users-bank-accounts-create',
  response: {
    200: response_200,
  },
};
