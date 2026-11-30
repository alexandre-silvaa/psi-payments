import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAppMutation } from "@/shared/hooks/use-app-mutation";
import { useAppQuery } from "@/shared/hooks/use-app-query";
import { customerRepository } from "../repository/customer.repository";
import { customerKeys } from "./customer.keys";

export function useCustomer(id: string | undefined) {
  return useAppQuery({
    queryKey: customerKeys.detail(id ?? ""),
    queryFn: () => customerRepository.getById(id as string),
    enabled: !!id,
  });
}

export function useSetCustomerActive(id: string) {
  const queryClient = useQueryClient();

  return useAppMutation({
    mutationFn: (isActive: boolean) => customerRepository.setActive(id, isActive),
    onSuccess: (customer) => {
      // Lista, detalhe e opções de seletor (inativos saem do seletor).
      queryClient.invalidateQueries({ queryKey: customerKeys.all });
      toast.success(
        customer.is_active ? "Paciente reativado." : "Paciente inativado.",
      );
    },
  });
}
