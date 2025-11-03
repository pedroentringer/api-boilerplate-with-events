import createError from '@fastify/error';
import { z } from 'zod';

const createErrorWithDocs = (code: string, message: string, statusCode: number) => ({
  error: createError(code, message, statusCode),
  zodSchema: z
    .object({
      code: z.string().default(code).describe(code),
      message: z.string().default(message).describe(message),
      statusCode: z.number().default(statusCode).describe(`${statusCode}`),
    })
    .describe(code),
});

const createNotFound = (entity: string) => {
  const formattedEntity = entity.replace(/ /g, '_').toUpperCase();
  return createErrorWithDocs(`${formattedEntity}_NOT_FOUND`, `${entity} not found`, 500);
};

export const { error: InvalidPaymentMethod, zodSchema: InvalidPaymentMethodZodSchema } = createErrorWithDocs(
  'INVALID_PAYMENT_METHOD',
  'Invalid payment method',
  500,
);

export const { error: PaymentMethodNotAvailable, zodSchema: PaymentMethodNotAvailableZodSchema } =
  createErrorWithDocs('PAYMENT_METHOD_NOT_AVAILABLE', 'Payment method not available', 500);

export const { error: DocumentRequiredForBrazilianCard, zodSchema: DocumentRequiredForBrazilianCardZodSchema } =
  createErrorWithDocs(
    'DOCUMENT_REQUIRED_FOR_BRAZILIAN_CARD',
    'Document is required for Brazilian credit card payments',
    500,
  );

export const { error: MissingCreditCard, zodSchema: MissingCreditCardZodSchema } = createErrorWithDocs(
  'MISSING_CREDIT_CARD',
  'Credit card info is missing',
  501,
);

export const { error: InvalidDocumentType, zodSchema: InvalidDocumentTypeZodSchema } = createErrorWithDocs(
  'INVALID_DOCUMENT_TYPE',
  'Document can be "cpf" or "cnpj"',
  502,
);

export const { error: InvalidPassword, zodSchema: InvalidPasswordZodSchema } = createErrorWithDocs(
  'INVALID_PASSWORD',
  'Invalid password',
  402,
);

export const { error: UserAlreadyRegistered, zodSchema: UserAlreadyRegisteredZodSchema } = createErrorWithDocs(
  'USER_ALREADY_REGISTERED',
  'User already registered',
  402,
);

export const { error: TaxAlreadyRegistered, zodSchema: TaxAlreadyRegisteredZodSchema } = createErrorWithDocs(
  'TAX_ALREADY_REGISTERED',
  'Tax already registered',
  402,
);

export const { error: InstallmentAlreadyRegistered, zodSchema: InstallmentAlreadyRegisteredZodSchema } =
  createErrorWithDocs('INSTALLMENT_ALREADY_REGISTERED', 'Installment already registered', 402);

export const { error: InstallmentDuplicated, zodSchema: InstallmentDuplicatedZodSchema } = createErrorWithDocs(
  'INSTALLMENT_DUPLICATED',
  'Installment duplicated',
  422,
);

export const { error: ResponsibleUserAlreadyRegistered, zodSchema: ResponsibleUserRegisteredZodSchema } =
  createErrorWithDocs('RESPONSIBLE_USER_ALREADY_REGISTERED', 'Responsible user already registered', 402);

export const {
  error: UserAffiliationConfigAlreadyRegistered,
  zodSchema: UserAffiliationConfigAlreadyRegisteredZodSchema,
} = createErrorWithDocs(
  'USER_AFFILIATION_CONFIG_ALREADY_REGISTERED',
  'User Affiliation Config already registered',
  402,
);

export const { error: VerificationCodeAlreadyUsed, zodSchema: VerificationCodeAlreadyUsedZodSchema } =
  createErrorWithDocs('VERIFICATION_CODE_ALREADY_USED', 'Verification code is already used', 402);

export const { error: VerificationCodeExpired, zodSchema: VerificationCodeExpiredZodSchema } = createErrorWithDocs(
  'VERIFICATION_CODE_EXPIRED',
  'Verification code is expired',
  402,
);

