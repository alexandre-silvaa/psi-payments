import type { Tables } from "@/shared/@types/database.types";

export type SessionReport = Tables<"session_reports">;
export type PatientAiMessage = Tables<"patient_ai_messages">;

export type SessionReportStatus = "DRAFT" | "FINAL";

export type SessionReportFilters = {
  customerId: string;
};

export type UpdateSessionReportDTO = Pick<
  SessionReport,
  | "session_date"
  | "summary"
  | "emotional_state"
  | "main_topics"
  | "interventions"
  | "risk_flags"
  | "next_steps"
> & { status: SessionReportStatus };

export type ProcessAudioResult = {
  report: SessionReport;
  /** Presente quando a transcrição deu certo mas a estruturação por IA falhou. */
  warning: string | null;
};
