import { AlertTriangle, Ban, CheckCircle2, Clock } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { cn } from "@/shared/lib/utils";
import { PAYMENT_STATUS_LABELS } from "../constants/payment.labels";
import type { PaymentDisplayStatus } from "../types/payment.types";

const STATUS_STYLES: Record<PaymentDisplayStatus, string> = {
  PAID: "border-success/30 bg-success/10 text-success",
  PENDING: "border-warning/30 bg-warning/10 text-warning",
  OVERDUE: "border-danger/30 bg-danger/10 text-danger",
  CANCELED: "bg-muted text-muted-foreground line-through",
};

const STATUS_ICONS = {
  PAID: CheckCircle2,
  PENDING: Clock,
  OVERDUE: AlertTriangle,
  CANCELED: Ban,
} satisfies Record<PaymentDisplayStatus, unknown>;

export function PaymentStatusBadge({ status }: { status: PaymentDisplayStatus }) {
  const Icon = STATUS_ICONS[status];

  return (
    <Badge variant="outline" className={cn(STATUS_STYLES[status])}>
      <Icon />
      {PAYMENT_STATUS_LABELS[status]}
    </Badge>
  );
}
