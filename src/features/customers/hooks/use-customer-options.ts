import { useAppQuery } from "@/shared/hooks/use-app-query";
import { customerRepository } from "../repository/customer.repository";
import { customerKeys } from "./customer.keys";

/** Pacientes ativos para seletores (ex.: formulário de cobrança). */
export function useCustomerOptions(enabled = true) {
  return useAppQuery({
    queryKey: customerKeys.options(),
    queryFn: () => customerRepository.listOptions(),
    enabled,
  });
}
