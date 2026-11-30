import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { format, parse } from "date-fns";
import { AlertTriangle, ArrowRight, CalendarClock, Sparkles, Users } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { useActiveCustomersCount } from "@/features/customers/hooks/use-active-customers-count";
import { GeneratePaymentsDialog } from "@/features/payments/components/generate-payments-dialog";
import { PaymentSummaryCards } from "@/features/payments/components/payment-summary-cards";
import { PaymentsList } from "@/features/payments/components/payments-list";
import { useOpenPayments } from "@/features/payments/hooks/use-open-payments";

const LIST_LIMIT = 5;

export function DashboardPage() {
  // <input type="month"> → "YYYY-MM"
  const [month, setMonth] = useState(() => format(new Date(), "yyyy-MM"));
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const reference = month ? parse(month, "yyyy-MM", new Date()) : new Date();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Dashboard</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Visão geral de recebimentos, pendências e vencimentos.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="space-y-1.5">
            <Label htmlFor="dashboard-month" className="text-xs text-muted-foreground">
              Mês de recebimento
            </Label>
            <Input
              id="dashboard-month"
              type="month"
              className="h-9 sm:w-44"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
            />
          </div>
          <Button variant="outline" onClick={() => setIsGenerateOpen(true)}>
            <Sparkles className="size-4" />
            Gerar cobranças
          </Button>
        </div>
      </div>

      <PaymentSummaryCards reference={reference} extra={<ActiveCustomersCard />} />

      <div className="grid gap-6 xl:grid-cols-2">
        <OpenPaymentsCard
          overdue
          icon={<AlertTriangle className="size-4 text-danger" />}
          title="Cobranças em atraso"
          description="Pendentes com vencimento passado, das mais antigas para as mais recentes."
          emptyMessage="Nenhuma cobrança em atraso."
        />
        <OpenPaymentsCard
          overdue={false}
          icon={<CalendarClock className="size-4 text-muted-foreground" />}
          title="Próximos vencimentos"
          description="Cobranças pendentes a partir de hoje."
          emptyMessage="Nenhum vencimento pendente."
        />
      </div>

      <GeneratePaymentsDialog open={isGenerateOpen} onOpenChange={setIsGenerateOpen} />
    </div>
  );
}

function ActiveCustomersCard() {
  const { data, isLoading } = useActiveCustomersCount();

  return (
    <Card className="py-4">
      <CardContent className="flex items-start justify-between gap-3 px-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">Pacientes ativos</p>
          {isLoading || data === undefined ? (
            <Skeleton className="h-7 w-12" />
          ) : (
            <p className="text-xl font-bold tracking-tight text-foreground">{data}</p>
          )}
          <Link to="/customers" className="text-xs text-muted-foreground hover:text-foreground hover:underline">
            Ver pacientes
          </Link>
        </div>
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Users className="size-4" />
        </div>
      </CardContent>
    </Card>
  );
}

function OpenPaymentsCard({
  overdue,
  icon,
  title,
  description,
  emptyMessage,
}: {
  overdue: boolean;
  icon: ReactNode;
  title: string;
  description: string;
  emptyMessage: string;
}) {
  const { data, isLoading, isFetching, error, refetch } = useOpenPayments({
    overdue,
    limit: LIST_LIMIT,
  });
  const total = data?.total ?? 0;

  return (
    <Card className="gap-0 py-0">
      <CardHeader className="border-b border-border py-4">
        <CardTitle className="flex items-center gap-2 text-base">
          {icon}
          {title}
          {total > 0 && (
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
              {total}
            </span>
          )}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>

      <PaymentsList
        payments={data?.data ?? []}
        isLoading={isLoading}
        isFetching={isFetching && !isLoading}
        error={error}
        onRetry={() => refetch()}
        emptyMessage={emptyMessage}
      />

      {total > LIST_LIMIT && (
        <div className="border-t border-border p-3 text-right">
          <Button variant="ghost" size="sm" nativeButton={false} render={<Link to="/payments" />}>
            Ver todas ({total})
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      )}
    </Card>
  );
}
