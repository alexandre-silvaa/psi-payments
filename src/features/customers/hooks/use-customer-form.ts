import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { toast } from "sonner";
import { useAppMutation } from "@/shared/hooks/use-app-mutation";
import {
  AmountMode,
  BillingPlanType,
} from "@/shared/types/domain.enums";
import { customerRepository } from "../repository/customer.repository";
import {
  customerFormSchema,
  type CustomerFormData,
} from "../schemas/customer-form.schema";
import { customerKeys } from "./customer.keys";
import type {
  Customer,
  CustomerWithBillingPlan,
  SaveCustomerDTO,
} from "../types/customer.types";

interface UseCustomerFormProps {
  customer?: CustomerWithBillingPlan;
  onSuccess?: (customer: Customer, data: CustomerFormData) => void;
}

function isBillingPlanType(value: string): value is BillingPlanType {
  return (Object.values(BillingPlanType) as string[]).includes(value);
}

/**
 * O formulário trabalha com o valor total do pacote. Planos antigos com valor
 * por sessão (e não avulsos) são convertidos para o total ao editar.
 */
function toFormAmount(plan: CustomerWithBillingPlan["billingPlan"]) {
  if (!plan) return 0;
  if (
    plan.type !== BillingPlanType.SINGLE &&
    plan.amount_mode === AmountMode.PER_OCCURRENCE
  ) {
    return plan.amount * (plan.occurrences_per_month ?? 1);
  }
  return plan.amount;
}

function toFormValues(customer?: CustomerWithBillingPlan): CustomerFormData {
  const plan = customer?.billingPlan;

  return {
    name: customer?.name ?? "",
    email: customer?.email ?? "",
    phone: customer?.phone ?? "",
    notes: customer?.notes ?? "",
    billingType:
      plan && isBillingPlanType(plan.type) ? plan.type : BillingPlanType.PACKAGE,
    amount: toFormAmount(plan ?? null),
    occurrencesPerMonth: plan ? plan.occurrences_per_month : 4,
    startDate: plan?.start_date ?? format(new Date(), "yyyy-MM-dd"),
  };
}

export function useCustomerForm({
  customer,
  onSuccess,
}: UseCustomerFormProps = {}) {
  const queryClient = useQueryClient();
  const isEditing = !!customer;

  // O formulário é montado com `key` pelo consumidor; defaultValues basta.
  const form = useForm<CustomerFormData>({
    resolver: yupResolver(customerFormSchema),
    defaultValues: toFormValues(customer),
  });

  const mutation = useAppMutation({
    mutationFn: (data: CustomerFormData) => {
      const isSingle = data.billingType === BillingPlanType.SINGLE;
      const payload: SaveCustomerDTO = {
        name: data.name,
        email: data.email || null,
        phone: data.phone || null,
        notes: data.notes || null,
        billingType: data.billingType,
        amount: data.amount,
        // Pacote: valor total do mês. Avulsa: valor por sessão, sem quantidade mensal.
        amountMode: isSingle ? AmountMode.PER_OCCURRENCE : AmountMode.TOTAL,
        occurrencesPerMonth: isSingle ? null : (data.occurrencesPerMonth ?? null),
        startDate: data.startDate,
      };

      return customerRepository.save(payload, customer?.id);
    },
    onSuccess: (savedCustomer, data) => {
      // Lista, detalhe e opções de seletor dependem do nome/plano do paciente.
      queryClient.invalidateQueries({ queryKey: customerKeys.all });
      toast.success(isEditing ? "Paciente atualizado." : "Paciente cadastrado.");
      onSuccess?.(savedCustomer, data);
    },
  });

  const onSubmit = form.handleSubmit((data) => {
    mutation.mutate(data);
  });

  return {
    form,
    onSubmit,
    isPending: mutation.isPending,
    isEditing,
  };
}
