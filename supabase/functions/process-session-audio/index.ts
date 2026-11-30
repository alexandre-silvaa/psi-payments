// Áudio da sessão → transcrição → relatório estruturado (rascunho) → chat do paciente.
import { structureSessionReport, type StructuredReport } from "../_shared/claude.ts";
import { corsHeaders, handleError, HttpError, json, readJson } from "../_shared/http.ts";
import { assertCustomerAccess, getUserClient } from "../_shared/supabase.ts";
import { transcribeAudio } from "../_shared/transcription.ts";

type Body = {
  customerId?: string;
  audioPath?: string;
  /** YYYY-MM-DD; padrão: hoje (no banco). */
  sessionDate?: string;
};

const EMPTY_REPORT: StructuredReport = {
  summary: "",
  main_topics: [],
  emotional_state: "",
  interventions: [],
  risk_flags: [],
  next_steps: [],
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Método não suportado." }, 405);

  try {
    const { supabase, user } = await getUserClient(req);
    const { customerId, audioPath, sessionDate } = await readJson<Body>(req);

    if (!customerId || !audioPath) {
      throw new HttpError(400, "Informe o paciente e o áudio.");
    }
    if (sessionDate && !/^\d{4}-\d{2}-\d{2}$/.test(sessionDate)) {
      throw new HttpError(400, "Data da sessão inválida.");
    }
    // O áudio precisa estar na pasta do próprio usuário/paciente.
    if (!audioPath.startsWith(`${user.id}/${customerId}/`)) {
      throw new HttpError(403, "Áudio não pertence a este paciente.");
    }

    await assertCustomerAccess(supabase, customerId);

    const { data: audio, error: downloadError } = await supabase.storage
      .from("session-audio")
      .download(audioPath);
    if (downloadError || !audio) {
      throw new HttpError(404, "Áudio não encontrado.");
    }

    const transcript = await transcribeAudio(audio, audioPath.split("/").pop() ?? "audio.webm");

    // Se a estruturação falhar, o relatório é salvo só com a transcrição para não perder o áudio.
    let structured = EMPTY_REPORT;
    let warning: string | null = null;
    try {
      structured = await structureSessionReport(transcript);
    } catch (error) {
      warning =
        error instanceof HttpError
          ? error.message
          : "Não foi possível estruturar o relatório automaticamente.";
      console.error("structure report failed", error);
    }

    const { data: report, error: reportError } = await supabase
      .from("session_reports")
      .insert({
        owner_id: user.id,
        customer_id: customerId,
        ...(sessionDate ? { session_date: sessionDate } : {}),
        status: "DRAFT",
        ...structured,
        transcript,
        audio_path: audioPath,
      })
      .select()
      .single();
    if (reportError) throw reportError;

    // Horários explícitos garantem a ordem áudio → resposta no chat.
    const sentAt = new Date();
    const repliedAt = new Date(sentAt.getTime() + 1);

    const { error: messagesError } = await supabase.from("patient_ai_messages").insert([
      {
        owner_id: user.id,
        customer_id: customerId,
        role: "user",
        kind: "audio",
        content: transcript,
        report_id: report.id,
        created_at: sentAt.toISOString(),
      },
      {
        owner_id: user.id,
        customer_id: customerId,
        role: "assistant",
        kind: "text",
        content: warning
          ? `Transcrevi o áudio, mas ${warning.toLowerCase()} O rascunho foi salvo com a transcrição para você completar.`
          : `Rascunho de relatório criado. ${structured.summary}`,
        report_id: report.id,
        created_at: repliedAt.toISOString(),
      },
    ]);
    if (messagesError) throw messagesError;

    return json({ report, warning });
  } catch (error) {
    return handleError(error);
  }
});
