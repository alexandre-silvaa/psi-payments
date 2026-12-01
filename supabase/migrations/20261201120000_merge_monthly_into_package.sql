-- =============================================================================
-- Mensalidade (MONTHLY) descontinuada: o plano recorrente passa a ser só o
-- pacote (PACKAGE), com uma cobrança no mês e valor total.
--
-- Converte os planos existentes mantendo o valor mensal cobrado:
--   * MONTHLY  → PACKAGE
--   * PACKAGE/MONTHLY com valor por sessão → valor total (amount * sessões)
-- Sessões avulsas (SINGLE) continuam com valor por sessão.
--
-- Cobranças já geradas não são alteradas; a mudança vale para as próximas
-- gerações.
-- =============================================================================

update public.billing_plans
   set amount = amount * coalesce(occurrences_per_month, 1),
       amount_mode = 'TOTAL',
       updated_at = now()
 where type in ('MONTHLY', 'PACKAGE')
   and amount_mode = 'PER_OCCURRENCE';

update public.billing_plans
   set type = 'PACKAGE',
       updated_at = now()
 where type = 'MONTHLY';
