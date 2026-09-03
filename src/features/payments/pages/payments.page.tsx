import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Badge } from "@/shared/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import {
  Plus,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  CreditCard,
  Calendar,
  DollarSign,
  ArrowUpRight,
  Filter,
} from "lucide-react";
import { PaymentForm } from "../components/payment-form";
import type { Payment, PaymentStatus } from "../types/payment.types";

const MOCK_PAYMENTS: Payment[] = [
  {
    id: "1",
    customerId: "1",
    customerName: "Mariana Silva Costa",
    amount: 600,
    dueDate: "2026-09-05",
    paidAt: "2026-09-03",
    status: "paid",
    method: "pix",
    billingType: "monthly",
    referenceMonth: "09/2026",
    notes: "Mensalidade de setembro paga via PIX.",
    createdAt: "2026-09-01T10:00:00Z",
  },
  {
    id: "2",
    customerId: "2",
    customerName: "Lucas Mendes Oliveira",
    amount: 800,
    dueDate: "2026-09-10",
    paidAt: null,
    status: "pending",
    method: "pix",
    billingType: "package",
    referenceMonth: "09/2026",
    notes: "Pacote de 4 sessões.",
    createdAt: "2026-09-01T10:00:00Z",
  },
  {
    id: "3",
    customerId: "3",
    customerName: "Beatriz Rodrigues",
    amount: 210,
    dueDate: "2026-08-28",
    paidAt: null,
    status: "overdue",
    method: "credit_card",
    billingType: "single",
    referenceMonth: "08/2026",
    notes: "Sessão avulsa de 28/08.",
    createdAt: "2026-08-28T18:00:00Z",
  },
  {
    id: "4",
    customerId: "4",
    customerName: "Carlos Eduardo Souza",
    amount: 600,
    dueDate: "2026-09-02",
    paidAt: "2026-09-02",
    status: "paid",
    method: "bank_transfer",
    billingType: "monthly",
    referenceMonth: "09/2026",
    createdAt: "2026-09-01T09:00:00Z",
  },
  {
    id: "5",
    customerId: "1",
    customerName: "Mariana Silva Costa",
    amount: 600,
    dueDate: "2026-08-05",
    paidAt: "2026-08-05",
    status: "paid",
    method: "pix",
    billingType: "monthly",
    referenceMonth: "08/2026",
    createdAt: "2026-08-01T10:00:00Z",
  },
];

function formatCurrency(val: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(val);
}

