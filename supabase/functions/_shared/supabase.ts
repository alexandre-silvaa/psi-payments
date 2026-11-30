import { createClient } from "npm:@supabase/supabase-js@2.119.2";
import { HttpError } from "./http.ts";

/**
 * Client com o JWT do usuário: todas as leituras/escritas passam pelo RLS.
 * Nunca usamos service role aqui.
 */
export async function getUserClient(req: Request) {
  const authorization = req.headers.get("Authorization");
  if (!authorization) {
    throw new HttpError(401, "Não autenticado.");
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authorization } } },
  );

  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    throw new HttpError(401, "Sessão inválida. Faça login novamente.");
  }

  return { supabase, user: data.user };
}

/** Confirma (via RLS) que o paciente existe e pertence ao usuário. */
export async function assertCustomerAccess(
  supabase: Awaited<ReturnType<typeof getUserClient>>["supabase"],
  customerId: string,
) {
  const { data, error } = await supabase
    .from("customers")
    .select("id")
    .eq("id", customerId)
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new HttpError(404, "Paciente não encontrado.");
}
