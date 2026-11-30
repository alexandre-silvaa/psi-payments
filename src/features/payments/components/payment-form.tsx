import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/shared/components/ui/native-select";
import { Textarea } from "@/shared/components/ui/textarea";
import type { CustomerOption } from "@/features/customers/types/customer.types";
import { PAYMENT_METHOD_LABELS } from "../constants/payment.labels";
import { usePaymentForm } from "../hooks/use-payment-form";
import type { Payment } from "../types/payment.types";

interface PaymentFormProps {
  payment?: Payment;
  defaultCustomerId?: string;
  customerOptions: CustomerOption[];
  onSuccess?: () => void;
  onCancel?: () => void;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs font-medium text-destructive">{message}</p>;
}

export function PaymentForm({
  payment,
  defaultCustomerId,
  customerOptions,
  onSuccess,
  onCancel,
}: PaymentFormProps) {
  const { form, onSubmit, handleCustomerChange, isPending, isEditing } =
    usePaymentForm({ payment, defaultCustomerId, customerOptions, onSuccess });

  const {
    register,
    formState: { errors },
  } = form;

  // Na edição, o paciente pode ter sido inativado e não estar nas opções.
  const options =
    payment?.customer && !customerOptions.some((c) => c.id === payment.customer_id)
      ? [{ id: payment.customer.id, name: `${payment.customer.name} (inativo)` }, ...customerOptions]
      : customerOptions;

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="customerId">Paciente *</Label>
        <NativeSelect
          id="customerId"
          className="w-full"
          disabled={isPending}
          aria-invalid={!!errors.customerId}
          {...register("customerId", {
            onChange: (e) => handleCustomerChange(e.target.value),
          })}
        >
          <NativeSelectOption value="">Selecione um paciente...</NativeSelectOption>
          {options.map((customer) => (
            <NativeSelectOption key={customer.id} value={customer.id}>
              {customer.name}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <FieldError message={errors.customerId?.message} />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="amount">Valor (R$) *</Label>
          <Input
            id="amount"
            type="number"
            inputMode="decimal"
            step="0.01"
            min={0}
            placeholder="180.00"
            disabled={isPending}
            aria-invalid={!!errors.amount}
            {...register("amount", { valueAsNumber: true })}
          />
          <FieldError message={errors.amount?.message} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="dueDate">Vencimento *</Label>
          <Input
            id="dueDate"
            type="date"
            disabled={isPending}
            aria-invalid={!!errors.dueDate}
            {...register("dueDate")}
          />
          <FieldError message={errors.dueDate?.message} />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="method">Forma de pagamento prevista</Label>
        <NativeSelect
          id="method"
          className="w-full"
          disabled={isPending}
          {...register("method")}
        >
          <NativeSelectOption value="">A definir</NativeSelectOption>
          {Object.entries(PAYMENT_METHOD_LABELS).map(([value, label]) => (
            <NativeSelectOption key={value} value={value}>
              {label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Observações</Label>
        <Textarea
          id="notes"
          className="resize-none"
          placeholder="Ex: Referente às sessões de setembro."
          disabled={isPending}
          {...register("notes")}
        />
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-3 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={isPending}>
            Cancelar
          </Button>
        )}
        <Button type="submit" loading={isPending}>
          {isEditing ? "Salvar cobrança" : "Criar cobrança"}
        </Button>
      </div>
    </form>
  );
}
