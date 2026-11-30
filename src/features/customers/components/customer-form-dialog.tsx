import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { CustomerForm } from "./customer-form";
import type { CustomerWithBillingPlan } from "../types/customer.types";

interface CustomerFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Ausente = cadastro; presente = edição. */
  customer?: CustomerWithBillingPlan | null;
}

export function CustomerFormDialog({
  open,
  onOpenChange,
  customer,
}: CustomerFormDialogProps) {
  const isEditing = !!customer;
  const close = () => onOpenChange(false);

  return (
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
            onSuccess={close}
            onCancel={close}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