export const { error: VerificationCodeInvalid, zodSchema: VerificationCodeInvalidZodSchema } = createErrorWithDocs(
  'VERIFICATION_CODE_INVALID',
  'Verification code is invalid',
  402,
);

export const { error: PermissionDenied, zodSchema: PermissionDeniedZodSchema } = createErrorWithDocs(
  'PERMISSION_DENIED',
  'Permission denied',
  401,
);

export const { error: ApiTokenIsMissing, zodSchema: ApiTokenIsMissingZodSchema } = createErrorWithDocs(
  'API_TOKEN_IS_MISSING',
  'API Token is missing',
  401,
);

export const { error: UserNotInCompany, zodSchema: UserNotInCompanyZodSchema } = createErrorWithDocs(
  'USER_NOT_IN_COMPANY',
  'User not in company',
  401,
);

export const { error: UserNotIsEmployee, zodSchema: UserNotIsEmployeeZodSchema } = createErrorWithDocs(
  'USER_NOT_IS_EMPLOYEE',
  'User not is employee',
  401,
);

export const { error: ApiTokenIsInvalid, zodSchema: ApiTokenIsInvalidZodSchema } = createErrorWithDocs(
  'API_TOKEN_IS_INVALID',
  'API Token is invalid',
  402,
);

export const { error: ApiTokenIsDeactivated, zodSchema: ApiTokenIsDeactivatedZodSchema } = createErrorWithDocs(
  'API_TOKEN_IS_DEACTIVATED',
  'API Token is deactivated',
  403,
);

export const { error: UserAccountIsDeactivated, zodSchema: UserAccountIsDeactivatedZodSchema } =
  createErrorWithDocs('USER_ACCOUNT_IS_DEACTIVATED', 'User account is deactivated', 403);

export const { error: TransactionCantBeAnticipated, zodSchema: TransactionCantBeAnticipatedZodSchema } =
  createErrorWithDocs('TRANSACTION_CANT_BE_ANTICIPATED', "Transaction can't be anticipated", 500);

export const { error: WebhookNotFound, zodSchema: WebhookNotFoundZodSchema } = createNotFound('Webhook');
export const { error: TokenNotFound, zodSchema: TokenNotFoundZodSchema } = createNotFound('Token');
export const { error: CustomerNotFound, zodSchema: CustomerNotFoundZodSchema } = createNotFound('Customer');
export const { error: CardNotFound, zodSchema: CardNotFoundZodSchema } = createNotFound('Card');
export const { error: PostalCodeNotFound, zodSchema: PostalCodeNotFoundZodSchema } = createNotFound('PostalCode');
export const { error: UserNotFound, zodSchema: UserNotFoundZodSchema } = createNotFound('User');
export const { error: CommercialGroupFound, zodSchema: CommercialGroupNotFoundZodSchema } =
  createNotFound('CommercialGroup');
export const { error: InstallmentNotFound, zodSchema: InstallmentNotFoundZodSchema } =
  createNotFound('Installment');
export const { error: TaxNotFound, zodSchema: TaxNotFoundZodSchema } = createNotFound('Tax');
export const { error: CompanyNotFound, zodSchema: CompanyNotFoundZodSchema } = createNotFound('Company');
export const { error: FileNotFound, zodSchema: FileNotFoundZodSchema } = createNotFound('File');
export const { error: UserRefreshPasswordTokenNotFound, zodSchema: UserRefreshPasswordTokenNotFoundZodSchema } =
  createNotFound('UserRefreshPasswordToken');
