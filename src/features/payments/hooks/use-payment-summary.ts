import { endOfMonth, format, startOfMonth } from "date-fns";
import { useAppQuery } from "@/shared/hooks/use-app-query";
import { paymentRepository } from "../repository/payment.repository";
import { paymentKeys } from "./payment.keys";

/** Totais do mês atual (recebido) + pendente/atrasado em aberto. */
export function usePaymentSummary(reference = new Date()) {
  const from = format(startOfMonth(reference), "yyyy-MM-dd");
  const to = format(endOfMonth(reference), "yyyy-MM-dd");

  return useAppQuery({
    queryKey: paymentKeys.summary(from, to),
    queryFn: () => paymentRepository.getSummary({ from, to }),
  });
}
