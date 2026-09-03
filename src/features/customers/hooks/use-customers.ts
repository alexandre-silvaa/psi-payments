import { usePaginatedQuery } from "@/shared/hooks/use-paginated-query";
import { customerRepository } from "../repository/customer.repository";
import type { Customer, CustomerFilters } from "../types/customer.types";

export function useCustomers(initialFilters?: Partial<CustomerFilters>) {
  return usePaginatedQuery<Customer, CustomerFilters>({
    queryKey: ["customers", "list"],
    queryFn: (params) => customerRepository.list(params),
    initialFilters: {
      search: "",
      status: "all",
      billingType: "all",
      ...initialFilters,
    },
    initialPage: 1,
    initialPageSize: 10,
    enabled: false, // Habilitar quando a integração com Supabase for realizada
  });
}
