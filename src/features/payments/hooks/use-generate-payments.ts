import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAppMutation } from "@/shared/hooks/use-app-mutation";
import { paymentRepository } from "../repository/payment.repository";
import { paymentKeys } from "./payment.keys";

export function useGeneratePayments() {
  const queryClient = useQueryClient();

  return useAppMutation({
    mutationFn: ({ month, planId }: { month: string; planId?: string }) =>
      paymentRepository.generateForMonth(month, planId),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: paymentKeys.all });
      if (created === 0) {
        toast.info("Nenhuma cobrança nova: o mês já estava gerado.");
      } else {
        toast.success(
          `${created} ${created === 1 ? "cobrança gerada" : "cobranças geradas"}.`,
        );
      }
    },
  });
}
