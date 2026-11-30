import type { Tables, TablesUpdate } from "@/shared/@types/database.types";
import type { AmountMode, BillingPlanType } from "@/shared/types/domain.enums";

export type Customer = Tables<"customers">;
export type CustomerUpdate = TablesUpdate<"customers">;

export type CustomerBillingPlan = Pick<
  Tables<"billing_plans">,
  | "id"
  | "type"
  | "amount"
  | "amount_mode"
  | "occurrences_per_month"
  | "start_date"
  | "is_active"
>;

export type CustomerWithBillingPlan = Customer & {
  /** Plano de cobrança ativo (o mais recente), se houver. */
  billingPlan: CustomerBillingPlan | null;
};

export type CustomerOption = Pick<Customer, "id" | "name"> & {
  billingPlan: CustomerBillingPlan | null;
};

export type CustomerFilters = {
  search?: string;
  isActive?: boolean | "all";
  billingType?: BillingPlanType | "all";
};

export type SaveCustomerDTO = {
  name: string;
  email?: string | null;
  phone?: string | null;
  notes?: string | null;
  billingType: BillingPlanType;
  amount: number;
  amountMode: AmountMode;
  occurrencesPerMonth: number | null;
  /** YYYY-MM-DD — início do plano / primeiro vencimento. */
  startDate: string;
};
