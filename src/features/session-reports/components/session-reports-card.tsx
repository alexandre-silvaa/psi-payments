import { useState } from "react";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { AlertTriangle, FileText } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { Card, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { ListPagination } from "@/shared/components/list-pagination/list-pagination";
import { cn } from "@/shared/lib/utils";
import { useSessionReports } from "../hooks/use-session-reports";
import { SessionReportDialog } from "./session-report-dialog";
import type { SessionReport } from "../types/session-report.types";

export function SessionReportsCard({ customerId }: { customerId: string }) {
  const [selected, setSelected] = useState<SessionReport | null>(null);
  const {
    data: reports,
    isLoading,
    isFetching,
    error,
    page,
    pageSize,
    total,
    totalPages,
    hasNextPage,
    hasPreviousPage,
    nextPage,
    previousPage,
  } = useSessionReports(customerId);

  return (
    <Card className="gap-0 py-0">
      <CardHeader className="border-b border-border py-4">
        <CardTitle className="flex items-center gap-2 text-base">
          <FileText className="size-4 text-muted-foreground" />
          Relatórios de atendimento
        </CardTitle>
      </CardHeader>

      {isLoading ? (
        <div className="space-y-3 p-4">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      ) : error ? (
        <p className="p-6 text-center text-sm text-muted-foreground">
          Não foi possível carregar os relatórios.
        </p>
      ) : reports.length === 0 ? (
        <p className="p-6 text-center text-sm text-muted-foreground">
          Nenhum relatório ainda. Envie um áudio no assistente para gerar o primeiro.
        </p>
      ) : (
        <ul className={cn("divide-y divide-border", isFetching && "opacity-70")}>
          {reports.map((report) => (
            <li key={report.id}>
              <button
                type="button"
                onClick={() => setSelected(report)}
                className="flex w-full flex-col gap-1 p-4 text-left transition-colors hover:bg-muted/50"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium text-foreground">
                    {format(parseISO(report.session_date), "dd 'de' MMM 'de' yyyy", {
                      locale: ptBR,
                    })}
                  </span>
                  <Badge
                    variant="outline"
                    className={
                      report.status === "FINAL"
                        ? "border-success/30 bg-success/10 text-success"
                        : "border-warning/30 bg-warning/10 text-warning"
                    }
                  >
                    {report.status === "FINAL" ? "Finalizado" : "Rascunho"}
                  </Badge>
                  {report.risk_flags.length > 0 && (
                    <Badge variant="outline" className="border-danger/30 bg-danger/10 text-danger">
                      <AlertTriangle />
                      Risco
                    </Badge>
                  )}
                </div>
                <p className="line-clamp-2 text-xs text-muted-foreground">
                  {report.summary || "Sem resumo — abra para completar."}
                </p>
              </button>
            </li>
          ))}
        </ul>
      )}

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
          itemLabel={["relatório", "relatórios"]}
        />
      )}

      <SessionReportDialog
        report={selected}
        customerId={customerId}
        onOpenChange={(open) => !open && setSelected(null)}
      />
    </Card>
  );
}
