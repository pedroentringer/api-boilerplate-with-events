import parsePhoneNumberFromString from 'libphonenumber-js';
import { z } from 'zod';

export const phoneSchema = z
  .string()
  .refine(
    (value) => {
      const phone = parsePhoneNumberFromString(value);
      return phone?.isValid();
    },
    {
      message: 'Invalid phone number. The number must include country code and area code. Example: +5511999999999',
    },
  )
  .nullable()
  .optional();

export const validatePhone = (phone: string | null | undefined): boolean => {
  if (!phone) return true;
  const parsedPhone = parsePhoneNumberFromString(phone);
  return parsedPhone?.isValid() ?? false;
};
