import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { format, parseISO } from "date-fns";
import { CreditCard, RotateCw } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Skeleton } from "@/shared/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { cn } from "@/shared/lib/utils";
import { formatCurrency } from "@/shared/utils/currency";
import { PAYMENT_METHOD_LABELS } from "../constants/payment.labels";
import { useCancelPayment, useReopenPayment } from "../hooks/use-payment-actions";
import { MarkAsPaidDialog } from "./mark-as-paid-dialog";
import { PaymentFormDialog } from "./payment-form-dialog";
import { PaymentRowActions, type PaymentAction } from "./payment-row-actions";
import { PaymentStatusBadge } from "./payment-status-badge";
import type { Payment } from "../types/payment.types";

interface PaymentsListProps {
  payments: Payment[];
  isLoading: boolean;
  isFetching?: boolean;
  error: unknown;
  onRetry: () => void;
  emptyMessage: string;
  emptyAction?: ReactNode;
  /** Esconde a coluna de paciente (ex.: histórico na página do paciente). */
  showCustomer?: boolean;
}

function formatDate(value: string) {
  return format(parseISO(value), "dd/MM/yyyy");
}

export function PaymentsList({
  payments,
  isLoading,
  isFetching,
  error,
  onRetry,
  emptyMessage,
  emptyAction,
  showCustomer = true,
}: PaymentsListProps) {
  const [editing, setEditing] = useState<Payment | null>(null);
  const [paying, setPaying] = useState<Payment | null>(null);
  const [canceling, setCanceling] = useState<Payment | null>(null);
  const cancelPayment = useCancelPayment();
  const reopenPayment = useReopenPayment();

  const handleAction = (action: PaymentAction, payment: Payment) => {
    switch (action) {
      case "markAsPaid":
        return setPaying(payment);
      case "edit":
        return setEditing(payment);
      case "cancel":
        return setCanceling(payment);
      case "reopen":
        return reopenPayment.mutate(payment.id);
    }
  };

  if (isLoading) {
    return (
      <div className="divide-y divide-border" aria-label="Carregando cobranças">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="flex items-center justify-between gap-3 p-4">
            <div className="space-y-1.5">
              <Skeleton className="h-3.5 w-40" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-5 w-20" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        message="Não foi possível carregar as cobranças."
        action={
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RotateCw className="size-3.5" />
            Tentar novamente
          </Button>
        }
      />
    );
  }

  if (payments.length === 0) {
    return <EmptyState message={emptyMessage} action={emptyAction} />;
  }

  return (
    <>
      <div className={cn("transition-opacity", isFetching && "opacity-70")}>
        {/* Mobile: cards */}
        <ul className="divide-y divide-border md:hidden">
          {payments.map((payment) => (
            <li key={payment.id} className="flex items-start gap-3 p-4">
              <div className="min-w-0 flex-1 space-y-1">
                {showCustomer && (
                  <CustomerLink payment={payment} className="block truncate text-sm font-medium" />
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-foreground">
                    {formatCurrency(payment.amount)}
                  </span>
                  <PaymentStatusBadge status={payment.displayStatus} />
                </div>
                <p className="text-xs text-muted-foreground">
                  Vence {formatDate(payment.due_date)}
                  {payment.paid_at && ` · Pago em ${formatDate(payment.paid_at)}`}
                </p>
              </div>
              <PaymentRowActions payment={payment} onAction={handleAction} />
            </li>
          ))}
        </ul>

        {/* Desktop: tabela */}
        <div className="hidden md:block">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                {showCustomer && <TableHead className="pl-4">Paciente</TableHead>}
                <TableHead className={cn(!showCustomer && "pl-4")}>Vencimento</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead>Forma</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="pr-4 text-right">
                  <span className="sr-only">Ações</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((payment) => (
                <TableRow key={payment.id}>
                  {showCustomer && (
                    <TableCell className="pl-4">
                      <CustomerLink payment={payment} className="text-sm font-medium" />
                      {payment.notes && (
                        <p className="max-w-56 truncate text-xs text-muted-foreground">
                          {payment.notes}
                        </p>
                      )}
                    </TableCell>
                  )}
                  <TableCell className={cn("text-sm", !showCustomer && "pl-4")}>
                    {formatDate(payment.due_date)}
                    {payment.paid_at && (
                      <p className="text-xs text-muted-foreground">
                        Pago em {formatDate(payment.paid_at)}
                      </p>
                    )}
                  </TableCell>
                  <TableCell className="text-sm font-semibold">
                    {formatCurrency(payment.amount)}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {payment.payment_method
                      ? (PAYMENT_METHOD_LABELS[payment.payment_method] ?? payment.payment_method)
                      : "A definir"}
                  </TableCell>
                  <TableCell>
                    <PaymentStatusBadge status={payment.displayStatus} />
                  </TableCell>
                  <TableCell className="pr-4">
                    <PaymentRowActions payment={payment} onAction={handleAction} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <MarkAsPaidDialog payment={paying} onOpenChange={(open) => !open && setPaying(null)} />

      <PaymentFormDialog
        open={!!editing}
        payment={editing}
        onOpenChange={(open) => !open && setEditing(null)}
      />

      <Dialog open={!!canceling} onOpenChange={(open) => !open && setCanceling(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Cancelar cobrança?</DialogTitle>
            <DialogDescription>
              {canceling &&
                `${canceling.customer?.name ?? "Paciente"} · ${formatCurrency(canceling.amount)} · vence ${formatDate(canceling.due_date)}. A cobrança continua no histórico e pode ser reaberta.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCanceling(null)}>
              Voltar
            </Button>
            <Button
              variant="destructive"
              loading={cancelPayment.isPending}
              onClick={() =>
                canceling &&
                cancelPayment.mutate(canceling.id, { onSuccess: () => setCanceling(null) })
              }
            >
              Cancelar cobrança
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function CustomerLink({ payment, className }: { payment: Payment; className?: string }) {
  if (!payment.customer) {
    return <span className={cn("text-muted-foreground", className)}>Paciente removido</span>;
  }

  return (
    <Link
      to={`/customers/${payment.customer.id}`}
      className={cn("text-foreground hover:underline", className)}
    >
      {payment.customer.name}
    </Link>
  );
}

function EmptyState({ message, action }: { message: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-4 py-12 text-center">
      <CreditCard className="size-7 text-muted-foreground/50" />
      <p className="text-sm text-muted-foreground">{message}</p>
      {action}
    </div>
  );
}
