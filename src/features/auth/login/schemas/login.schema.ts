import * as yup from "yup";

export const loginSchema = yup
  .object({
    email: yup
      .string()
      .trim()
      .required("O e-mail é obrigatório")
      .email("Informe um e-mail válido")
      .defined(),
    password: yup
      .string()
      .required("A senha é obrigatória")
      .min(6, "A senha deve ter no mínimo 6 caracteres")
      .defined(),
  })
  .required();

export type LoginFormData = yup.InferType<typeof loginSchema>;
