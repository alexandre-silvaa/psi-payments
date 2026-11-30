import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/shared/components/ui/native-select";
import { PaymentMethod } from "@/shared/types/domain.enums";
import { formatCurrency } from "@/shared/utils/currency";
import {
  PAYMENT_METHOD_LABELS,
  todayISODate,
} from "../constants/payment.labels";
import { useMarkPaymentAsPaid } from "../hooks/use-payment-actions";
import {
  markAsPaidSchema,
  type MarkAsPaidFormData,
} from "../schemas/payment-form.schema";
import type { Payment } from "../types/payment.types";

interface MarkAsPaidDialogProps {
  payment: Payment | null;
  onOpenChange: (open: boolean) => void;
}

export function MarkAsPaidDialog({ payment, onOpenChange }: MarkAsPaidDialogProps) {
  return (
    <Dialog open={!!payment} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Registrar pagamento</DialogTitle>
          <DialogDescription>
            {payment &&
              `${payment.customer?.name ?? "Paciente"} · ${formatCurrency(payment.amount)}`}
          </DialogDescription>
        </DialogHeader>
        {payment && (
          <MarkAsPaidForm
            key={payment.id}
            payment={payment}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function isPaymentMethod(value: string | null): value is PaymentMethod {
  return !!value && (Object.values(PaymentMethod) as string[]).includes(value);
}

function MarkAsPaidForm({ payment, onDone }: { payment: Payment; onDone: () => void }) {
  const markAsPaid = useMarkPaymentAsPaid();
  const form = useForm<MarkAsPaidFormData>({
    resolver: yupResolver(markAsPaidSchema),
    defaultValues: {
      paidOn: todayISODate(),
      method: isPaymentMethod(payment.payment_method)
        ? payment.payment_method
        : PaymentMethod.PIX,
    },
  });
  const {
    register,
    formState: { errors },
  } = form;

  const onSubmit = form.handleSubmit((data) =>
    markAsPaid.mutate({ id: payment.id, data }, { onSuccess: onDone }),
  );

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="paidOn">Data do pagamento *</Label>
        <Input
          id="paidOn"
          type="date"
          max={todayISODate()}
          aria-invalid={!!errors.paidOn}
          disabled={markAsPaid.isPending}
          {...register("paidOn")}
        />
        {errors.paidOn && (
          <p className="text-xs font-medium text-destructive">{errors.paidOn.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="method">Forma de pagamento *</Label>
        <NativeSelect
          id="method"
          className="w-full"
          disabled={markAsPaid.isPending}
          {...register("method")}
        >
          {Object.entries(PAYMENT_METHOD_LABELS).map(([value, label]) => (
            <NativeSelectOption key={value} value={value}>
              {label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        {errors.method && (
          <p className="text-xs font-medium text-destructive">{errors.method.message}</p>
        )}
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-3 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onDone} disabled={markAsPaid.isPending}>
          Cancelar
        </Button>
        <Button type="submit" loading={markAsPaid.isPending}>
          Confirmar pagamento
        </Button>
      </div>
    </form>
  );
}
