import type { AuthError, PostgrestError } from "@supabase/supabase-js";

/**
 * Mapeamento de códigos de erro estáveis do Supabase / Postgres para PT-BR.
 */
const SUPABASE_ERROR_MESSAGES: Record<string, string> = {
  // Auth Errors (Supabase GoTrue Auth codes)
  invalid_credentials: "E-mail ou senha incorretos.",
  email_not_confirmed: "Por favor, confirme seu e-mail antes de entrar.",
  user_already_exists: "Este e-mail já está cadastrado.",
  user_not_found: "Usuário não encontrado.",
  weak_password: "A senha é muito fraca. Tente uma senha mais segura.",
  over_request_rate_limit: "Muitas tentativas. Aguarde alguns instantes.",
  signup_disabled:
    "O cadastro de novos usuários está temporariamente desativado.",
  bad_jwt: "Sua sessão expirou. Faça login novamente.",
  token_expired: "O link de confirmação expirou.",

  // Postgres Database Errors (Postgrest codes)
  "23505": "Este registro já existe.", // unique_violation
  "23503": "Registro dependente não encontrado.", // foreign_key_violation
  "42501": "Você não tem permissão para realizar esta ação.", // RLS / permission_denied
  PGRST116: "Nenhum resultado encontrado.", // 0 rows returned
};

/**
 * Extrai uma mensagem amigável e segura a partir de erros do Supabase/Postgrest ou erros genéricos.
 */
export function getErrorMessage(
  error: unknown,
  fallback = "Erro ao realizar a operação. Tente novamente.",
): string {
  if (!error) {
    return fallback;
  }

  const err = error as (AuthError | PostgrestError | Error) & {
    code?: string;
    message?: string;
  };

  if (err.code && SUPABASE_ERROR_MESSAGES[err.code]) {
    return SUPABASE_ERROR_MESSAGES[err.code];
  }

  // Fallback seguro evitando expor detalhes sensíveis da base de dados
  if (
    err.message &&
    !err.message.includes("database") &&
    !err.message.includes("relation")
  ) {
    return err.message;
  }

  return fallback;
}
