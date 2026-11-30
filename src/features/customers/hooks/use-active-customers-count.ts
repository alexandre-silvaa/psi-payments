import { useAppQuery } from "@/shared/hooks/use-app-query";
import { customerRepository } from "../repository/customer.repository";
import { customerKeys } from "./customer.keys";

export function useActiveCustomersCount() {
  return useAppQuery({
    queryKey: customerKeys.activeCount(),
    queryFn: () => customerRepository.countActive(),
  });
}
