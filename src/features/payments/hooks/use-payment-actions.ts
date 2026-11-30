import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAppMutation } from "@/shared/hooks/use-app-mutation";
import { paymentRepository } from "../repository/payment.repository";
import { paymentKeys } from "./payment.keys";
import type { MarkAsPaidDTO } from "../types/payment.types";

/** Listas e resumo dependem do status de cada pagamento. */
function useInvalidatePayments() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: paymentKeys.all });
}

export function useMarkPaymentAsPaid() {
  const invalidate = useInvalidatePayments();

  return useAppMutation({
    mutationFn: ({ id, data }: { id: string; data: MarkAsPaidDTO }) =>
      paymentRepository.markAsPaid(id, data),
    onSuccess: () => {
      invalidate();
      toast.success("Pagamento registrado.");
    },
  });
}

export function useCancelPayment() {
  const invalidate = useInvalidatePayments();

  return useAppMutation({
    mutationFn: (id: string) => paymentRepository.cancel(id),
    onSuccess: () => {
      invalidate();
      toast.success("Cobrança cancelada.");
    },
  });
}

export function useReopenPayment() {
  const invalidate = useInvalidatePayments();

  return useAppMutation({
    mutationFn: (id: string) => paymentRepository.reopen(id),
    onSuccess: () => {
      invalidate();
      toast.success("Cobrança reaberta como pendente.");
    },
  });
}
