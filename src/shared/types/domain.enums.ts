/** Mensalidade (MONTHLY) foi descontinuada: planos antigos viram pacote. */
export const BillingPlanType = {
  PACKAGE: "PACKAGE",
  SINGLE: "SINGLE",
} as const;

export type BillingPlanType =
  (typeof BillingPlanType)[keyof typeof BillingPlanType];

export const AmountMode = {
  TOTAL: "TOTAL",
  PER_OCCURRENCE: "PER_OCCURRENCE",
} as const;

export type AmountMode = (typeof AmountMode)[keyof typeof AmountMode];

export const PaymentStatus = {
  PENDING: "PENDING",
  PAID: "PAID",
  CANCELED: "CANCELED",
} as const;

export type PaymentStatus = (typeof PaymentStatus)[keyof typeof PaymentStatus];

export const PaymentMethod = {
  PIX: "PIX",
  CREDIT_CARD: "CREDIT_CARD",
  DEBIT_CARD: "DEBIT_CARD",
  BANK_TRANSFER: "BANK_TRANSFER",
  CASH: "CASH",
} as const;

export type PaymentMethod = (typeof PaymentMethod)[keyof typeof PaymentMethod];