export const { error: LinkNotFound, zodSchema: LinkNotFoundZodSchema } = createNotFound('Link');
export const { error: CreditCardNotFound, zodSchema: CreditCardNotFoundZodSchema } = createNotFound('CreditCard');
export const { error: QRCodeNotFound, zodSchema: QRCodeNotFoundZodSchema } = createNotFound('QRCode');
export const { error: ExchangeNotFound, zodSchema: ExchangeNotFoundZodSchema } = createNotFound('Exchange');
export const { error: CountryNotFound, zodSchema: CountryNotFoundZodSchema } = createNotFound('Country');
export const { error: CurrencyNotFound, zodSchema: CurrencyNotFoundZodSchema } = createNotFound('Currency');
export const { error: AppInfoNotFound, zodSchema: AppInfoNotFoundZodSchema } = createNotFound('AppInfo');
export const { error: UserBankAccountNotFound, zodSchema: UserBankAccountNotFoundZodSchema } =
  createNotFound('UserBankAccount');
export const { error: VerificationCodeNotFound, zodSchema: VerificationCodeNotFoundZodSchema } =
  createNotFound('Verification code');
export const { error: TransactionNotFound, zodSchema: TransactionNotFoundZodSchema } =
  createNotFound('Transaction');
export const { error: AddressNotFound, zodSchema: AddressNotFoundZodSchema } = createNotFound('Address');
export const { error: WalletNotFound, zodSchema: WalletNotFoundZodSchema } = createNotFound('Wallet');
export const { error: InvitationNotFound, zodSchema: InvitationNotFoundZodSchema } = createNotFound('Invitation');
export const { error: LinkRecurrenceNotFount, zodSchema: LinkRecurrenceNotFountZodSchema } =
  createNotFound('LinkRecurrence');

export const { error: PaymentMethodNotFound, zodSchema: PaymentMethodNotFoundZodSchema } =
  createNotFound('PaymentMethod');

export const { error: RequiredCustomerAddress, zodSchema: RequiredCustomerAddressZodSchema } = createErrorWithDocs(
  'REQUIRED_CUSTOMER_ADDRESS',
  'Required customer address',
  400,
);

export const { error: InvitationAlreadyUsed, zodSchema: InvitationAlreadyUsedZodSchema } = createErrorWithDocs(
  'INVITATION_ALREADY_USED',
  'Invitation already used',
  500,
);

export const { error: InvitationExpired, zodSchema: InvitationExpiredZodSchema } = createErrorWithDocs(
  'INVITATION_EXPIRED',
  'Invitation expired',
  500,
);

export const { error: UserCurrencyAlreadyExist, zodSchema: UserCurrencyAlreadyExistZodSchema } =
  createErrorWithDocs('USER_CURRENCY_ALREADY_EXIST', 'User currency already exist', 500);

export const { error: UserAffiliationConfigNotFound, zodSchema: userAffiliationConfigNotFoundZodSchema } =
  createNotFound('userAffiliationConfig');

export const { error: PaymentGatewayFailed, zodSchema: PaymentGatewayFailedZodSchema } = createErrorWithDocs(
  'PAYMENT_GATEWAY_FAILED',
  'Payment gateway failed',
  500,
);

export const { error: QRCodeValueNotInformed, zodSchema: QRCodeValueNotInformedZodSchema } = createErrorWithDocs(
  'QRCODE_VALUE_NOT_INFORMED',
  'QRcode value not informed',
  500,
);

export const { error: WalletCurrencyNotInformed, zodSchema: WalletCurrencyNotInformedZodSchema } =
  createErrorWithDocs('WALLET_CURRENCY_NOT_INFORMED', 'Wallet currency must be provided', 500);

export const { error: TransactionExpired, zodSchema: TransactionExpiredZodSchema } = createErrorWithDocs(
  'TRANSACTION_EXPIRED',
  'Transaction expired',
  500,
);

export const { error: NotFoundAffiliateConfig, zodSchema: NotFoundAffiliateConfigZodSchema } = createErrorWithDocs(
  'NOT_FOUND_AFFILIATE_CONFIG',
  'Not found affiliate config',
  500,
);

export const { error: InvalidTransactionType, zodSchema: InvalidTransactionTypeZodSchema } = createErrorWithDocs(
  'INVALID_TRANSACTION_TYPE',
  'Invalid transaction type for this operation',
  502,
);

export const { error: InvalidProductCurrency, zodSchema: InvalidProductCurrencyZodSchema } = createErrorWithDocs(
  'INVALID_PRODUCT_CURRENCY',
  'Invalid currency for product',
  500,
);

