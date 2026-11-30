import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/shared/components/ui/native-select";
import { Textarea } from "@/shared/components/ui/textarea";
import { BillingPlanType } from "@/shared/types/domain.enums";
import { useCustomerForm } from "../hooks/use-customer-form";
import type { CustomerFormData } from "../schemas/customer-form.schema";
import type {
  Customer,
  CustomerWithBillingPlan,
} from "../types/customer.types";

interface CustomerFormProps {
  customer?: CustomerWithBillingPlan;
  onSuccess?: (customer: Customer, data: CustomerFormData) => void;
  onCancel?: () => void;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs font-medium text-destructive">{message}</p>;
}

export function CustomerForm({
  customer,
  onSuccess,
  onCancel,
}: CustomerFormProps) {
  const { form, onSubmit, isPending, isEditing } = useCustomerForm({
    customer,
    onSuccess,
  });

  const {
    register,
    watch,
    formState: { errors },
  } = form;

  const billingType = watch("billingType");
  const isSingle = billingType === BillingPlanType.SINGLE;

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="name">Nome completo *</Label>
        <Input
          id="name"
          placeholder="Ex: Mariana Silva"
          disabled={isPending}
          aria-invalid={!!errors.name}
          {...register("name")}
        />
        <FieldError message={errors.name?.message} />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="email">E-mail *</Label>
          <Input
            id="email"
            type="email"
            placeholder="paciente@exemplo.com"
            disabled={isPending}
            aria-invalid={!!errors.email}
            {...register("email")}
          />
          <FieldError message={errors.email?.message} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="phone">Telefone / WhatsApp</Label>
          <Input
            id="phone"
            type="tel"
            placeholder="(11) 98765-4321"
            disabled={isPending}
            {...register("phone")}
          />
          <FieldError message={errors.phone?.message} />
        </div>
      </div>

      <fieldset className="space-y-3 rounded-lg border border-border p-3">
        <legend className="px-1 text-xs font-medium text-muted-foreground">
          Plano de cobrança
        </legend>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="billingType">Modalidade *</Label>
            <NativeSelect
              id="billingType"
              className="w-full"
              disabled={isPending}
              {...register("billingType")}
            >
              <NativeSelectOption value="MONTHLY">Mensalidade</NativeSelectOption>
              <NativeSelectOption value="PACKAGE">Pacote</NativeSelectOption>
              <NativeSelectOption value="SINGLE">Sessão avulsa</NativeSelectOption>
            </NativeSelect>
            <FieldError message={errors.billingType?.message} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="startDate">Início / 1º vencimento *</Label>
            <Input
              id="startDate"
              type="date"
              disabled={isPending}
              aria-invalid={!!errors.startDate}
              {...register("startDate")}
            />
            <FieldError message={errors.startDate?.message} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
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

          {!isSingle && (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="amountMode">O valor é</Label>
                <NativeSelect
                  id="amountMode"
                  className="w-full"
                  disabled={isPending}
                  {...register("amountMode")}
                >
                  <NativeSelectOption value="TOTAL">
                    {billingType === BillingPlanType.PACKAGE
                      ? "Total do pacote"
                      : "Total do mês"}
                  </NativeSelectOption>
                  <NativeSelectOption value="PER_OCCURRENCE">Por sessão</NativeSelectOption>
                </NativeSelect>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="occurrencesPerMonth">Sessões / mês *</Label>
                <Input
                  id="occurrencesPerMonth"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={31}
                  placeholder="4"
                  disabled={isPending}
                  aria-invalid={!!errors.occurrencesPerMonth}
                  {...register("occurrencesPerMonth", { valueAsNumber: true })}
                />
                <FieldError message={errors.occurrencesPerMonth?.message} />
              </div>
            </>
          )}
        </div>
      </fieldset>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Observações</Label>
        <Textarea
          id="notes"
          rows={3}
          className="resize-none"
          placeholder="Anotações internas sobre o paciente ou condições de pagamento..."
          disabled={isPending}
          {...register("notes")}
        />
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-3 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isPending}
          >
            Cancelar
          </Button>
        )}
        <Button type="submit" loading={isPending}>
          {isEditing ? "Salvar alterações" : "Cadastrar paciente"}
        </Button>
      </div>
    </form>
  );
}
