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

function isAmountMode(value: string): value is AmountMode {
  return (Object.values(AmountMode) as string[]).includes(value);
}

function toFormValues(customer?: CustomerWithBillingPlan): CustomerFormData {
  const plan = customer?.billingPlan;

  return {
    name: customer?.name ?? "",
    email: customer?.email ?? "",
    phone: customer?.phone ?? "",
    notes: customer?.notes ?? "",
    billingType:
      plan && isBillingPlanType(plan.type) ? plan.type : BillingPlanType.MONTHLY,
    amount: plan?.amount ?? 0,
    amountMode:
      plan && isAmountMode(plan.amount_mode) ? plan.amount_mode : AmountMode.TOTAL,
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
        // Avulsa: o valor é sempre por sessão e não há quantidade mensal.
        amountMode: isSingle ? AmountMode.PER_OCCURRENCE : data.amountMode,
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
