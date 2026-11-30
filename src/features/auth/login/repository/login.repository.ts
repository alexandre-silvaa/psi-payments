import { supabase } from "@/shared/infrastructure/supabase/supabase.client";
import type { LoginCredentials } from "../types/login.types";

export const loginRepository = {
  async signIn({ email, password }: LoginCredentials) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      // Mantém o AuthError (com `code`) para o MutationCache traduzir a mensagem.
      throw error;
    }

    return data;
  },
};
