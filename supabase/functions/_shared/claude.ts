import Anthropic from "npm:@anthropic-ai/sdk@1.14.0";
import { HttpError } from "./http.ts";

const MODEL = "claude-opus-5-5";
// Fallback server-side em caso de recusa pelos classificadores de segurança:
// o próprio servidor reexecuta a requisição no modelo recomendado.
const FALLBACK_BETA = "server-side-fallback-2026-07-01";

let client: Anthropic | null = null;

function getClient() {
  if (!Deno.env.get("ANTHROPIC_API_KEY")) {
    throw new HttpError(503, "IA não configurada (ANTHROPIC_API_KEY).");
  }
  client ??= new Anthropic();
  return client;
}

/** Converte falhas da API em mensagens seguras para o usuário. */
async function callClaude<T>(fn: (client: Anthropic) => Promise<T>): Promise<T> {
  try {
    return await fn(getClient());
  } catch (error) {
    if (error instanceof HttpError) throw error;
    if (error instanceof Anthropic.RateLimitError) {
      throw new HttpError(429, "Limite de uso da IA atingido. Aguarde alguns instantes.");
    }
    if (error instanceof Anthropic.AuthenticationError) {
      console.error("anthropic auth error", error.message);
      throw new HttpError(503, "IA indisponível: chave de API inválida.");
    }
    if (error instanceof Anthropic.BadRequestError) {
      console.error("anthropic bad request", error.message);
      throw new HttpError(502, "A IA não conseguiu processar esta solicitação.");
    }
    if (error instanceof Anthropic.APIError) {
      console.error("anthropic api error", error.status, error.message);
      throw new HttpError(502, "IA temporariamente indisponível. Tente novamente.");
    }
    throw error;
  }
}

function assertNotRefused(message: Anthropic.Beta.BetaMessage) {
  if (message.stop_reason === "refusal") {
    throw new HttpError(422, "A IA não pôde responder a este conteúdo.");
  }
  if (message.stop_reason === "max_tokens") {
    throw new HttpError(502, "A resposta da IA ficou incompleta. Tente novamente.");
  }
}

function extractText(message: Anthropic.Beta.BetaMessage) {
  return message.content
    .filter((block): block is Anthropic.Beta.BetaTextBlock => block.type === "text")
    .map((block) => block.text)
    .join("")
    .trim();
}

// -----------------------------------------------------------------------------
// 1. Estruturar relatório a partir da transcrição
// -----------------------------------------------------------------------------

export type StructuredReport = {
  summary: string;
  main_topics: string[];
  emotional_state: string;
  interventions: string[];
  risk_flags: string[];
  next_steps: string[];
};

const REPORT_SCHEMA = {
  type: "object",
  properties: {
    summary: {
      type: "string",
      description: "Resumo clínico objetivo da sessão, em 1 a 3 parágrafos.",
    },
    main_topics: {
      type: "array",
      items: { type: "string" },
      description: "Temas principais trabalhados na sessão.",
    },
    emotional_state: {
      type: "string",
      description: "Estado emocional observado/relatado. Vazio se não mencionado.",
    },
    interventions: {
      type: "array",
      items: { type: "string" },
      description: "Intervenções ou técnicas que o profissional relatou ter usado.",
    },
    risk_flags: {
      type: "array",
      items: { type: "string" },
      description:
        "Sinais de risco explicitamente mencionados (ex.: ideação suicida, autolesão, violência). Vazio se nenhum.",
    },
    next_steps: {
      type: "array",
      items: { type: "string" },
      description: "Encaminhamentos, tarefas ou pontos para a próxima sessão.",
    },
  },
  required: [
    "summary",
    "main_topics",
    "emotional_state",
    "interventions",
    "risk_flags",
    "next_steps",
  ],
  additionalProperties: false,
} as const;

