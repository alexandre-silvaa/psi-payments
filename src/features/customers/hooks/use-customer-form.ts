import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useAppMutation } from "@/shared/hooks/use-app-mutation";
import { customerRepository } from "../repository/customer.repository";
import {
  customerFormSchema,
  type CustomerFormData,
} from "../schemas/customer-form.schema";
import type { Customer, CreateCustomerDTO } from "../types/customer.types";

interface UseCustomerFormProps {
  customer?: Customer;
  onSuccess?: () => void;
}

export function useCustomerForm({ customer, onSuccess }: UseCustomerFormProps = {}) {
  const isEditing = !!customer;

  const form = useForm<CustomerFormData>({
    resolver: yupResolver(customerFormSchema),
    defaultValues: {
      name: customer?.name ?? "",
      email: customer?.email ?? "",
      phone: customer?.phone ?? "",
      billingType: customer?.billingType ?? "monthly",
      sessionPrice: customer?.sessionPrice ?? 0,
      dueDay: customer?.dueDay ?? 5,
      notes: customer?.notes ?? "",
    },
  });

  const mutation = useAppMutation({
    mutationFn: async (data: CustomerFormData) => {
      const payload: CreateCustomerDTO = {
        name: data.name,
        email: data.email,
        phone: data.phone || undefined,
        billingType: data.billingType as "monthly" | "package" | "single",
        sessionPrice: data.sessionPrice,
        dueDay: data.dueDay || undefined,
        notes: data.notes || undefined,
      };

      if (isEditing && customer) {
        return customerRepository.update(customer.id, payload);
      }

      return customerRepository.create(payload);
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
