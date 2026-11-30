import { useRef, useState } from "react";
import { Plus, RotateCw, Search, Sparkles, X } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/shared/components/ui/native-select";
import { ListPagination } from "@/shared/components/list-pagination/list-pagination";
import { PAYMENT_STATUS_LABELS } from "../constants/payment.labels";
import { GeneratePaymentsDialog } from "../components/generate-payments-dialog";
import { PaymentFormDialog } from "../components/payment-form-dialog";
import { PaymentSummaryCards } from "../components/payment-summary-cards";
import { PaymentsList } from "../components/payments-list";
import { usePayments } from "../hooks/use-payments";
import type { PaymentDisplayStatus } from "../types/payment.types";

const SEARCH_DEBOUNCE_MS = 350;

export function PaymentsPage() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const {
    data: payments,
    filters,
    isLoading,
    isFetching,
    error,
    refetch,
    page,
    pageSize,
    total,
    totalPages,
    hasNextPage,
    hasPreviousPage,
    nextPage,
    previousPage,
    setPageSize,
    updateFilters,
    resetFilters,
  } = usePayments();

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(
      () => updateFilters({ search: value.trim() }),
      SEARCH_DEBOUNCE_MS,
    );
  };

  const hasActiveFilters =
    !!filters.search || filters.status !== "all" || !!filters.dueFrom || !!filters.dueTo;

  const clearFilters = () => {
    clearTimeout(searchTimer.current);
    setSearchTerm("");
    resetFilters();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Cobranças e pagamentos
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Acompanhe vencimentos, registre pagamentos e cancele cobranças.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button variant="outline" onClick={() => setIsGenerateOpen(true)}>
            <Sparkles className="size-4" />
            Gerar cobranças do mês
          </Button>
          <Button onClick={() => setIsCreateOpen(true)}>
            <Plus className="size-4" />
            Nova cobrança
          </Button>
        </div>
      </div>

      <PaymentSummaryCards />

      <Card className="gap-0 py-0">
        {/* Filtros */}
        <div className="grid gap-3 border-b border-border p-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_auto_auto_auto_auto] lg:items-end">
          <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
            <Label htmlFor="payments-search" className="text-xs text-muted-foreground">
              Paciente
            </Label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="payments-search"
                type="search"
                placeholder="Buscar por nome..."
                value={searchTerm}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="h-8 pl-8 text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="payments-status" className="text-xs text-muted-foreground">
              Status
            </Label>
            <NativeSelect
              id="payments-status"
              size="sm"
              className="w-full"
              value={filters.status ?? "all"}
              onChange={(e) =>
                updateFilters({ status: e.target.value as PaymentDisplayStatus | "all" })
              }
            >
              <NativeSelectOption value="all">Todos</NativeSelectOption>
              {Object.entries(PAYMENT_STATUS_LABELS).map(([value, label]) => (
                <NativeSelectOption key={value} value={value}>
                  {label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="payments-from" className="text-xs text-muted-foreground">
              Vencimento de
            </Label>
            <Input
              id="payments-from"
              type="date"
              className="h-8 text-sm"
              value={filters.dueFrom ?? ""}
              max={filters.dueTo || undefined}
              onChange={(e) => updateFilters({ dueFrom: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="payments-to" className="text-xs text-muted-foreground">
              até
            </Label>
            <Input
              id="payments-to"
              type="date"
              className="h-8 text-sm"
              value={filters.dueTo ?? ""}
              min={filters.dueFrom || undefined}
              onChange={(e) => updateFilters({ dueTo: e.target.value })}
            />
          </div>

          <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-1">
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                <X className="size-3.5" />
                Limpar
              </Button>
            )}
            {isFetching && !isLoading && (
              <RotateCw
                aria-label="Atualizando"
                className="size-3.5 animate-spin text-muted-foreground"
              />
            )}
          </div>
        </div>

        <PaymentsList
          payments={payments}
          isLoading={isLoading}
          isFetching={isFetching && !isLoading}
          error={error}
          onRetry={() => refetch()}
          emptyMessage={
            hasActiveFilters
              ? "Nenhuma cobrança encontrada com esses filtros."
              : "Nenhuma cobrança registrada ainda."
          }
          emptyAction={
            !hasActiveFilters && (
              <Button size="sm" onClick={() => setIsCreateOpen(true)}>
                <Plus className="size-3.5" />
                Criar primeira cobrança
              </Button>
            )
          }
        />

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
            itemLabel={["cobrança", "cobranças"]}
          />
        )}
      </Card>

      <PaymentFormDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />
      <GeneratePaymentsDialog open={isGenerateOpen} onOpenChange={setIsGenerateOpen} />
    </div>
  );
}
