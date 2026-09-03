import { usePaginatedQuery } from "@/shared/hooks/use-paginated-query";
import { paymentRepository } from "../repository/payment.repository";
import type { Payment, PaymentFilters } from "../types/payment.types";

export function usePayments(initialFilters?: Partial<PaymentFilters>) {
  return usePaginatedQuery<Payment, PaymentFilters>({
    queryKey: ["payments", "list"],
    queryFn: (params) => paymentRepository.list(params),
    initialFilters: {
      search: "",
      status: "all",
      billingType: "all",
      month: "all",
      ...initialFilters,
    },
    initialPage: 1,
    initialPageSize: 10,
    enabled: false, // Habilitar quando a integração com Supabase for realizada
  });
}