export const { error: InvalidPaymentCurrency, zodSchema: InvalidPaymentCurrencyZodSchema } = createErrorWithDocs(
  'INVALID_PAYMENT_CURRENCY',
  'Invalid currency for payment',
  500,
);

export const { error: InvalidWalletCurrency, zodSchema: InvalidWalletCurrencyZodSchema } = createErrorWithDocs(
  'INVALID_WALLET_CURRENCY',
  'Invalid currency for wallet',
  500,
);

export const { error: InvalidTransactionStatusForRefund, zodSchema: InvalidTransactionStatusForRefundZodSchema } =
  createErrorWithDocs(
    'INVALID_TRANSACTION_STATUS_FOR_REFUND',
    'Transaction must be in PAID status for refund',
    500,
  );

export const {
  error: RefundNotAllowedForSettledTransaction,
  zodSchema: RefundNotAllowedForSettledTransactionZodSchema,
} = createErrorWithDocs(
  'REFUND_NOT_ALLOWED_FOR_SETTLED_TRANSACTION',
  'Refund not allowed for settled transaction',
  500,
);

export const { error: MissingAcquirerReference, zodSchema: MissingAcquirerReferenceZodSchema } =
  createErrorWithDocs('MISSING_ACQUIRER_REFERENCE', 'Transaction missing acquirer reference', 500);

export const { error: RefundFailed, zodSchema: RefundFailedZodSchema } = createErrorWithDocs(
  'REFUND_FAILED',
  'Transaction refund failed',
  500,
);

export const { error: PaymentNotFound, zodSchema: PaymentNotFoundZodSchema } = createNotFound('Payment');

export const { error: LinkWithPendingPayment, zodSchema: LinkWithPendingPaymentZodSchema } = createErrorWithDocs(
  'LINK_WITH_PENDING_PAYMENT',
  'Link with pending payment',
  503,
);

export const {
  error: TransactionLiquidationStatusInvalid,
  zodSchema: TransactionLiquidationStatusInvalidZodSchema,
} = createErrorWithDocs(
  'TRANSACTION_LIQUIDATION_STATUS_INVALID',
  'Invalid transaction liquidation status for this operation',
  504,
);

export const { error: UserRefreshPasswordTokenExpired, zodSchema: UserRefreshPasswordTokenExpiredZodSchema } =
  createErrorWithDocs('USER_REFRESH_PASSWORD_TOKEN_EXPIRED', 'User Refresh password token expired', 500);

export const { error: RateLimitException, zodSchema: RateLimitExceptionZodSchema } = createErrorWithDocs(
  'RATE_LIMIT_EXCEPTION',
  'Rate limit exception',
  429,
);

export const { error: InvalidParams, zodSchema: InvalidParamsZodSchema } = createErrorWithDocs(
  'INVALID_PARAMS',
  'Invalid parameters provided',
  500,
);

export const { error: InvalidAcquirer, zodSchema: InvalidAcquirerZodSchema } = createErrorWithDocs(
  'INVALID_ACQUIRER',
  'Invalid acquirer provided',
  400,
);

export const { error: ReferenceAlreadyExists, zodSchema: ReferenceAlreadyExistsZodSchema } = createErrorWithDocs(
  'REFERENCE_ALREADY_EXISTS',
  'Reference already exists',
  400,
);

export const { error: FeatureTemporarilyDisabled, zodSchema: FeatureTemporarilyDisabledZodSchema } =
  createErrorWithDocs(
    'FEATURE_TEMPORARILY_DISABLED',
    'Feature temporarily disabled. Please contact support.',
    400,
  );

export const { error: PaymentReferenceAlreadyExists, zodSchema: PaymentReferenceAlreadyExistsZodSchema } =
  createErrorWithDocs('PAYMENT_REFERENCE_ALREADY_EXISTS', 'Payment reference already exists', 400);

export const { error: BusinessSectorNotFound, zodSchema: BusinessSectorNotFoundZodSchema } =
  createNotFound('BusinessSector');
