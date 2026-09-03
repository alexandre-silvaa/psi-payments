import { supabase } from "@/shared/infrastructure/supabase/supabase.client";
import type { LoginCredentials } from "../types/login.types";

export const loginRepository = {
  async signIn({ email, password }: LoginCredentials) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw new Error(error.message);
    }

    return data;
  },
};
