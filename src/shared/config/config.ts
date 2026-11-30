export const config = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL!,
  supabasePublishableKey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY!,

  features: {
    /**
     * Assistente com IA (áudio → relatório, perguntas sobre o histórico).
     * Desligado até a migration `supabase/pending/20261129200000_session_reports_ai.sql`
     * ser aplicada, as Edge Functions publicadas e as chaves configuradas.
     */
    aiReports: false,
  },
};
