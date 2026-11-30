import * as yup from "yup";
import { PaymentMethod } from "@/shared/types/domain.enums";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export const paymentFormSchema = yup
  .object({
    customerId: yup.string().trim().required("Selecione o paciente"),
    amount: yup
      .number()
      .typeError("Informe um valor válido")
      .positive("O valor deve ser maior que zero")
      .required("Informe o valor da cobrança"),
    dueDate: yup
      .string()
      .required("Informe a data de vencimento")
      .matches(ISO_DATE, "Data inválida"),
    method: yup
      .mixed<PaymentMethod | "">()
      .oneOf([...Object.values(PaymentMethod), ""], "Forma de pagamento inválida")
      .default(""),
    notes: yup.string().trim().optional().default(""),
  })
  .required();

export type PaymentFormData = yup.InferType<typeof paymentFormSchema>;

export const markAsPaidSchema = yup
  .object({
    paidOn: yup
      .string()
      .required("Informe a data do pagamento")
      .matches(ISO_DATE, "Data inválida"),
    method: yup
      .mixed<PaymentMethod>()
      .oneOf(Object.values(PaymentMethod), "Selecione a forma de pagamento")
      .required("Selecione a forma de pagamento"),
  })
  .required();

export type MarkAsPaidFormData = yup.InferType<typeof markAsPaidSchema>;
