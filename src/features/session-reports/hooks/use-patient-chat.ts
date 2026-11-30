import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAppMutation } from "@/shared/hooks/use-app-mutation";
import { useAppQuery } from "@/shared/hooks/use-app-query";
import { sessionReportRepository } from "../repository/session-report.repository";
import { sessionReportKeys } from "./session-report.keys";

export function usePatientMessages(customerId: string) {
  return useAppQuery({
    queryKey: sessionReportKeys.messages(customerId),
    queryFn: () => sessionReportRepository.listMessages(customerId),
  });
}

/** Upload do áudio → transcrição → rascunho de relatório. */
export function useSendSessionAudio(customerId: string) {
  const queryClient = useQueryClient();

  return useAppMutation({
    mutationFn: async ({ audio, sessionDate }: { audio: Blob; sessionDate: string }) => {
      const audioPath = await sessionReportRepository.uploadAudio(customerId, audio);
      return sessionReportRepository.processAudio({ customerId, audioPath, sessionDate });
    },
    onSuccess: ({ warning }) => {
      queryClient.invalidateQueries({ queryKey: sessionReportKeys.byCustomer(customerId) });
      if (warning) {
        toast.warning("Áudio transcrito, mas o relatório precisa ser completado manualmente.");
      } else {
        toast.success("Rascunho de relatório criado. Revise antes de finalizar.");
      }
    },
  });
}

export function useAskPatientHistory(customerId: string) {
  const queryClient = useQueryClient();

  return useAppMutation({
    mutationFn: (question: string) => sessionReportRepository.ask({ customerId, question }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: sessionReportKeys.messages(customerId) });
    },
  });
}
