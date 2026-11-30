import { Ban, CheckCircle2, Edit2, MoreHorizontal, Undo2 } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import type { Payment } from "../types/payment.types";

export type PaymentAction = "markAsPaid" | "edit" | "cancel" | "reopen";

interface PaymentRowActionsProps {
  payment: Payment;
  onAction: (action: PaymentAction, payment: Payment) => void;
}

export function PaymentRowActions({ payment, onAction }: PaymentRowActionsProps) {
  const isOpen =
    payment.displayStatus === "PENDING" || payment.displayStatus === "OVERDUE";

  return (
    <div className="flex items-center justify-end gap-1">
      {isOpen && (
        <Button
          variant="outline"
          size="sm"
          className="hidden lg:inline-flex"
          onClick={() => onAction("markAsPaid", payment)}
        >
          <CheckCircle2 className="size-3.5 text-success" />
          Dar baixa
        </Button>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Ações da cobrança de ${payment.customer?.name ?? "paciente"}`}
            >
              <MoreHorizontal className="size-4" />
            </Button>
          }
        />
        <DropdownMenuContent align="end" className="min-w-44">
          {isOpen ? (
            <>
              <DropdownMenuItem onClick={() => onAction("markAsPaid", payment)}>
                <CheckCircle2 />
                Marcar como pago
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAction("edit", payment)}>
                <Edit2 />
                Editar
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={() => onAction("cancel", payment)}>
                <Ban />
                Cancelar cobrança
              </DropdownMenuItem>
            </>
          ) : (
            <DropdownMenuItem onClick={() => onAction("reopen", payment)}>
              <Undo2 />
              {payment.displayStatus === "PAID" ? "Desfazer pagamento" : "Reabrir cobrança"}
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