function formatDate(dateStr: string) {
  if (!dateStr) return "—";
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year}`;
}

function getStatusBadge(status: PaymentStatus) {
  switch (status) {
    case "paid":
      return (
        <Badge variant="outline" className="border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 text-[10px]">
          <CheckCircle2 className="mr-1 size-3" />
          Pago
        </Badge>
      );
    case "pending":
      return (
        <Badge variant="outline" className="border-amber-500/30 text-amber-600 dark:text-amber-400 bg-amber-500/10 text-[10px]">
          <Clock className="mr-1 size-3" />
          Pendente
        </Badge>
      );
    case "overdue":
      return (
        <Badge variant="outline" className="border-rose-500/30 text-rose-600 dark:text-rose-400 bg-rose-500/10 text-[10px]">
          <AlertTriangle className="mr-1 size-3" />
          Atrasado
        </Badge>
      );
  }
}

function getMethodLabel(method?: Payment["method"]) {
  switch (method) {
    case "pix":
      return "PIX";
    case "credit_card":
      return "Crédito";
    case "debit_card":
      return "Débito";
    case "bank_transfer":
      return "Transferência";
    case "cash":
      return "Dinheiro";
    default:
      return "A definir";
  }
}

export function PaymentsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<PaymentStatus | "all">("all");
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const filteredPayments = MOCK_PAYMENTS.filter((p) => {
    const matchesSearch =
      p.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.referenceMonth && p.referenceMonth.includes(searchTerm));
    const matchesStatus = statusFilter === "all" || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalReceived = MOCK_PAYMENTS.filter((p) => p.status === "paid").reduce(
    (acc, p) => acc + p.amount,
    0
  );
  const totalPending = MOCK_PAYMENTS.filter((p) => p.status === "pending").reduce(
    (acc, p) => acc + p.amount,
    0
  );
  const totalOverdue = MOCK_PAYMENTS.filter((p) => p.status === "overdue").reduce(
    (acc, p) => acc + p.amount,
    0
  );

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Cobranças e Pagamentos
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Acompanhe status de pagamentos, emita cobranças e dê baixa em sessões.
          </p>
        </div>

        <Button onClick={() => setIsCreateOpen(true)} size="sm">
          <Plus className="size-4 mr-2" />
          Nova Cobrança
        </Button>
      </div>

      {/* Summary KPI Mini-cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-border/60 bg-card shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Total Recebido
            </CardTitle>
            <div className="size-7 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="size-3.5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-foreground">
              {formatCurrency(totalReceived)}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              A Receber (Pendente)
            </CardTitle>
            <div className="size-7 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <Clock className="size-3.5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-foreground">
              {formatCurrency(totalPending)}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Total em Atraso
            </CardTitle>
            <div className="size-7 rounded-lg bg-rose-500/10 flex items-center justify-center text-rose-600 dark:text-rose-400">
              <AlertTriangle className="size-3.5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-foreground">
              {formatCurrency(totalOverdue)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Table Card */}
      <Card className="border-border/60 bg-card shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base font-semibold">
                Histórico de Cobranças
              </CardTitle>
              <CardDescription className="text-xs">
                {filteredPayments.length} registro(s) listado(s)
              </CardDescription>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2">
              <div className="relative w-full sm:w-56">
                <Search className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
                <Input
                  placeholder="Buscar paciente ou mês..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 h-8 text-xs"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as PaymentStatus | "all")}
                className="w-full sm:w-auto h-8 rounded-md border border-input bg-background px-2.5 text-xs shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="all">Todos os status</option>
                <option value="paid">Pagos</option>
                <option value="pending">Pendentes</option>
                <option value="overdue">Atrasados</option>
              </select>
            </div>
          </div>
        </CardHeader>

        <CardContent className="px-0 sm:px-6">
          <div className="rounded-lg border border-border/60 overflow-hidden mx-4 sm:mx-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead className="text-xs font-semibold">Paciente</TableHead>
                  <TableHead className="text-xs font-semibold">Referência</TableHead>
                  <TableHead className="text-xs font-semibold">Valor</TableHead>
                  <TableHead className="text-xs font-semibold">Vencimento</TableHead>
                  <TableHead className="text-xs font-semibold">Forma</TableHead>
                  <TableHead className="text-xs font-semibold">Status</TableHead>
                  <TableHead className="text-xs font-semibold text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayments.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="h-32 text-center text-muted-foreground text-xs"
                    >
                      <div className="flex flex-col items-center justify-center gap-2">
                        <CreditCard className="size-6 text-muted-foreground/40" />
                        <p>Nenhuma cobrança encontrada com os filtros selecionados.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPayments.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell>
                        <p className="text-xs font-medium text-foreground">
                          {payment.customerName}
                        </p>
                        {payment.notes && (
                          <p className="text-[11px] text-muted-foreground truncate max-w-[180px]">
                            {payment.notes}
                          </p>
                        )}
                      </TableCell>

                      <TableCell className="text-xs text-muted-foreground">
                        {payment.referenceMonth || "—"}
                      </TableCell>

                      <TableCell className="text-xs font-semibold text-foreground">
                        {formatCurrency(payment.amount)}
                      </TableCell>

                      <TableCell className="text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="size-3 text-muted-foreground/70" />
                          {formatDate(payment.dueDate)}
                        </span>
                      </TableCell>

                      <TableCell className="text-xs text-muted-foreground">
                        {getMethodLabel(payment.method)}
                      </TableCell>

                      <TableCell>{getStatusBadge(payment.status)}</TableCell>

                      <TableCell className="text-right">
                        {payment.status !== "paid" && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-[11px] px-2"
                            onClick={() => alert(`Dar baixa no pagamento de ${payment.customerName}`)}
                          >
                            <CheckCircle2 className="size-3 mr-1 text-emerald-600" />
                            Dar Baixa
                          </Button>
                        )}
                        {payment.status === "paid" && (
                          <span className="text-[11px] text-muted-foreground">
                            Pago em {formatDate(payment.paidAt || "")}
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Modal de Criação de Cobrança */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Nova Cobrança</DialogTitle>
            <DialogDescription className="text-xs">
              Gere uma cobrança avulsa, pacote ou mensalidade para o paciente.
            </DialogDescription>
          </DialogHeader>
          <PaymentForm
            onSuccess={() => setIsCreateOpen(false)}
            onCancel={() => setIsCreateOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
