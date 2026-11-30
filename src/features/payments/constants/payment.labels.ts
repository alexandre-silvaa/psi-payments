import { format } from "date-fns";
import type { PaymentDisplayStatus, PaymentRow } from "../types/payment.types";

export const PAYMENT_STATUS_LABELS: Record<PaymentDisplayStatus, string> = {
  PENDING: "Pendente",
  OVERDUE: "Atrasado",
  PAID: "Pago",
  CANCELED: "Cancelado",
};

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  PIX: "PIX",
  CREDIT_CARD: "Cartão de crédito",
  DEBIT_CARD: "Cartão de débito",
  BANK_TRANSFER: "Transferência",
  CASH: "Dinheiro",
};

/** Data local no formato do banco (YYYY-MM-DD). */
export function todayISODate() {
  return format(new Date(), "yyyy-MM-dd");
}

export function getPaymentDisplayStatus(
  payment: Pick<PaymentRow, "status" | "due_date">,
  today = todayISODate(),
): PaymentDisplayStatus {
  if (payment.status === "PAID") return "PAID";
  if (payment.status === "CANCELED") return "CANCELED";
  return payment.due_date < today ? "OVERDUE" : "PENDING";
}
