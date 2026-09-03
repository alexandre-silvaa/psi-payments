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
  Users,
  Phone,
  Mail,
  Edit2,
  Calendar,
} from "lucide-react";
import { CustomerForm } from "../components/customer-form";
import type { Customer } from "../types/customer.types";

const MOCK_CUSTOMERS: Customer[] = [
  {
    id: "1",
    name: "Mariana Silva Costa",
    email: "mariana.costa@email.com",
    phone: "(11) 98765-4321",
    billingType: "monthly",
    sessionPrice: 600,
    dueDay: 5,
    status: "active",
    notes: "Sessões semanais às terças-feiras 14h.",
    createdAt: "2026-01-15T10:00:00Z",
  },
  {
    id: "2",
    name: "Lucas Mendes Oliveira",
    email: "lucas.mendes@email.com",
    phone: "(11) 97654-3210",
    billingType: "package",
    sessionPrice: 800,
    dueDay: 10,
    status: "active",
    notes: "Pacote de 4 sessões quinzenais.",
    createdAt: "2026-02-01T14:30:00Z",
  },
  {
    id: "3",
    name: "Beatriz Rodrigues",
    email: "beatriz.rodrigues@email.com",
    phone: "(21) 99887-7665",
    billingType: "single",
    sessionPrice: 210,
    status: "active",
    notes: "Atendimento avulso sob demanda.",
    createdAt: "2026-03-10T09:15:00Z",
  },
  {
    id: "4",
    name: "Carlos Eduardo Souza",
    email: "carlos.edu@email.com",
    phone: "(31) 98877-6655",
    billingType: "monthly",
    sessionPrice: 600,
    dueDay: 2,
    status: "active",
    createdAt: "2026-02-20T16:00:00Z",
  },
  {
    id: "5",
    name: "Fernanda Albuquerque",
    email: "fernanda.alb@email.com",
    billingType: "single",
    sessionPrice: 210,
    status: "inactive",
    notes: "Pausou o tratamento em Julho.",
    createdAt: "2025-11-05T11:00:00Z",
  },
];

function formatCurrency(val: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(val);
}

function getBillingBadge(type: Customer["billingType"]) {
  switch (type) {
    case "monthly":
      return (
        <Badge variant="outline" className="border-blue-500/30 text-blue-600 dark:text-blue-400 bg-blue-500/10">
          Mensalidade
        </Badge>
      );
    case "package":
      return (
        <Badge variant="outline" className="border-purple-500/30 text-purple-600 dark:text-purple-400 bg-purple-500/10">
          Pacote
        </Badge>
      );
    case "single":
      return (
        <Badge variant="outline" className="border-zinc-500/30 text-zinc-600 dark:text-zinc-400 bg-zinc-500/10">
          Avulso
        </Badge>
      );
  }
}

export function CustomersPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const filteredCustomers = MOCK_CUSTOMERS.filter((c) =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Pacientes
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Gerencie o cadastro de pacientes, valores de sessão e planos de pagamento.
          </p>
        </div>

        <Button onClick={() => setIsCreateOpen(true)} size="sm">
          <Plus className="size-4 mr-2" />
          Novo Paciente
        </Button>
      </div>

      {/* Main Table Card */}
      <Card className="border-border/60 bg-card shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base font-semibold">
                Lista de Pacientes
              </CardTitle>
              <CardDescription className="text-xs">
                Total de {filteredCustomers.length} paciente(s) encontrado(s)
              </CardDescription>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome ou e-mail..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 h-8 text-xs"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="px-0 sm:px-6">
          <div className="rounded-lg border border-border/60 overflow-hidden mx-4 sm:mx-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead className="text-xs font-semibold">Paciente</TableHead>
                  <TableHead className="text-xs font-semibold">Contato</TableHead>
                  <TableHead className="text-xs font-semibold">Modalidade</TableHead>
                  <TableHead className="text-xs font-semibold">Valor</TableHead>
                  <TableHead className="text-xs font-semibold">Vencimento</TableHead>
                  <TableHead className="text-xs font-semibold">Status</TableHead>
                  <TableHead className="text-xs font-semibold text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCustomers.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="h-32 text-center text-muted-foreground text-xs"
                    >
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Users className="size-6 text-muted-foreground/40" />
                        <p>Nenhum paciente encontrado para a busca.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCustomers.map((customer) => (
                    <TableRow key={customer.id}>
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <div className="size-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-medium text-xs">
                            {customer.name
                              .split(" ")
                              .slice(0, 2)
                              .map((n) => n[0])
                              .join("")}
                          </div>
                          <div>
                            <p className="text-xs font-medium text-foreground">
                              {customer.name}
                            </p>
                            {customer.notes && (
                              <p className="text-[11px] text-muted-foreground truncate max-w-[180px]">
                                {customer.notes}
                              </p>
                            )}
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="space-y-0.5 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1.5">
                            <Mail className="size-3 text-muted-foreground/70" />
                            <span className="text-[11px]">{customer.email}</span>
                          </div>
                          {customer.phone && (
                            <div className="flex items-center gap-1.5">
                              <Phone className="size-3 text-muted-foreground/70" />
                              <span className="text-[11px]">{customer.phone}</span>
                            </div>
                          )}
                        </div>
                      </TableCell>

                      <TableCell>{getBillingBadge(customer.billingType)}</TableCell>

                      <TableCell className="text-xs font-semibold text-foreground">
                        {formatCurrency(customer.sessionPrice)}
                      </TableCell>

                      <TableCell className="text-xs text-muted-foreground">
                        {customer.dueDay ? (
                          <span className="flex items-center gap-1">
                            <Calendar className="size-3 text-muted-foreground/70" />
                            Dia {customer.dueDay}
                          </span>
                        ) : (
                          "—"
                        )}
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant={customer.status === "active" ? "outline" : "secondary"}
                          className={
                            customer.status === "active"
                              ? "border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 text-[10px]"
                              : "text-[10px]"
                          }
                        >
                          {customer.status === "active" ? "Ativo" : "Inativo"}
                        </Badge>
                      </TableCell>

                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-7"
                          onClick={() => setSelectedCustomer(customer)}
                        >
                          <Edit2 className="size-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Modal de Criação */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Novo Paciente</DialogTitle>
            <DialogDescription className="text-xs">
              Preencha os dados do paciente e as condições de pagamento.
            </DialogDescription>
          </DialogHeader>
          <CustomerForm
            onSuccess={() => setIsCreateOpen(false)}
            onCancel={() => setIsCreateOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Modal de Edição */}
      <Dialog
        open={!!selectedCustomer}
        onOpenChange={(open) => !open && setSelectedCustomer(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Paciente</DialogTitle>
            <DialogDescription className="text-xs">
              Atualize as informações cadastrais e financeiras.
            </DialogDescription>
          </DialogHeader>
          {selectedCustomer && (
            <CustomerForm
              customer={selectedCustomer}
              onSuccess={() => setSelectedCustomer(null)}
              onCancel={() => setSelectedCustomer(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
