import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import {
  TrendingUp,
  Clock,
  AlertTriangle,
  Users,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
} from "lucide-react";
import type {
  DashboardMetric,
  DashboardRecentPayment,
} from "../types/dashboard.types";

const MOCK_METRICS: DashboardMetric[] = [
  {
    title: "Recebido este mês",
    value: "R$ 4.850,00",
    description: "18 consultas pagas",
    trend: "+12.5% em relação ao mês anterior",
    trendPositive: true,
  },
  {
    title: "A receber",
    value: "R$ 1.950,00",
    description: "7 pagamentos pendentes",
    trend: "Dentro do prazo esperado",
    trendPositive: null,
  },
  {
    title: "Em atraso",
    value: "R$ 420,00",
    description: "2 pagamentos vencidos",
    trend: "Atenção necessária",
    trendPositive: false,
  },
  {
    title: "Pacientes ativos",
    value: "24",
    description: "+3 novos este mês",
    trend: "+8% vs mês passado",
    trendPositive: true,
  },
];

const MOCK_RECENT_PAYMENTS: DashboardRecentPayment[] = [
  {
    id: "1",
    patientName: "Mariana Silva Costa",
    type: "monthly",
    amount: 600,
    status: "paid",
    dueDate: "05/09/2026",
  },
  {
    id: "2",
    patientName: "Lucas Mendes Oliveira",
    type: "package",
    amount: 800,
    status: "pending",
    dueDate: "10/09/2026",
  },
  {
    id: "3",
    patientName: "Beatriz Rodrigues",
    type: "single",
    amount: 210,
    status: "overdue",
    dueDate: "28/08/2026",
  },
  {
    id: "4",
    patientName: "Carlos Eduardo Souza",
    type: "monthly",
    amount: 600,
    status: "paid",
    dueDate: "02/09/2026",
  },
  {
    id: "5",
    patientName: "Fernanda Albuquerque",
    type: "single",
    amount: 210,
    status: "pending",
    dueDate: "12/09/2026",
  },
];

function formatCurrency(val: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(val);
}

function getMetricIcon(idx: number) {
  switch (idx) {
    case 0:
      return (
        <TrendingUp className="size-4 text-emerald-600 dark:text-emerald-400" />
      );
    case 1:
      return <Clock className="size-4 text-amber-600 dark:text-amber-400" />;
    case 2:
      return (
        <AlertTriangle className="size-4 text-rose-600 dark:text-rose-400" />
      );
    case 3:
      return <Users className="size-4 text-primary" />;
    default:
      return null;
  }
}

function getStatusBadge(status: DashboardRecentPayment["status"]) {
  switch (status) {
    case "paid":
      return (
        <Badge
          variant="outline"
          className="border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10"
        >
          <CheckCircle2 className="mr-1 size-3" />
          Pago
        </Badge>
      );
    case "pending":
      return (
        <Badge
          variant="outline"
          className="border-amber-500/30 text-amber-600 dark:text-amber-400 bg-amber-500/10"
        >
          <Clock className="mr-1 size-3" />
          Pendente
        </Badge>
      );
    case "overdue":
      return (
        <Badge
          variant="outline"
          className="border-rose-500/30 text-rose-600 dark:text-rose-400 bg-rose-500/10"
        >
          <AlertTriangle className="mr-1 size-3" />
          Atrasado
        </Badge>
      );
  }
}

function getTypeLabel(type: DashboardRecentPayment["type"]) {
  switch (type) {
    case "monthly":
      return "Mensalidade";
    case "package":
      return "Pacote";
    case "single":
      return "Sessão Avulsa";
  }
}

export function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Dashboard
        </h1>
        <p className="text-sm text-muted-foreground">
          Visão geral do consultório, faturamento e atendimentos.
        </p>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {MOCK_METRICS.map((metric, idx) => (
          <Card
            key={metric.title}
            className="border-border/60 bg-card shadow-sm hover:shadow-md transition-all"
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                {metric.title}
              </CardTitle>
              <div className="size-8 rounded-lg bg-muted/60 flex items-center justify-center">
                {getMetricIcon(idx)}
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight text-foreground">
                {metric.value}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {metric.description}
              </p>
              {metric.trend && (
                <div className="flex items-center gap-1 text-[11px] font-medium mt-2 pt-2 border-t border-border/40">
                  {metric.trendPositive === true && (
                    <>
                      <ArrowUpRight className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-emerald-600 dark:text-emerald-400">
                        {metric.trend}
                      </span>
                    </>
                  )}
                  {metric.trendPositive === false && (
                    <>
                      <ArrowDownRight className="size-3.5 text-rose-600 dark:text-rose-400" />
                      <span className="text-rose-600 dark:text-rose-400">
                        {metric.trend}
                      </span>
                    </>
                  )}
                  {metric.trendPositive === null && (
                    <span className="text-muted-foreground">
                      {metric.trend}
                    </span>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Payments Section */}
      <Card className="border-border/60 bg-card shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold tracking-tight">
            Pagamentos Recentes
          </CardTitle>
          <CardDescription className="text-xs">
            Últimas movimentações e status de cobrança dos pacientes
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="divide-y divide-border/60">
            {MOCK_RECENT_PAYMENTS.map((payment) => (
              <div
                key={payment.id}
                className="py-3 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 first:pt-0 last:pb-0"
              >
                <div className="flex items-center gap-3">
                  <div className="size-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-medium text-xs">
                    {payment.patientName
                      .split(" ")
                      .slice(0, 2)
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground leading-none">
                      {payment.patientName}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {getTypeLabel(payment.type)} • Vencimento{" "}
                      {payment.dueDate}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 self-end sm:self-auto w-full sm:w-auto">
                  <span className="text-sm font-semibold text-foreground">
                    {formatCurrency(payment.amount)}
                  </span>
                  {getStatusBadge(payment.status)}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
