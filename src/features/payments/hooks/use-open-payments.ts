import { useAppQuery } from "@/shared/hooks/use-app-query";
import { paymentRepository } from "../repository/payment.repository";
import { paymentKeys } from "./payment.keys";

/** Cobranças pendentes pelo vencimento mais próximo (atrasadas ou a vencer). */
export function useOpenPayments({ overdue, limit = 5 }: { overdue: boolean; limit?: number }) {
  return useAppQuery({
    queryKey: paymentKeys.openByDueDate(overdue, limit),
    queryFn: () => paymentRepository.listOpenByDueDate({ overdue, limit }),
  });
}
