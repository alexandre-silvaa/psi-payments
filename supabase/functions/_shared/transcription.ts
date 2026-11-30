import { HttpError } from "./http.ts";

/**
 * Transcrição de áudio isolada atrás de uma única função, para trocar de
 * provedor sem mexer no restante (a API do Claude não recebe áudio).
 *
 * Implementação atual: endpoint no formato OpenAI `/audio/transcriptions`
 * (multipart), aceito por OpenAI e Groq. Configure via secrets:
 *
 *   TRANSCRIPTION_API_KEY   (obrigatório)
 *   TRANSCRIPTION_API_URL   padrão: https://api.openai.com/v1/audio/transcriptions
 *                           Groq:   https://api.groq.com/openai/v1/audio/transcriptions
 *   TRANSCRIPTION_MODEL     padrão: gpt-4o-transcribe  (Groq: whisper-large-v3)
 */
export async function transcribeAudio(audio: Blob, filename: string): Promise<string> {
  const apiKey = Deno.env.get("TRANSCRIPTION_API_KEY");
  if (!apiKey) {
    throw new HttpError(503, "Transcrição não configurada (TRANSCRIPTION_API_KEY).");
  }

  const url =
    Deno.env.get("TRANSCRIPTION_API_URL") ??
    "https://api.openai.com/v1/audio/transcriptions";
  const model = Deno.env.get("TRANSCRIPTION_MODEL") ?? "gpt-4o-transcribe";

  const form = new FormData();
  form.append("file", audio, filename);
  form.append("model", model);
  form.append("language", "pt");
  form.append("response_format", "json");

  const response = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}` },
    body: form,
  });

  if (!response.ok) {
    // Corpo do erro só no log (pode conter detalhes do provedor).
    console.error("transcription failed", response.status, await response.text());
    throw new HttpError(502, "Não foi possível transcrever o áudio. Tente novamente.");
  }

  const data = (await response.json()) as { text?: unknown };
  const text = typeof data.text === "string" ? data.text.trim() : "";

  if (!text) {
    throw new HttpError(422, "Não foi identificada fala no áudio.");
  }

  return text;
}
