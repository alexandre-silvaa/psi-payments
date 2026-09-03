import * as yup from "yup";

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
      .required("O e-mail é obrigatório")
      .email("Informe um e-mail válido"),
    phone: yup.string().trim().optional().default(""),
    billingType: yup
      .string()
      .oneOf(["monthly", "package", "single"] as const, "Tipo de cobrança inválido")
      .required("Selecione a modalidade de cobrança"),
    sessionPrice: yup
      .number()
      .typeError("Informe um valor numérico válido")
      .min(0, "O valor não pode ser negativo")
      .required("Informe o valor da sessão/mensalidade"),
    dueDay: yup
      .number()
      .typeError("Informe um dia válido")
      .min(1, "Dia deve ser entre 1 e 31")
      .max(31, "Dia deve ser entre 1 e 31")
      .optional()
      .nullable()
      .transform((val) => (isNaN(val) ? null : val)),
    notes: yup.string().trim().optional().default(""),
  })
  .required();

export type CustomerFormData = yup.InferType<typeof customerFormSchema>;
