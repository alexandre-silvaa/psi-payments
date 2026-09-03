import * as yup from "yup";

export const paymentFormSchema = yup
  .object({
    customerId: yup
      .string()
      .trim()
      .required("Selecione o paciente"),
    amount: yup
      .number()
      .typeError("Informe um valor válido")
      .positive("O valor deve ser maior que zero")
      .required("Informe o valor da cobrança"),
    dueDate: yup
      .string()
      .trim()
      .required("Informe a data de vencimento"),
    billingType: yup
      .string()
      .oneOf(["monthly", "package", "single"] as const, "Tipo de cobrança inválido")
      .required("Selecione o tipo de cobrança"),
    referenceMonth: yup.string().trim().optional().default(""),
    method: yup
      .string()
      .oneOf(
        ["pix", "credit_card", "debit_card", "bank_transfer", "cash", ""] as const,
        "Forma de pagamento inválida"
      )
      .optional()
      .default("pix"),
    notes: yup.string().trim().optional().default(""),
  })
  .required();

export type PaymentFormData = yup.InferType<typeof paymentFormSchema>;
