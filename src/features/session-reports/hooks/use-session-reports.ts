import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAppMutation } from "@/shared/hooks/use-app-mutation";
import { useAppQuery } from "@/shared/hooks/use-app-query";
import { usePaginatedQuery } from "@/shared/hooks/use-paginated-query";
import { sessionReportRepository } from "../repository/session-report.repository";
import { sessionReportKeys } from "./session-report.keys";
import type {
  SessionReport,
  SessionReportFilters,
  UpdateSessionReportDTO,
} from "../types/session-report.types";

export function useSessionReports(customerId: string) {
  return usePaginatedQuery<SessionReport, SessionReportFilters>({
    queryKey: sessionReportKeys.reports(customerId),
    queryFn: (params) =>
      sessionReportRepository.list({ ...params, filters: { customerId } }),
    initialFilters: { customerId },
    initialPageSize: 5,
  });
}

export function useSessionReport(customerId: string, id: string | null) {
  return useAppQuery({
    queryKey: sessionReportKeys.detail(customerId, id ?? ""),
    queryFn: () => sessionReportRepository.getById(id as string),
    enabled: !!id,
  });
}

export function useUpdateSessionReport(customerId: string) {
  const queryClient = useQueryClient();

  return useAppMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateSessionReportDTO }) =>
      sessionReportRepository.update(id, data),
    onSuccess: (report) => {
      // Lista e detalhe (aberto a partir do chat).
      queryClient.invalidateQueries({ queryKey: sessionReportKeys.byCustomer(customerId) });
      toast.success(report.status === "FINAL" ? "Relatório finalizado." : "Rascunho salvo.");
    },
  });
}

export function useDeleteSessionReport(customerId: string) {
  const queryClient = useQueryClient();

  return useAppMutation({
    mutationFn: (report: Pick<SessionReport, "id" | "audio_path">) =>
      sessionReportRepository.remove(report),
    onSuccess: () => {
      // Mensagens do chat referenciam o relatório (report_id vira null).
      queryClient.invalidateQueries({ queryKey: sessionReportKeys.byCustomer(customerId) });
      toast.success("Relatório excluído.");
    },
  });
}
