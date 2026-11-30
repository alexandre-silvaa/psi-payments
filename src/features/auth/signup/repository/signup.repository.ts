import { supabase } from "@/shared/infrastructure/supabase/supabase.client";
import type { SignUpCredentials } from "../types/signup.types";

export const signupRepository = {
  async signUp({ name, email, password }: SignUpCredentials) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
        },
      },
    });

    if (error) {
      // Mantém o AuthError (com `code`) para o MutationCache traduzir a mensagem.
      throw error;
    }

    return data;
  },
};
