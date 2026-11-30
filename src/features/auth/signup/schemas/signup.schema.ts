import * as yup from "yup";

export const signUpSchema = yup
  .object({
    name: yup
      .string()
      .trim()
      .required("O nome é obrigatório")
      .min(3, "O nome deve ter no mínimo 3 caracteres")
      .defined(),
    email: yup
      .string()
      .trim()
      .required("O e-mail é obrigatório")
      .email("Informe um e-mail válido")
      .defined(),
    password: yup
      .string()
      .required("A senha é obrigatória")
      .min(8, "A senha deve ter no mínimo 8 caracteres")
      .matches(/[a-z]/, "Inclua pelo menos uma letra minúscula")
      .matches(/[A-Z]/, "Inclua pelo menos uma letra maiúscula")
      .matches(/\d/, "Inclua pelo menos um número")
      .matches(/[^A-Za-z0-9]/, "Inclua pelo menos um caractere especial")
      .defined(),
    confirmPassword: yup
      .string()
      .required("A confirmação de senha é obrigatória")
      .oneOf([yup.ref("password")], "As senhas devem ser iguais")
      .defined(),
  })
  .required();

export type SignUpFormData = yup.InferType<typeof signUpSchema>;
