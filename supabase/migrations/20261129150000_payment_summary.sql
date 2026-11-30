-- =============================================================================
-- get_payment_summary
--
-- Totais de pagamentos do usuário autenticado, calculados no banco:
--   - recebido no período (status PAID com paid_at entre p_from e p_to)
--   - pendente (PENDING com vencimento >= p_today)
--   - atrasado (PENDING com vencimento <  p_today) — OVERDUE não é armazenado
--
-- p_today vem do cliente para respeitar o fuso horário do usuário
-- (current_date do servidor é UTC).
-- SECURITY INVOKER: RLS de payments continua valendo.
-- =============================================================================

create or replace function public.get_payment_summary(
  p_today date,
  p_from date,
  p_to date
)
returns table (
  received_total numeric,
  received_count bigint,
  pending_total numeric,
  pending_count bigint,
  overdue_total numeric,
  overdue_count bigint
)
language sql
stable
security invoker
set search_path = public
as $$
  select
    coalesce(sum(amount) filter (
      where status = 'PAID' and paid_at::date between p_from and p_to
    ), 0),
    count(*) filter (
      where status = 'PAID' and paid_at::date between p_from and p_to
    ),
    coalesce(sum(amount) filter (where status = 'PENDING' and due_date >= p_today), 0),
    count(*) filter (where status = 'PENDING' and due_date >= p_today),
    coalesce(sum(amount) filter (where status = 'PENDING' and due_date < p_today), 0),
    count(*) filter (where status = 'PENDING' and due_date < p_today)
  from public.payments
  where owner_id = (select auth.uid());
$$;

revoke all on function public.get_payment_summary(date, date, date) from public, anon;
grant execute on function public.get_payment_summary(date, date, date) to authenticated;
