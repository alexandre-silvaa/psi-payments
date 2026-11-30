-- =============================================================================
-- Relatórios de atendimento + chat com IA por paciente (TODO §11).
--
-- Dados de saúde (LGPD): RLS por owner_id em tudo, bucket de áudio privado
-- com pasta por usuário, chaves de IA somente nas Edge Functions.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- session_reports: relatório de uma sessão (rascunho gerado pela IA → revisado)
-- -----------------------------------------------------------------------------
create table if not exists public.session_reports (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  customer_id uuid not null references public.customers (id) on delete cascade,
  session_date date not null default current_date,
  status text not null default 'DRAFT' check (status in ('DRAFT', 'FINAL')),
  -- Campos estruturados (editáveis pelo profissional).
  summary text not null default '',
  main_topics text[] not null default '{}',
  emotional_state text not null default '',
  interventions text[] not null default '{}',
  risk_flags text[] not null default '{}',
  next_steps text[] not null default '{}',
  -- Origem: transcrição literal do áudio e caminho no Storage.
  transcript text,
  audio_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists session_reports_owner_id_idx on public.session_reports (owner_id);
create index if not exists session_reports_customer_date_idx
  on public.session_reports (customer_id, session_date desc);

-- -----------------------------------------------------------------------------
-- patient_ai_messages: histórico do chat com IA de cada paciente
-- -----------------------------------------------------------------------------
create table if not exists public.patient_ai_messages (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  customer_id uuid not null references public.customers (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  kind text not null default 'text' check (kind in ('text', 'audio')),
  content text not null,
  report_id uuid references public.session_reports (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists patient_ai_messages_customer_created_idx
  on public.patient_ai_messages (customer_id, created_at);
create index if not exists patient_ai_messages_owner_id_idx on public.patient_ai_messages (owner_id);

-- -----------------------------------------------------------------------------
-- RLS
-- -----------------------------------------------------------------------------
alter table public.session_reports enable row level security;
alter table public.patient_ai_messages enable row level security;

drop policy if exists "session_reports_select_own" on public.session_reports;
create policy "session_reports_select_own" on public.session_reports
  for select to authenticated using (owner_id = (select auth.uid()));

drop policy if exists "session_reports_insert_own" on public.session_reports;
create policy "session_reports_insert_own" on public.session_reports
  for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and exists (
      select 1 from public.customers c
      where c.id = customer_id and c.owner_id = (select auth.uid())
    )
  );

drop policy if exists "session_reports_update_own" on public.session_reports;
create policy "session_reports_update_own" on public.session_reports
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

-- Relatório pode ser descartado (ex.: transcrição errada).
drop policy if exists "session_reports_delete_own" on public.session_reports;
create policy "session_reports_delete_own" on public.session_reports
  for delete to authenticated using (owner_id = (select auth.uid()));

drop policy if exists "patient_ai_messages_select_own" on public.patient_ai_messages;
create policy "patient_ai_messages_select_own" on public.patient_ai_messages
  for select to authenticated using (owner_id = (select auth.uid()));

drop policy if exists "patient_ai_messages_insert_own" on public.patient_ai_messages;
create policy "patient_ai_messages_insert_own" on public.patient_ai_messages
  for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and exists (
      select 1 from public.customers c
      where c.id = customer_id and c.owner_id = (select auth.uid())
    )
  );

-- -----------------------------------------------------------------------------
-- Storage: bucket privado para os áudios. Caminho: <owner_id>/<customer_id>/<arquivo>
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'session-audio',
  'session-audio',
  false,
  26214400, -- 25 MB (limite comum das APIs de transcrição)
  array['audio/webm', 'audio/ogg', 'audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/x-m4a', 'audio/m4a']
)
on conflict (id) do nothing;

drop policy if exists "session_audio_select_own" on storage.objects;
create policy "session_audio_select_own" on storage.objects
  for select to authenticated
  using (bucket_id = 'session-audio' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "session_audio_insert_own" on storage.objects;
create policy "session_audio_insert_own" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'session-audio' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "session_audio_delete_own" on storage.objects;
create policy "session_audio_delete_own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'session-audio' and (storage.foldername(name))[1] = (select auth.uid())::text);
