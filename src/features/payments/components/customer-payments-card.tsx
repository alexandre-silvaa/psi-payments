import { useState } from "react";
import { CalendarDays, Plus, Sparkles } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { ListPagination } from "@/shared/components/list-pagination/list-pagination";
import { useCustomerPayments } from "../hooks/use-payments";
import { GeneratePaymentsDialog } from "./generate-payments-dialog";
import { PaymentFormDialog } from "./payment-form-dialog";
import { PaymentsList } from "./payments-list";

/** Histórico de cobranças exibido na página de detalhes do paciente. */
export function CustomerPaymentsCard({
  customerId,
  canCreate,
  billingPlanId,
}: {
  customerId: string;
  /** Plano ativo; habilita "Gerar mês" (exceto sessão avulsa). */
  billingPlanId?: string | null;
  /** Pacientes inativos não aparecem no seletor de cobrança. */
  canCreate: boolean;
}) {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const {
    data: payments,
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
  } = useCustomerPayments(customerId);

  return (
    <Card className="gap-0 py-0">
      <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-border py-4">
        <CardTitle className="flex items-center gap-2 text-base">
          <CalendarDays className="size-4 text-muted-foreground" />
          Histórico de pagamentos
        </CardTitle>
        {canCreate && (
          <div className="flex gap-2">
            {billingPlanId && (
              <Button
                size="sm"
                variant="ghost"
                aria-label="Gerar cobranças do mês"
                onClick={() => setIsGenerateOpen(true)}
              >
                <Sparkles className="size-3.5" />
                <span className="hidden sm:inline">Gerar mês</span>
              </Button>
            )}
            <Button size="sm" variant="outline" onClick={() => setIsCreateOpen(true)}>
              <Plus className="size-3.5" />
              Nova cobrança
            </Button>
          </div>
        )}
      </CardHeader>

      <PaymentsList
        payments={payments}
        isLoading={isLoading}
        isFetching={isFetching && !isLoading}
        error={error}
        onRetry={() => refetch()}
        emptyMessage="Nenhuma cobrança registrada para este paciente."
        showCustomer={false}
      />

      {!isLoading && !error && totalPages > 1 && (
        <ListPagination
          page={page}
          totalPages={totalPages}
          total={total}
          pageSize={pageSize}
          hasNextPage={hasNextPage}
          hasPreviousPage={hasPreviousPage}
          onNext={nextPage}
          onPrevious={previousPage}
          disabled={isFetching}
          itemLabel={["cobrança", "cobranças"]}
        />
      )}

      <PaymentFormDialog
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        defaultCustomerId={customerId}
      />

      {billingPlanId && (
        <GeneratePaymentsDialog
          open={isGenerateOpen}
          onOpenChange={setIsGenerateOpen}
          planId={billingPlanId}
        />
      )}
    </Card>
  );
}
