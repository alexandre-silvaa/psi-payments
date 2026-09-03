import { useAppQuery } from "@/shared/hooks/use-app-query";
import { dashboardRepository } from "../repository/dashboard.repository";
import type { DashboardSummary } from "../types/dashboard.types";

export function useDashboardSummary() {
  return useAppQuery<DashboardSummary>({
    queryKey: ["dashboard", "summary"],
    queryFn: () => dashboardRepository.getSummary(),
    enabled: false, // Habilitar quando a integração com Supabase for realizada
  });
}
