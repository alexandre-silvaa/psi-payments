import { usePaginatedQuery } from "@/shared/hooks/use-paginated-query";
import { customerRepository } from "../repository/customer.repository";
import { customerKeys } from "./customer.keys";
import type {
  CustomerFilters,
  CustomerWithBillingPlan,
} from "../types/customer.types";

export function useCustomers() {
  return usePaginatedQuery<CustomerWithBillingPlan, CustomerFilters>({
    queryKey: customerKeys.lists(),
    queryFn: (params) => customerRepository.list(params),
    initialFilters: {
      search: "",
      isActive: "all",
      billingType: "all",
    },
  });
}
