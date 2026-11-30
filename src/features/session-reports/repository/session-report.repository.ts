import { FunctionsHttpError } from "@supabase/supabase-js";
import type {
  PaginatedResponse,
  PaginationParams,
} from "@/shared/@types/pagination.types";
import { supabase } from "@/shared/infrastructure/supabase/supabase.client";
import type {
  PatientAiMessage,
  ProcessAudioResult,
  SessionReport,
  SessionReportFilters,
  UpdateSessionReportDTO,
} from "../types/session-report.types";

const AUDIO_BUCKET = "session-audio";
export const MAX_AUDIO_BYTES = 25 * 1024 * 1024;
const MESSAGES_LIMIT = 100;

/** Chama uma Edge Function e converte o erro dela na mensagem segura que ela devolve. */
async function invokeFunction<T>(name: string, body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke<T>(name, { body });

  if (error) {
    if (error instanceof FunctionsHttpError) {
      const payload: unknown = await error.context.json().catch(() => null);
      if (
        payload &&
        typeof payload === "object" &&
        "error" in payload &&
        typeof payload.error === "string"
      ) {
        throw new Error(payload.error);
      }
    }
    throw new Error("Não foi possível falar com o assistente. Tente novamente.");
  }

  if (data === null) {
    throw new Error("Resposta vazia do assistente.");
  }

  return data;
}

function extensionFor(mimeType: string) {
  if (mimeType.includes("webm")) return "webm";
  if (mimeType.includes("ogg")) return "ogg";
  if (mimeType.includes("mp4") || mimeType.includes("m4a")) return "m4a";
  if (mimeType.includes("mpeg")) return "mp3";
  if (mimeType.includes("wav")) return "wav";
  return "webm";
}

export const sessionReportRepository = {
  async list(
    params: PaginationParams<SessionReportFilters>,
  ): Promise<PaginatedResponse<SessionReport>> {
    const { page, pageSize, filters } = params;
    const from = (page - 1) * pageSize;

    const { data, count, error } = await supabase
      .from("session_reports")
      .select("*", { count: "exact" })
      .eq("customer_id", filters.customerId)
      .order("session_date", { ascending: false })
      .order("created_at", { ascending: false })
      .range(from, from + pageSize - 1);

    if (error) throw error;

    const total = count ?? 0;
    return {
      data: data ?? [],
      pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
    };
  },

  async getById(id: string): Promise<SessionReport> {
    const { data, error } = await supabase
      .from("session_reports")
      .select("*")
      .eq("id", id)
      .single();

    if (error) throw error;
    return data;
  },

  async update(id: string, data: UpdateSessionReportDTO): Promise<SessionReport> {
    const { data: report, error } = await supabase
      .from("session_reports")
      .update({ ...data, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return report;
  },

  /** Exclui o relatório e o áudio de origem (dado sensível que não precisa ficar guardado). */
  async remove(report: Pick<SessionReport, "id" | "audio_path">): Promise<void> {
    const { error } = await supabase.from("session_reports").delete().eq("id", report.id);
    if (error) throw error;

    if (report.audio_path) {
      const { error: storageError } = await supabase.storage
        .from(AUDIO_BUCKET)
        .remove([report.audio_path]);
      // O relatório já foi excluído; falha no arquivo não deve reverter a ação.
      if (storageError) console.error("audio removal failed", storageError);
    }
  },

  async listMessages(customerId: string): Promise<PatientAiMessage[]> {
    // Últimas N mensagens, exibidas em ordem cronológica.
    const { data, error } = await supabase
      .from("patient_ai_messages")
      .select("*")
      .eq("customer_id", customerId)
      .order("created_at", { ascending: false })
      .limit(MESSAGES_LIMIT);

    if (error) throw error;
    return (data ?? []).reverse();
  },

  /** Envia o áudio para o bucket privado e retorna o caminho no Storage. */
  async uploadAudio(customerId: string, audio: Blob): Promise<string> {
    if (audio.size > MAX_AUDIO_BYTES) {
      throw new Error("O áudio deve ter no máximo 25 MB.");
    }

    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData.session?.user.id;
    if (!userId) throw new Error("Usuário não autenticado.");

    const path = `${userId}/${customerId}/${crypto.randomUUID()}.${extensionFor(audio.type)}`;
    const { error } = await supabase.storage
      .from(AUDIO_BUCKET)
      .upload(path, audio, { contentType: audio.type || "audio/webm", upsert: false });

    if (error) throw error;
    return path;
  },

  processAudio(input: { customerId: string; audioPath: string; sessionDate: string }) {
    return invokeFunction<ProcessAudioResult>("process-session-audio", input);
  },

  ask(input: { customerId: string; question: string }) {
    return invokeFunction<{ messages: PatientAiMessage[] }>("ask-patient-history", input);
  },
};
