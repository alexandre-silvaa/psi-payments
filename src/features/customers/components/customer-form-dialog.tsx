import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { GeneratePaymentsDialog } from "@/features/payments/components/generate-payments-dialog";
import { BillingPlanType } from "@/shared/types/domain.enums";
import { CustomerForm } from "./customer-form";
import { useCustomer } from "../hooks/use-customer";
import type { CustomerFormData } from "../schemas/customer-form.schema";
import type {
  Customer,
  CustomerWithBillingPlan,
} from "../types/customer.types";

interface CustomerFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Ausente = cadastro; presente = edição. */
  customer?: CustomerWithBillingPlan | null;
}

type InitialPaymentsPromptState = {
  customerId: string;
  /** YYYY-MM — mês do início do plano. */
  month: string;
};

export function CustomerFormDialog({
  open,
  onOpenChange,
  customer,
}: CustomerFormDialogProps) {
  const isEditing = !!customer;
  const [initialPayments, setInitialPayments] =
    useState<InitialPaymentsPromptState | null>(null);
  const close = () => onOpenChange(false);

  const handleSuccess = (saved: Customer, data: CustomerFormData) => {
    // No cadastro com plano recorrente, oferece gerar as cobranças do primeiro mês.
    if (!isEditing && data.billingType !== BillingPlanType.SINGLE) {
      setInitialPayments({
        customerId: saved.id,
        month: data.startDate.slice(0, 7),
      });
    }
    close();
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{isEditing ? "Editar paciente" : "Novo paciente"}</DialogTitle>
            <DialogDescription>
              {isEditing
                ? "Atualize os dados cadastrais e o plano de cobrança."
                : "Preencha os dados do paciente e as condições de pagamento."}
            </DialogDescription>
          </DialogHeader>
          {open && (
            // `key` remonta o formulário ao trocar de paciente, reiniciando os valores.
            <CustomerForm
              key={customer?.id ?? "new"}
              customer={customer ?? undefined}
              onSuccess={handleSuccess}
              onCancel={close}
            />
          )}
        </DialogContent>
      </Dialog>

      {initialPayments && (
        <InitialPaymentsPrompt
          {...initialPayments}
          onClose={() => setInitialPayments(null)}
        />
      )}
    </>
  );
}

function InitialPaymentsPrompt({
  customerId,
  month,
  onClose,
}: InitialPaymentsPromptState & { onClose: () => void }) {
  // O RPC de cadastro retorna só o paciente; o plano ativo vem do detalhe.
  const { data } = useCustomer(customerId);
  const planId = data?.billingPlan?.id;

  if (!planId) return null;

  return (
    <GeneratePaymentsDialog
      open
      onOpenChange={(isOpen) => !isOpen && onClose()}
      planId={planId}
      defaultMonth={month}
      title="Gerar as cobranças do paciente?"
      cancelLabel="Agora não"
    />
  );
}
