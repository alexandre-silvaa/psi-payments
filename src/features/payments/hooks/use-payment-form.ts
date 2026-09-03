import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useAppMutation } from "@/shared/hooks/use-app-mutation";
import { paymentRepository } from "../repository/payment.repository";
import {
  paymentFormSchema,
  type PaymentFormData,
} from "../schemas/payment-form.schema";
import type { Payment, CreatePaymentDTO, PaymentMethod } from "../types/payment.types";

interface UsePaymentFormProps {
  payment?: Payment;
  onSuccess?: () => void;
}

export function usePaymentForm({ payment, onSuccess }: UsePaymentFormProps = {}) {
  const isEditing = !!payment;

  const form = useForm<PaymentFormData>({
    resolver: yupResolver(paymentFormSchema),
    defaultValues: {
      customerId: payment?.customerId ?? "",
      amount: payment?.amount ?? 0,
      dueDate: payment?.dueDate ?? new Date().toISOString().split("T")[0],
      billingType: payment?.billingType ?? "monthly",
      referenceMonth: payment?.referenceMonth ?? "",
      method: (payment?.method as PaymentMethod) ?? "pix",
      notes: payment?.notes ?? "",
    },
  });

  const mutation = useAppMutation({
    mutationFn: async (data: PaymentFormData) => {
      const payload: CreatePaymentDTO = {
        customerId: data.customerId,
        amount: data.amount,
        dueDate: data.dueDate,
        billingType: data.billingType as "monthly" | "package" | "single",
        referenceMonth: data.referenceMonth || undefined,
        method: (data.method as PaymentMethod) || undefined,
        notes: data.notes || undefined,
      };

      if (isEditing && payment) {
        return paymentRepository.update(payment.id, payload);
      }

      return paymentRepository.create(payload);
    },
    onSuccess: () => {
      onSuccess?.();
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
