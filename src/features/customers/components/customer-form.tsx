import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { useCustomerForm } from "../hooks/use-customer-form";
import type { Customer } from "../types/customer.types";

interface CustomerFormProps {
  customer?: Customer;
  onSuccess?: () => void;
  onCancel?: () => void;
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
    formState: { errors },
  } = form;

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {/* Nome */}
      <div className="space-y-1.5">
        <Label htmlFor="name" className="text-xs font-medium text-foreground">
          Nome Completo *
        </Label>
        <Input
          id="name"
          placeholder="Ex: Mariana Silva"
          disabled={isPending}
          {...register("name")}
        />
        {errors.name && (
          <p className="text-xs text-destructive font-medium">
            {errors.name.message}
          </p>
        )}
      </div>

      {/* Grid: E-mail e Telefone */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-xs font-medium text-foreground">
            E-mail *
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="paciente@exemplo.com"
            disabled={isPending}
            {...register("email")}
          />
          {errors.email && (
            <p className="text-xs text-destructive font-medium">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="phone" className="text-xs font-medium text-foreground">
            Telefone / WhatsApp
          </Label>
          <Input
            id="phone"
            placeholder="(11) 98765-4321"
            disabled={isPending}
            {...register("phone")}
          />
          {errors.phone && (
            <p className="text-xs text-destructive font-medium">
              {errors.phone.message}
            </p>
          )}
        </div>
      </div>

      {/* Grid: Modalidade e Valor */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="billingType" className="text-xs font-medium text-foreground">
            Modalidade *
          </Label>
          <select
            id="billingType"
            className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-xs shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            disabled={isPending}
            {...register("billingType")}
          >
            <option value="monthly">Mensalidade</option>
            <option value="package">Pacote</option>
            <option value="single">Sessão Avulsa</option>
          </select>
          {errors.billingType && (
            <p className="text-xs text-destructive font-medium">
              {errors.billingType.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="sessionPrice" className="text-xs font-medium text-foreground">
            Valor (R$) *
          </Label>
          <Input
            id="sessionPrice"
            type="number"
            step="0.01"
            placeholder="180.00"
            disabled={isPending}
            {...register("sessionPrice", { valueAsNumber: true })}
          />
          {errors.sessionPrice && (
            <p className="text-xs text-destructive font-medium">
              {errors.sessionPrice.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="dueDay" className="text-xs font-medium text-foreground">
            Dia de Vencimento
          </Label>
          <Input
            id="dueDay"
            type="number"
            min={1}
            max={31}
            placeholder="5"
            disabled={isPending}
            {...register("dueDay", { valueAsNumber: true })}
          />
          {errors.dueDay && (
            <p className="text-xs text-destructive font-medium">
              {errors.dueDay.message}
            </p>
          )}
        </div>
      </div>

      {/* Observações */}
      <div className="space-y-1.5">
        <Label htmlFor="notes" className="text-xs font-medium text-foreground">
          Observações
        </Label>
        <textarea
          id="notes"
          rows={3}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-none"
          placeholder="Anotações internas sobre o paciente ou condições de pagamento..."
          disabled={isPending}
          {...register("notes")}
        />
      </div>

      {/* Botões de Ação */}
      <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/60">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onCancel}
            disabled={isPending}
          >
            Cancelar
          </Button>
        )}
        <Button type="submit" size="sm" loading={isPending}>
          {isEditing ? "Salvar Alterações" : "Cadastrar Paciente"}
        </Button>
      </div>
    </form>
  );
}
