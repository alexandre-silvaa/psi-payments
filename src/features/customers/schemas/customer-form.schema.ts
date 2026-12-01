import * as yup from "yup";
import { AmountMode, BillingPlanType } from "@/shared/types/domain.enums";

export const customerFormSchema = yup
  .object({
    name: yup
      .string()
      .trim()
      .required("O nome do paciente é obrigatório")
      .min(3, "O nome deve ter no mínimo 3 caracteres"),
    email: yup
      .string()
      .trim()
      .optional()
      .default("")
      // Vazio é aceito; preenchido precisa ser um e-mail válido.
      .email("Informe um e-mail válido"),
    phone: yup.string().trim().optional().default(""),
    billingType: yup
      .mixed<BillingPlanType>()
      .oneOf(Object.values(BillingPlanType), "Tipo de cobrança inválido")
      .required("Selecione a modalidade de cobrança"),
    amount: yup
      .number()
      .typeError("Informe um valor numérico válido")
      .min(0, "O valor não pode ser negativo")
      .required("Informe o valor"),
    amountMode: yup
      .mixed<AmountMode>()
      .oneOf(Object.values(AmountMode), "Modo de valor inválido")
      .required(),
    occurrencesPerMonth: yup
      .number()
      .transform((value) => (Number.isNaN(value) ? null : value))
      .nullable()
      .typeError("Informe uma quantidade válida")
      .integer("Informe um número inteiro")
      .min(1, "Mínimo de 1 sessão")
      .max(31, "Máximo de 31 sessões")
      .when("billingType", {
        is: (type: BillingPlanType) => type !== BillingPlanType.SINGLE,
        then: (schema) => schema.required("Informe a quantidade de sessões"),
        otherwise: (schema) => schema.optional(),
      }),
    startDate: yup
      .string()
      .required("Informe a data de início")
      .matches(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
    notes: yup.string().trim().optional().default(""),
  })
  .required();

export type CustomerFormData = yup.InferType<typeof customerFormSchema>;