const REPORT_SYSTEM = `Você auxilia um(a) psicólogo(a) clínico(a) a documentar sessões de atendimento.
Você recebe a transcrição de um áudio gravado pelo próprio profissional após a sessão, relatando o que aconteceu.

Gere um relatório de atendimento em português do Brasil, fiel ao que foi dito:
- Registre apenas o que está na transcrição. Não invente fatos, diagnósticos, falas ou intervenções.
- Quando algo não for mencionado, deixe o campo vazio (texto vazio ou lista vazia).
- Use linguagem técnica, objetiva e respeitosa, adequada a prontuário psicológico.
- Em risk_flags, liste somente riscos explicitamente relatados; não especule.
- O relatório é um rascunho que o profissional vai revisar antes de salvar.`;

export async function structureSessionReport(transcript: string): Promise<StructuredReport> {
  return callClaude(async (client) => {
    const message = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      betas: [FALLBACK_BETA],
      fallbacks: "default",
      output_config: {
        effort: "medium",
        format: { type: "json_schema", schema: REPORT_SCHEMA },
      },
      system: REPORT_SYSTEM,
      messages: [
        {
          role: "user",
          content: `<transcricao>\n${transcript}\n</transcricao>`,
        },
      ],
    });

    assertNotRefused(message);

    try {
      return JSON.parse(extractText(message)) as StructuredReport;
    } catch {
      throw new HttpError(502, "A IA retornou um relatório em formato inválido.");
    }
  });
}

// -----------------------------------------------------------------------------
// 2. Perguntas sobre o histórico do paciente
// -----------------------------------------------------------------------------

export type ReportForContext = StructuredReport & {
  session_date: string;
  status: string;
};

export type ChatTurn = { role: "user" | "assistant"; content: string };

const ASK_SYSTEM = `Você auxilia um(a) psicólogo(a) clínico(a) a consultar o histórico de atendimentos de UM paciente.
Os relatórios de sessão estão abaixo, em <historico>, em ordem cronológica.

Regras:
- Responda em português do Brasil, de forma direta e útil para a prática clínica.
- Baseie-se somente nos relatórios. Se a informação não estiver neles, diga isso claramente.
- Cite as datas das sessões que sustentam a resposta (ex.: "em 12/03").
- Não faça diagnósticos; você pode apontar padrões e evolução observados nos registros.
- Relatórios com status DRAFT ainda não foram revisados pelo profissional; sinalize quando a resposta depender deles.`;

function formatHistory(reports: ReportForContext[]) {
  if (reports.length === 0) {
    return "<historico>\nNenhum relatório de sessão registrado ainda.\n</historico>";
  }

  const list = (items: string[]) => (items.length ? items.map((i) => `  - ${i}`).join("\n") : "  (não registrado)");

  const body = reports
    .map(
      (r) => `<sessao data="${r.session_date}" status="${r.status}">
Resumo: ${r.summary || "(não registrado)"}
Estado emocional: ${r.emotional_state || "(não registrado)"}
Temas:
${list(r.main_topics)}
Intervenções:
${list(r.interventions)}
Sinais de risco:
${list(r.risk_flags)}
Próximos passos:
${list(r.next_steps)}
</sessao>`,
    )
    .join("\n\n");

  return `<historico>\n${body}\n</historico>`;
}

export async function answerPatientQuestion({
  reports,
  previousTurns,
  question,
}: {
  reports: ReportForContext[];
  previousTurns: ChatTurn[];
  question: string;
}): Promise<string> {
  return callClaude(async (client) => {
    const message = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      betas: [FALLBACK_BETA],
      fallbacks: "default",
      output_config: { effort: "medium" },
      system: [
        { type: "text", text: ASK_SYSTEM },
        // Histórico do paciente é o maior bloco e se repete entre perguntas: fica em cache.
        {
          type: "text",
          text: formatHistory(reports),
          cache_control: { type: "ephemeral" },
        },
      ],
      messages: [...previousTurns, { role: "user", content: question }],
    });

    assertNotRefused(message);

    const answer = extractText(message);
    if (!answer) {
      throw new HttpError(502, "A IA não retornou uma resposta.");
    }
    return answer;
  });
}
