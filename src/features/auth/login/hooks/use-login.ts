import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useAppMutation } from "@/shared/hooks/use-app-mutation";
import { loginRepository } from "../repository/login.repository";
import { loginSchema, type LoginFormData } from "../schemas/login.schema";
import type { LoginCredentials } from "../types/login.types";

export function useLogin() {
  const form = useForm<LoginFormData>({
    resolver: yupResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const mutation = useAppMutation({
    mutationFn: (credentials: LoginCredentials) =>
      loginRepository.signIn(credentials),
  });

  const onSubmit = form.handleSubmit((data: LoginFormData) => {
    mutation.mutate(data);
  });

  return {
    form,
    onSubmit,
    isPending: mutation.isPending,
    mutate: mutation.mutate,
    mutation,
  };
}

