import { useRef, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Edit2,
  Mail,
  Phone,
  Plus,
  RotateCw,
  Search,
  Users,
} from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/shared/components/ui/native-select";
import { Skeleton } from "@/shared/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { ListPagination } from "@/shared/components/list-pagination/list-pagination";
import { cn } from "@/shared/lib/utils";
import type { BillingPlanType } from "@/shared/types/domain.enums";
import { CustomerAvatar } from "../components/customer-avatar";
import { CustomerFormDialog } from "../components/customer-form-dialog";
import { CustomerStatusBadge } from "../components/customer-status-badge";
import {
  BILLING_TYPE_LABELS,
  describeBillingPlan,
} from "../constants/billing-plan.labels";
import { useCustomers } from "../hooks/use-customers";
import type {
  CustomerFilters,
  CustomerWithBillingPlan,
} from "../types/customer.types";

const SEARCH_DEBOUNCE_MS = 350;

function parseStatusFilter(value: string): CustomerFilters["isActive"] {
  if (value === "active") return true;
  if (value === "inactive") return false;
  return "all";
}

export function CustomersPage() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [dialogState, setDialogState] = useState<
    { open: false } | { open: true; customer: CustomerWithBillingPlan | null }
  >({ open: false });

  const {
    data: customers,
    filters,
    isLoading,
    isFetching,
    error,
    refetch,
    page,
    pageSize,
    totalPages,
    total,
    hasNextPage,
    hasPreviousPage,
    nextPage,
    previousPage,
    setPageSize,
    updateFilters,
  } = useCustomers();

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(
      () => updateFilters({ search: value.trim() }),
      SEARCH_DEBOUNCE_MS,
    );
  };

  const statusValue =
    filters.isActive === true ? "active" : filters.isActive === false ? "inactive" : "all";

  const openEdit = (customer: CustomerWithBillingPlan) =>
    setDialogState({ open: true, customer });

  const hasActiveFilters =
    !!filters.search || filters.isActive !== "all" || filters.billingType !== "all";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Pacientes</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Gerencie o cadastro de pacientes, valores de sessão e planos de pagamento.
          </p>
        </div>

        <Button onClick={() => setDialogState({ open: true, customer: null })}>
          <Plus className="size-4" />
          Novo paciente
        </Button>
      </div>

      <Card className="gap-0 py-0">
        {/* Filtros */}
        <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Buscar por nome ou e-mail..."
              aria-label="Buscar pacientes"
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="h-8 pl-8 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <NativeSelect
              size="sm"
              aria-label="Filtrar por status"
              value={statusValue}
              onChange={(e) => updateFilters({ isActive: parseStatusFilter(e.target.value) })}
            >
              <NativeSelectOption value="all">Todos os status</NativeSelectOption>
              <NativeSelectOption value="active">Ativos</NativeSelectOption>
              <NativeSelectOption value="inactive">Inativos</NativeSelectOption>
            </NativeSelect>

            <NativeSelect
              size="sm"
              aria-label="Filtrar por modalidade"
              value={filters.billingType ?? "all"}
              onChange={(e) =>
                updateFilters({
                  billingType: e.target.value as BillingPlanType | "all",
                })
              }
            >
              <NativeSelectOption value="all">Todas as modalidades</NativeSelectOption>
              {Object.entries(BILLING_TYPE_LABELS).map(([value, label]) => (
                <NativeSelectOption key={value} value={value}>
                  {label}
                </NativeSelectOption>
              ))}
            </NativeSelect>

            {isFetching && !isLoading && (
              <RotateCw
                aria-label="Atualizando"
                className="size-3.5 animate-spin text-muted-foreground"
              />
            )}
          </div>
        </div>

        <CardContent className={cn("p-0 transition-opacity", isFetching && !isLoading && "opacity-70")}>
          {isLoading ? (
            <ListSkeleton />
          ) : error ? (
            <EmptyState
              title="Não foi possível carregar os pacientes."
              action={
                <Button variant="outline" size="sm" onClick={() => refetch()}>
                  <RotateCw className="size-3.5" />
                  Tentar novamente
                </Button>
              }
            />
          ) : customers.length === 0 ? (
            <EmptyState
              title={
                hasActiveFilters
                  ? "Nenhum paciente encontrado com esses filtros."
                  : "Nenhum paciente cadastrado ainda."
              }
              action={
                !hasActiveFilters && (
                  <Button size="sm" onClick={() => setDialogState({ open: true, customer: null })}>
                    <Plus className="size-3.5" />
                    Cadastrar primeiro paciente
                  </Button>
                )
              }
            />
          ) : (
            <>
              {/* Mobile: lista de cards */}
              <ul className="divide-y divide-border md:hidden">
                {customers.map((customer) => (
                  <li key={customer.id} className="flex items-center gap-3 p-4">
                    <Link
                      to={`/customers/${customer.id}`}
                      className="flex min-w-0 flex-1 items-center gap-3"
                    >
                      <CustomerAvatar name={customer.name} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-sm font-medium text-foreground">
                            {customer.name}
                          </p>
                          <CustomerStatusBadge isActive={customer.is_active} />
                        </div>
                        <p className="truncate text-xs text-muted-foreground">
                          {customer.billingPlan
                            ? `${BILLING_TYPE_LABELS[customer.billingPlan.type] ?? customer.billingPlan.type} · ${describeBillingPlan(customer.billingPlan)}`
                            : customer.email ?? "Sem plano de cobrança"}
                        </p>
                      </div>
                    </Link>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Editar ${customer.name}`}
                      onClick={() => openEdit(customer)}
                    >
                      <Edit2 className="size-4" />
                    </Button>
                  </li>
                ))}
              </ul>

              {/* Desktop: tabela */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40 hover:bg-muted/40">
                      <TableHead className="pl-4">Paciente</TableHead>
                      <TableHead>Contato</TableHead>
                      <TableHead>Plano</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="pr-4 text-right">
                        <span className="sr-only">Ações</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {customers.map((customer) => (
                      <TableRow
                        key={customer.id}
                        className="cursor-pointer"
                        onClick={() => navigate(`/customers/${customer.id}`)}
                      >
                        <TableCell className="pl-4">
                          <div className="flex items-center gap-2.5">
                            <CustomerAvatar name={customer.name} className="size-8" />
                            <div className="min-w-0">
                              <Link
                                to={`/customers/${customer.id}`}
                                onClick={(e) => e.stopPropagation()}
                                className="text-sm font-medium text-foreground hover:underline"
                              >
                                {customer.name}
                              </Link>
                              {customer.notes && (
                                <p className="max-w-56 truncate text-xs text-muted-foreground">
                                  {customer.notes}
                                </p>
                              )}
                            </div>
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="space-y-0.5 text-xs text-muted-foreground">
                            {customer.email && (
                              <div className="flex items-center gap-1.5">
                                <Mail className="size-3" />
                                <span className="max-w-48 truncate">{customer.email}</span>
                              </div>
                            )}
                            {customer.phone && (
                              <div className="flex items-center gap-1.5">
                                <Phone className="size-3" />
                                <span>{customer.phone}</span>
                              </div>
                            )}
                          </div>
                        </TableCell>

                        <TableCell>
                          {customer.billingPlan ? (
                            <div className="text-xs">
                              <p className="font-medium text-foreground">
                                {BILLING_TYPE_LABELS[customer.billingPlan.type] ??
                                  customer.billingPlan.type}
                              </p>
                              <p className="text-muted-foreground">
                                {describeBillingPlan(customer.billingPlan)}
                              </p>
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </TableCell>

                        <TableCell>
                          <CustomerStatusBadge isActive={customer.is_active} />
                        </TableCell>

                        <TableCell className="pr-4 text-right">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Editar ${customer.name}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              openEdit(customer);
                            }}
                          >
                            <Edit2 className="size-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>

        {!isLoading && !error && total > 0 && (
          <ListPagination
            page={page}
            totalPages={totalPages}
            total={total}
            pageSize={pageSize}
            hasNextPage={hasNextPage}
            hasPreviousPage={hasPreviousPage}
            onNext={nextPage}
            onPrevious={previousPage}
            onPageSizeChange={setPageSize}
            disabled={isFetching}
            itemLabel={["paciente", "pacientes"]}
          />
        )}
      </Card>

      <CustomerFormDialog
        open={dialogState.open}
        customer={dialogState.open ? dialogState.customer : null}
        onOpenChange={(open) => !open && setDialogState({ open: false })}
      />
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="divide-y divide-border" aria-label="Carregando pacientes">
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="flex items-center gap-3 p-4">
          <Skeleton className="size-9 rounded-full" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-40" />
            <Skeleton className="h-3 w-56" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-4 py-14 text-center">
      <Users className="size-7 text-muted-foreground/50" />
      <p className="text-sm text-muted-foreground">{title}</p>
      {action}
    </div>
  );
}
