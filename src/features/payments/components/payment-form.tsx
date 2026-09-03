import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { usePaymentForm } from "../hooks/use-payment-form";
import type { Payment } from "../types/payment.types";

interface PaymentFormProps {
  payment?: Payment;
  onSuccess?: () => void;
  onCancel?: () => void;
}

const MOCK_CUSTOMERS_OPTIONS = [
  { id: "1", name: "Mariana Silva Costa" },
  { id: "2", name: "Lucas Mendes Oliveira" },
  { id: "3", name: "Beatriz Rodrigues" },
  { id: "4", name: "Carlos Eduardo Souza" },
];

export function PaymentForm({
  payment,
  onSuccess,
  onCancel,
}: PaymentFormProps) {
  const { form, onSubmit, isPending, isEditing } = usePaymentForm({
    payment,
    onSuccess,
  });

  const {
    register,
    formState: { errors },
  } = form;

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {/* Paciente */}
      <div className="space-y-1.5">
        <Label htmlFor="customerId" className="text-xs font-medium text-foreground">
          Paciente *
        </Label>
        <select
          id="customerId"
          className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-xs shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          disabled={isPending}
          {...register("customerId")}
        >
          <option value="">Selecione um paciente...</option>
          {MOCK_CUSTOMERS_OPTIONS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        {errors.customerId && (
          <p className="text-xs text-destructive font-medium">
            {errors.customerId.message}
          </p>
        )}
      </div>

      {/* Grid: Valor e Vencimento */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="amount" className="text-xs font-medium text-foreground">
            Valor da Cobrança (R$) *
          </Label>
          <Input
            id="amount"
            type="number"
            step="0.01"
            placeholder="600.00"
            disabled={isPending}
            {...register("amount", { valueAsNumber: true })}
          />
          {errors.amount && (
            <p className="text-xs text-destructive font-medium">
              {errors.amount.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="dueDate" className="text-xs font-medium text-foreground">
            Data de Vencimento *
          </Label>
          <Input
            id="dueDate"
            type="date"
            disabled={isPending}
            {...register("dueDate")}
          />
          {errors.dueDate && (
            <p className="text-xs text-destructive font-medium">
              {errors.dueDate.message}
            </p>
          )}
        </div>
      </div>

      {/* Grid: Modalidade e Forma de Pagamento */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="billingType" className="text-xs font-medium text-foreground">
            Tipo de Cobrança *
          </Label>
          <select
            id="billingType"
            className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-xs shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            disabled={isPending}
            {...register("billingType")}
          >
            <option value="monthly">Mensalidade</option>
            <option value="package">Pacote de Sessões</option>
            <option value="single">Sessão Avulsa</option>
          </select>
          {errors.billingType && (
            <p className="text-xs text-destructive font-medium">
              {errors.billingType.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="method" className="text-xs font-medium text-foreground">
            Forma de Pagamento Prevista
          </Label>
          <select
            id="method"
            className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-xs shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            disabled={isPending}
            {...register("method")}
          >
            <option value="pix">PIX</option>
            <option value="credit_card">Cartão de Crédito</option>
            <option value="debit_card">Cartão de Débito</option>
            <option value="bank_transfer">Transferência Bancária</option>
            <option value="cash">Dinheiro em Espécie</option>
          </select>
        </div>
      </div>

      {/* Mês de Referência */}
      <div className="space-y-1.5">
        <Label htmlFor="referenceMonth" className="text-xs font-medium text-foreground">
          Mês de Referência (opcional)
        </Label>
        <Input
          id="referenceMonth"
          placeholder="Ex: 09/2026"
          disabled={isPending}
          {...register("referenceMonth")}
        />
      </div>

      {/* Observações */}
      <div className="space-y-1.5">
        <Label htmlFor="notes" className="text-xs font-medium text-foreground">
          Observações / Descrição
        </Label>
        <textarea
          id="notes"
          rows={2}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-none"
          placeholder="Ex: Referente a 4 sessões de psicoterapia no mês de setembro."
          disabled={isPending}
          {...register("notes")}
        />
      </div>

      {/* Ações */}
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
          {isEditing ? "Salvar Cobrança" : "Gerar Cobrança"}
        </Button>
      </div>
    </form>
  );
}
