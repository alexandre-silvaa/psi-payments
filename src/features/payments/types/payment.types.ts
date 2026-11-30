import type { Tables } from "@/shared/@types/database.types";
import type { PaymentMethod } from "@/shared/types/domain.enums";

export type PaymentRow = Tables<"payments">;

/**
 * Status exibido na interface. OVERDUE não existe no banco:
 * é derivado de PENDING + vencimento anterior a hoje.
 */
export type PaymentDisplayStatus = "PENDING" | "OVERDUE" | "PAID" | "CANCELED";

export type Payment = PaymentRow & {
  customer: { id: string; name: string } | null;
  displayStatus: PaymentDisplayStatus;
};

export type PaymentFilters = {
  search?: string;
  customerId?: string;
  status?: PaymentDisplayStatus | "all";
  /** YYYY-MM-DD, inclusivo. */
  dueFrom?: string;
  /** YYYY-MM-DD, inclusivo. */
  dueTo?: string;
};

export type SavePaymentDTO = {
  customerId: string;
  billingPlanId: string | null;
  amount: number;
  /** YYYY-MM-DD */
  dueDate: string;
  method: PaymentMethod | null;
  notes: string | null;
};

export type MarkAsPaidDTO = {
  /** YYYY-MM-DD */
  paidOn: string;
  method: PaymentMethod;
};

export type PaymentSummary = {
  receivedTotal: number;
  receivedCount: number;
  pendingTotal: number;
  pendingCount: number;
  overdueTotal: number;
  overdueCount: number;
};
