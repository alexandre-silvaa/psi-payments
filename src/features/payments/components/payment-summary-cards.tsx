import type { ComponentType, ReactNode } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { cn } from "@/shared/lib/utils";
import { formatCurrency } from "@/shared/utils/currency";
import { usePaymentSummary } from "../hooks/use-payment-summary";

function countLabel(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`;
}

interface PaymentSummaryCardsProps {
  /** Mês considerado para "Recebido". Padrão: mês atual. */
  reference?: Date;
  /** Card extra ao final da grade (ex.: pacientes ativos no dashboard). */
  extra?: ReactNode;
}

export function PaymentSummaryCards({ reference, extra }: PaymentSummaryCardsProps) {
  const { data, isLoading, error } = usePaymentSummary(reference);
  const receivedTitle = reference
    ? `Recebido em ${format(reference, "MMM/yy", { locale: ptBR })}`
    : "Recebido no mês";

  // Erro já é notificado pelo QueryCache global; aqui só evitamos números falsos.
  if (error) return null;

  const items = [
    {
      title: receivedTitle,
      value: data?.receivedTotal,
      detail: data && countLabel(data.receivedCount, "pagamento", "pagamentos"),
      icon: CheckCircle2,
      tone: "text-success bg-success/10",
    },
    {
      title: "A receber",
      value: data?.pendingTotal,
      detail: data && countLabel(data.pendingCount, "cobrança pendente", "cobranças pendentes"),
      icon: Clock,
      tone: "text-warning bg-warning/10",
    },
    {
      title: "Em atraso",
      value: data?.overdueTotal,
      detail: data && countLabel(data.overdueCount, "cobrança vencida", "cobranças vencidas"),
      icon: AlertTriangle,
      tone: "text-danger bg-danger/10",
    },
  ] satisfies {
    title: string;
    value: number | undefined;
    detail: string | undefined;
    icon: ComponentType<{ className?: string }>;
    tone: string;
  }[];

  return (
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-3", extra && "sm:grid-cols-2 xl:grid-cols-4")}>
      {items.map((item) => (
        <Card key={item.title} className="py-4">
          <CardContent className="flex items-start justify-between gap-3 px-4">
            <div className="min-w-0 space-y-1">
              <p className="text-xs font-medium text-muted-foreground">{item.title}</p>
              {isLoading || item.value === undefined ? (
                <Skeleton className="h-7 w-28" />
              ) : (
                <p className="text-xl font-bold tracking-tight text-foreground">
                  {formatCurrency(item.value)}
                </p>
              )}
              {isLoading ? (
                <Skeleton className="h-3 w-20" />
              ) : (
                <p className="text-xs text-muted-foreground">{item.detail}</p>
              )}
            </div>
            <div className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", item.tone)}>
              <item.icon className="size-4" />
            </div>
          </CardContent>
        </Card>
      ))}
      {extra}
    </div>
  );
}
