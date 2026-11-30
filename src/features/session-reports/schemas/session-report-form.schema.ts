import * as yup from "yup";

export const sessionReportFormSchema = yup
  .object({
    sessionDate: yup
      .string()
      .required("Informe a data da sessão")
      .matches(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
    summary: yup.string().trim().required("O resumo da sessão é obrigatório"),
    emotionalState: yup.string().trim().default(""),
    /** Campos de lista editados como texto: um item por linha. */
    mainTopics: yup.string().default(""),
    interventions: yup.string().default(""),
    riskFlags: yup.string().default(""),
    nextSteps: yup.string().default(""),
  })
  .required();

export type SessionReportFormData = yup.InferType<typeof sessionReportFormSchema>;

export function linesToList(value: string) {
  return value
    .split("\n")
    .map((line) => line.replace(/^\s*[-•*]\s*/, "").trim())
    .filter(Boolean);
}

export function listToLines(items: string[]) {
  return items.join("\n");
}
