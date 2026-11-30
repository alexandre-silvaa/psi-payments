-- =============================================================================
-- Geração de cobranças a partir dos planos (TODO §9).
--
-- Regras (DATABASE.md §4–5):
--   MONTHLY : N cobranças no mês (N = occurrences_per_month, padrão 1).
--             1º vencimento no dia de start_date; as demais a cada floor(28/N)
--             dias (N=4 → 05, 12, 19, 26).
--             TOTAL → amount dividido por N (resto de centavos na última);
--             PER_OCCURRENCE → amount em cada cobrança.
--   PACKAGE : 1 cobrança no mês, no dia de start_date.
--             TOTAL → amount; PER_OCCURRENCE → amount * N.
--   SINGLE  : não gera (cobrança avulsa é manual).
--
-- Duplicidade: (billing_plan_id, reference_month, sequence) é único. Uma
-- cobrança cancelada continua ocupando a posição, então não é recriada.
-- Ignora vencimentos antes de start_date ou depois de end_date.
-- SECURITY INVOKER: RLS de billing_plans/payments continua valendo.
-- =============================================================================

alter table public.payments
  add column if not exists reference_month date,
  add column if not exists sequence smallint;

comment on column public.payments.reference_month is
  'Primeiro dia do mês de competência, para cobranças geradas por plano.';
comment on column public.payments.sequence is
  'Posição da cobrança no mês (1..N), para cobranças geradas por plano.';

create unique index if not exists payments_plan_month_sequence_key
  on public.payments (billing_plan_id, reference_month, sequence)
  where billing_plan_id is not null
    and reference_month is not null
    and sequence is not null;

-- -----------------------------------------------------------------------------
-- Um plano, um mês
-- -----------------------------------------------------------------------------
create or replace function public.generate_plan_payments(
  p_plan_id uuid,
  p_month date
)
returns integer
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_plan public.billing_plans;
  v_month date := date_trunc('month', p_month)::date;
  v_last_day date := (date_trunc('month', p_month) + interval '1 month - 1 day')::date;
  v_count integer;
  v_interval integer;
  v_first_due date;
  v_due date;
  v_unit numeric(12, 2);
  v_amount numeric(12, 2);
  v_created integer := 0;
  v_inserted integer;
  i integer;
begin
  if (select auth.uid()) is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;

  select * into v_plan from public.billing_plans where id = p_plan_id;

  if v_plan.id is null then
    raise exception 'billing plan not found' using errcode = 'P0002';
  end if;

  if not v_plan.is_active or v_plan.type = 'SINGLE' then
    return 0;
  end if;

  -- Fora da vigência do plano.
  if v_last_day < v_plan.start_date
     or (v_plan.end_date is not null and v_month > v_plan.end_date) then
    return 0;
  end if;

  -- Dia do vencimento = dia de start_date, limitado ao último dia do mês.
  v_first_due := least(
    v_month + (extract(day from v_plan.start_date)::integer - 1),
    v_last_day
  );

  if v_plan.type = 'PACKAGE' then
    v_count := 1;
    v_interval := 0;
    v_unit := case
      when v_plan.amount_mode = 'PER_OCCURRENCE'
        then v_plan.amount * coalesce(v_plan.occurrences_per_month, 1)
      else v_plan.amount
    end;
  else
    v_count := greatest(coalesce(v_plan.occurrences_per_month, 1), 1);
    v_interval := greatest(floor(28.0 / v_count)::integer, 1);
    v_unit := case
      when v_plan.amount_mode = 'TOTAL' then trunc(v_plan.amount / v_count, 2)
      else v_plan.amount
    end;
  end if;

  for i in 1..v_count loop
    v_due := v_first_due + (i - 1) * v_interval;

    continue when v_due < v_plan.start_date;
    continue when v_plan.end_date is not null and v_due > v_plan.end_date;

    -- Resto dos centavos na última cobrança quando o valor é total do mês.
    v_amount := case
      when v_plan.type = 'MONTHLY' and v_plan.amount_mode = 'TOTAL' and i = v_count
        then v_plan.amount - v_unit * (v_count - 1)
      else v_unit
    end;

    insert into public.payments (
      owner_id, customer_id, billing_plan_id, amount, due_date,
      status, reference_month, sequence
    ) values (
      v_plan.owner_id, v_plan.customer_id, v_plan.id, v_amount, v_due,
      'PENDING', v_month, i
    )
    on conflict (billing_plan_id, reference_month, sequence)
      where billing_plan_id is not null
        and reference_month is not null
        and sequence is not null
    do nothing;

    get diagnostics v_inserted = row_count;
    v_created := v_created + v_inserted;
  end loop;

  return v_created;
end;
$$;

-- -----------------------------------------------------------------------------
-- Todos os planos ativos do usuário (de pacientes ativos), um mês
-- -----------------------------------------------------------------------------
create or replace function public.generate_month_payments(p_month date)
returns integer
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_plan_id uuid;
  v_created integer := 0;
begin
  if (select auth.uid()) is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;

  for v_plan_id in
    select bp.id
      from public.billing_plans bp
      join public.customers c on c.id = bp.customer_id
     where bp.owner_id = (select auth.uid())
       and bp.is_active
       and c.is_active
       and bp.type <> 'SINGLE'
  loop
    v_created := v_created + public.generate_plan_payments(v_plan_id, p_month);
  end loop;

  return v_created;
end;
$$;

revoke all on function public.generate_plan_payments(uuid, date) from public, anon;
grant execute on function public.generate_plan_payments(uuid, date) to authenticated;

revoke all on function public.generate_month_payments(date) from public, anon;
grant execute on function public.generate_month_payments(date) to authenticated;
