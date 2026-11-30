// Pergunta sobre o histórico de relatórios de um paciente → resposta da IA → chat.
import {
  answerPatientQuestion,
  type ChatTurn,
  type ReportForContext,
} from "../_shared/claude.ts";
import { corsHeaders, handleError, HttpError, json, readJson } from "../_shared/http.ts";
import { assertCustomerAccess, getUserClient } from "../_shared/supabase.ts";

type Body = { customerId?: string; question?: string };

const MAX_QUESTION_LENGTH = 2000;
const MAX_REPORTS = 60;
const MAX_PREVIOUS_TURNS = 12;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Método não suportado." }, 405);

  try {
    const { supabase, user } = await getUserClient(req);
    const body = await readJson<Body>(req);
    const customerId = body.customerId;
    const question = body.question?.trim();

    if (!customerId || !question) {
      throw new HttpError(400, "Informe o paciente e a pergunta.");
    }
    if (question.length > MAX_QUESTION_LENGTH) {
      throw new HttpError(400, `A pergunta deve ter até ${MAX_QUESTION_LENGTH} caracteres.`);
    }

    await assertCustomerAccess(supabase, customerId);

    // Relatórios mais recentes, enviados em ordem cronológica.
    const { data: reportRows, error: reportsError } = await supabase
      .from("session_reports")
      .select("session_date, status, summary, main_topics, emotional_state, interventions, risk_flags, next_steps")
      .eq("customer_id", customerId)
      .order("session_date", { ascending: false })
      .limit(MAX_REPORTS);
    if (reportsError) throw reportsError;
    const reports = ((reportRows ?? []) as ReportForContext[]).reverse();

    // Conversa anterior (só perguntas/respostas em texto; áudios viram relatórios).
    const { data: messageRows, error: messagesError } = await supabase
      .from("patient_ai_messages")
      .select("role, content, kind, report_id")
      .eq("customer_id", customerId)
      .eq("kind", "text")
      .is("report_id", null)
      .order("created_at", { ascending: false })
      .limit(MAX_PREVIOUS_TURNS);
    if (messagesError) throw messagesError;

    const previousTurns: ChatTurn[] = ((messageRows ?? []) as ChatTurn[])
      .reverse()
      .map(({ role, content }) => ({ role, content }));
    // A conversa enviada precisa começar com o usuário.
    while (previousTurns[0]?.role === "assistant") previousTurns.shift();

    const answer = await answerPatientQuestion({ reports, previousTurns, question });

    // Horários explícitos garantem a ordem pergunta → resposta no chat.
    const askedAt = new Date();
    const answeredAt = new Date(askedAt.getTime() + 1);

    const { data: saved, error: insertError } = await supabase
      .from("patient_ai_messages")
      .insert([
        { owner_id: user.id, customer_id: customerId, role: "user", kind: "text", content: question, created_at: askedAt.toISOString() },
        { owner_id: user.id, customer_id: customerId, role: "assistant", kind: "text", content: answer, created_at: answeredAt.toISOString() },
      ])
      .select();
    if (insertError) throw insertError;

    return json({ messages: saved });
  } catch (error) {
    return handleError(error);
  }
});
