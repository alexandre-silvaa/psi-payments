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
      throw new Error(error.message);
    }

    return data;
  },
};
