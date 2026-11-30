import { RotateCw } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { useCustomerOptions } from "@/features/customers/hooks/use-customer-options";
import { PaymentForm } from "./payment-form";
import type { Payment } from "../types/payment.types";

interface PaymentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Ausente = nova cobrança; presente = edição. */
  payment?: Payment | null;
  defaultCustomerId?: string;
}

export function PaymentFormDialog({
  open,
  onOpenChange,
  payment,
  defaultCustomerId,
}: PaymentFormDialogProps) {
  const isEditing = !!payment;
  const close = () => onOpenChange(false);
  // Carrega as opções apenas quando o diálogo é aberto.
  const { data: options, isLoading, error, refetch } = useCustomerOptions(open);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Editar cobrança" : "Nova cobrança"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Atualize valor, vencimento ou observações da cobrança."
              : "Registre manualmente uma cobrança para o paciente."}
          </DialogDescription>
        </DialogHeader>

        {open &&
          (isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : error || !options ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <p className="text-sm text-muted-foreground">
                Não foi possível carregar os pacientes.
              </p>
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                <RotateCw className="size-3.5" />
                Tentar novamente
              </Button>
            </div>
          ) : (
            <PaymentForm
              key={payment?.id ?? "new"}
              payment={payment ?? undefined}
              defaultCustomerId={defaultCustomerId}
              customerOptions={options}
              onSuccess={close}
              onCancel={close}
            />
          ))}
      </DialogContent>
    </Dialog>
  );
}
