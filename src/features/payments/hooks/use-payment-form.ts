import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAppMutation } from "@/shared/hooks/use-app-mutation";
import { PaymentMethod } from "@/shared/types/domain.enums";
import type { CustomerOption } from "@/features/customers/types/customer.types";
import { todayISODate } from "../constants/payment.labels";
import { paymentRepository } from "../repository/payment.repository";
import {
  paymentFormSchema,
  type PaymentFormData,
} from "../schemas/payment-form.schema";
import { paymentKeys } from "./payment.keys";
import type { Payment, SavePaymentDTO } from "../types/payment.types";

interface UsePaymentFormProps {
  payment?: Payment;
  /** Paciente pré-selecionado (ex.: aberto a partir da página do paciente). */
  defaultCustomerId?: string;
  customerOptions: CustomerOption[];
  onSuccess?: () => void;
}

function isPaymentMethod(value: string | null): value is PaymentMethod {
  return !!value && (Object.values(PaymentMethod) as string[]).includes(value);
}

/**
 * Valor sugerido por cobrança a partir do plano (DATABASE.md §5):
 * pacote é cobrado inteiro (1 cobrança no mês); avulsa já é o valor da sessão.
 * Planos MONTHLY ainda não migrados dividem o total pelas sessões.
 */
export function suggestAmountFromPlan(option: CustomerOption | undefined) {
  const plan = option?.billingPlan;
  if (!plan) return null;

  if (plan.type === "PACKAGE") {
    return plan.amount_mode === "PER_OCCURRENCE"
      ? plan.amount * (plan.occurrences_per_month ?? 1)
      : plan.amount;
  }

  if (plan.amount_mode === "TOTAL" && plan.occurrences_per_month) {
    return Math.round((plan.amount / plan.occurrences_per_month) * 100) / 100;
  }

  return plan.amount;
}

export function usePaymentForm({
  payment,
  defaultCustomerId,
  customerOptions,
  onSuccess,
}: UsePaymentFormProps) {
  const queryClient = useQueryClient();
  const isEditing = !!payment;

  const initialCustomerId = payment?.customer_id ?? defaultCustomerId ?? "";
  const initialSuggestion = isEditing
    ? null
    : suggestAmountFromPlan(customerOptions.find((c) => c.id === initialCustomerId));

  const form = useForm<PaymentFormData>({
    resolver: yupResolver(paymentFormSchema),
    defaultValues: {
      customerId: initialCustomerId,
      amount: payment?.amount ?? initialSuggestion ?? Number.NaN,
      dueDate: payment?.due_date ?? todayISODate(),
      method: isPaymentMethod(payment?.payment_method ?? null)
        ? (payment?.payment_method as PaymentMethod)
        : "",
      notes: payment?.notes ?? "",
    },
  });

  /** Ao trocar o paciente em um cadastro, sugere o valor do plano ativo. */
  const handleCustomerChange = (customerId: string) => {
    if (isEditing) return;
    const suggestion = suggestAmountFromPlan(
      customerOptions.find((c) => c.id === customerId),
    );
    if (suggestion !== null) {
      form.setValue("amount", suggestion, { shouldValidate: true });
    }
  };

  const mutation = useAppMutation({
    mutationFn: (data: PaymentFormData) => {
      const selected = customerOptions.find((c) => c.id === data.customerId);
      // Mantém o vínculo original na edição se o paciente não mudou.
      const billingPlanId =
        isEditing && payment?.customer_id === data.customerId
          ? payment.billing_plan_id
          : (selected?.billingPlan?.id ?? null);

      const payload: SavePaymentDTO = {
        customerId: data.customerId,
        billingPlanId,
        amount: data.amount,
        dueDate: data.dueDate,
        method: data.method || null,
        notes: data.notes || null,
      };

      return isEditing && payment
        ? paymentRepository.update(payment.id, payload)
        : paymentRepository.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: paymentKeys.all });
      toast.success(isEditing ? "Cobrança atualizada." : "Cobrança criada.");
      onSuccess?.();
    },
  });

  const onSubmit = form.handleSubmit((data) => {
    mutation.mutate(data);
  });

  return {
    form,
    onSubmit,
    handleCustomerChange,
    isPending: mutation.isPending,
    isEditing,
  };
}
