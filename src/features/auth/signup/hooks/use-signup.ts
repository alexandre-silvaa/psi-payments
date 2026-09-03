import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAppMutation } from "@/shared/hooks/use-app-mutation";
import { signupRepository } from "../repository/signup.repository";
import { signUpSchema, type SignUpFormData } from "../schemas/signup.schema";
import type { SignUpCredentials } from "../types/signup.types";

export function useSignUp() {
  const navigate = useNavigate();

  const form = useForm<SignUpFormData>({
    resolver: yupResolver(signUpSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const mutation = useAppMutation({
    mutationFn: (credentials: SignUpCredentials) =>
      signupRepository.signUp(credentials),
    onSuccess: (data) => {
      if (data.session) {
        toast.success("Conta criada com sucesso! Seja bem-vindo(a).");
        navigate("/");
      } else {
        toast.success(
          "Conta criada! Verifique seu e-mail para confirmar o cadastro."
        );
        navigate("/login");
      }
    },
  });

  const onSubmit = form.handleSubmit((data: SignUpFormData) => {
    mutation.mutate({
      name: data.name,
      email: data.email,
      password: data.password,
    });
  });

  return {
    form,
    onSubmit,
    isPending: mutation.isPending,
    mutate: mutation.mutate,
    mutation,
  };
}

