import { usePaginatedQuery } from "@/shared/hooks/use-paginated-query";
import { paymentRepository } from "../repository/payment.repository";
import { paymentKeys } from "./payment.keys";
import type { Payment, PaymentFilters } from "../types/payment.types";

const INITIAL_FILTERS: PaymentFilters = {
  search: "",
  status: "all",
  dueFrom: "",
  dueTo: "",
};

export function usePayments() {
  return usePaginatedQuery<Payment, PaymentFilters>({
    queryKey: paymentKeys.lists(),
    queryFn: (params) => paymentRepository.list(params),
    initialFilters: INITIAL_FILTERS,
  });
}

/** Histórico de cobranças de um paciente (página de detalhes). */
export function useCustomerPayments(customerId: string) {
  return usePaginatedQuery<Payment, PaymentFilters>({
    queryKey: paymentKeys.customerList(customerId),
    queryFn: (params) =>
      paymentRepository.list({
        ...params,
        filters: { ...params.filters, customerId },
      }),
    initialFilters: { status: "all" },
    initialPageSize: 5,
  });
}
