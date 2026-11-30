import { formatCurrency } from "@/shared/utils/currency";
import type { CustomerBillingPlan } from "../types/customer.types";

export const BILLING_TYPE_LABELS: Record<string, string> = {
  MONTHLY: "Mensalidade",
  PACKAGE: "Pacote",
  SINGLE: "Sessão avulsa",
};

/** Ex.: "R$ 300,00 / mês · 4 sessões" ou "R$ 70,00 / sessão". */
export function describeBillingPlan(plan: CustomerBillingPlan) {
  const amount = formatCurrency(plan.amount);
  const sessions = plan.occurrences_per_month
    ? ` · ${plan.occurrences_per_month} ${plan.occurrences_per_month === 1 ? "sessão" : "sessões"}`
    : "";

  if (plan.amount_mode === "PER_OCCURRENCE") {
    return `${amount} / sessão${sessions}`;
  }

  if (plan.type === "PACKAGE") {
    return `${amount} o pacote${sessions}`;
  }

  return `${amount} / mês${sessions}`;
}
