-- =============================================================================
-- RLS das tabelas principais + função transacional para salvar paciente e plano.
--
-- Idempotente: pode ser aplicada sobre um banco em que as tabelas já existem
-- (criadas pelo dashboard) sem duplicar policies ou índices.
-- Regra conceitual (DATABASE.md §9): owner_id = auth.uid().
-- =============================================================================

-- -----------------------------------------------------------------------------
-- RLS
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.customers enable row level security;
alter table public.billing_plans enable row level security;
alter table public.payments enable row level security;

-- profiles: o próprio usuário (id = auth.uid())
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select to authenticated using (id = (select auth.uid()));

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()));

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- customers: sem DELETE (inativação via is_active preserva histórico)
drop policy if exists "customers_select_own" on public.customers;
create policy "customers_select_own" on public.customers
  for select to authenticated using (owner_id = (select auth.uid()));

drop policy if exists "customers_insert_own" on public.customers;
create policy "customers_insert_own" on public.customers
  for insert to authenticated with check (owner_id = (select auth.uid()));

drop policy if exists "customers_update_own" on public.customers;
create policy "customers_update_own" on public.customers
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

-- billing_plans: sem DELETE (inativação via is_active)
-- O cliente referenciado também precisa pertencer ao usuário.
drop policy if exists "billing_plans_select_own" on public.billing_plans;
create policy "billing_plans_select_own" on public.billing_plans
  for select to authenticated using (owner_id = (select auth.uid()));

drop policy if exists "billing_plans_insert_own" on public.billing_plans;
create policy "billing_plans_insert_own" on public.billing_plans
  for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and exists (
      select 1 from public.customers c
      where c.id = customer_id and c.owner_id = (select auth.uid())
    )
  );

drop policy if exists "billing_plans_update_own" on public.billing_plans;
create policy "billing_plans_update_own" on public.billing_plans
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (
    owner_id = (select auth.uid())
    and exists (
      select 1 from public.customers c
      where c.id = customer_id and c.owner_id = (select auth.uid())
    )
  );

-- payments: sem DELETE (cancelamento via status = CANCELED)
drop policy if exists "payments_select_own" on public.payments;
create policy "payments_select_own" on public.payments
  for select to authenticated using (owner_id = (select auth.uid()));

drop policy if exists "payments_insert_own" on public.payments;
create policy "payments_insert_own" on public.payments
  for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and exists (
      select 1 from public.customers c
      where c.id = customer_id and c.owner_id = (select auth.uid())
    )
  );

drop policy if exists "payments_update_own" on public.payments;
create policy "payments_update_own" on public.payments
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (
    owner_id = (select auth.uid())
    and exists (
      select 1 from public.customers c
      where c.id = customer_id and c.owner_id = (select auth.uid())
    )
  );

-- -----------------------------------------------------------------------------
-- Índices (DATABASE.md §10)
-- -----------------------------------------------------------------------------
create index if not exists customers_owner_id_idx on public.customers (owner_id);
create index if not exists billing_plans_owner_id_idx on public.billing_plans (owner_id);
create index if not exists billing_plans_customer_id_idx on public.billing_plans (customer_id);
create index if not exists billing_plans_is_active_idx on public.billing_plans (is_active);
create index if not exists payments_owner_id_idx on public.payments (owner_id);
create index if not exists payments_customer_id_idx on public.payments (customer_id);
create index if not exists payments_billing_plan_id_idx on public.payments (billing_plan_id);
create index if not exists payments_owner_status_due_idx on public.payments (owner_id, status, due_date);

-- -----------------------------------------------------------------------------
-- save_customer_with_billing_plan
--
-- Cria (p_customer_id = null) ou atualiza um paciente e seu plano de cobrança
-- ativo na mesma transação. SECURITY INVOKER: as policies acima continuam
-- valendo, então um usuário nunca altera paciente/plano de outro.
-- -----------------------------------------------------------------------------
create or replace function public.save_customer_with_billing_plan(
  p_customer_id uuid,
  p_name text,
  p_email text,
  p_phone text,
  p_notes text,
  p_plan_type text,
  p_amount numeric,
  p_amount_mode text,
  p_occurrences_per_month integer,
  p_start_date date
)
returns public.customers
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_owner uuid := auth.uid();
  v_customer public.customers;
  v_plan_id uuid;
begin
  if v_owner is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;

  if p_plan_type not in ('MONTHLY', 'PACKAGE', 'SINGLE') then
    raise exception 'invalid plan type: %', p_plan_type using errcode = '22023';
  end if;

  if p_amount_mode not in ('TOTAL', 'PER_OCCURRENCE') then
    raise exception 'invalid amount mode: %', p_amount_mode using errcode = '22023';
  end if;

  if p_amount is null or p_amount < 0 then
    raise exception 'invalid amount' using errcode = '22023';
  end if;

  if p_occurrences_per_month is not null and p_occurrences_per_month < 1 then
    raise exception 'invalid occurrences per month' using errcode = '22023';
  end if;

  if p_customer_id is null then
    insert into public.customers (owner_id, name, email, phone, notes, is_active)
    values (v_owner, p_name, nullif(p_email, ''), nullif(p_phone, ''), nullif(p_notes, ''), true)
    returning * into v_customer;
  else
    update public.customers
       set name = p_name,
           email = nullif(p_email, ''),
           phone = nullif(p_phone, ''),
           notes = nullif(p_notes, ''),
           updated_at = now()
     where id = p_customer_id
    returning * into v_customer;

    if v_customer.id is null then
      -- Inexistente ou de outro usuário (RLS oculta a linha).
      raise exception 'customer not found' using errcode = 'P0002';
    end if;
  end if;

  select id into v_plan_id
    from public.billing_plans
   where customer_id = v_customer.id and is_active
   order by created_at desc
   limit 1;

  if v_plan_id is null then
    insert into public.billing_plans (
      owner_id, customer_id, type, amount, amount_mode,
      occurrences_per_month, start_date, is_active
    ) values (
      v_owner, v_customer.id, p_plan_type, p_amount, p_amount_mode,
      p_occurrences_per_month, coalesce(p_start_date, current_date), true
    );
  else
    update public.billing_plans
       set type = p_plan_type,
           amount = p_amount,
           amount_mode = p_amount_mode,
           occurrences_per_month = p_occurrences_per_month,
           start_date = coalesce(p_start_date, start_date),
           updated_at = now()
     where id = v_plan_id;
  end if;

  return v_customer;
end;
$$;

revoke all on function public.save_customer_with_billing_plan(
  uuid, text, text, text, text, text, numeric, text, integer, date
) from public, anon;

grant execute on function public.save_customer_with_billing_plan(
  uuid, text, text, text, text, text, numeric, text, integer, date
) to authenticated;
