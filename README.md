# Psi Payments

Aplicação web para controle de clientes e pagamentos. Também é um projeto de estudo de arquitetura frontend organizada, baseada em features e com abstrações criadas somente quando resolvem necessidades concretas.

## Estado do projeto

### Implementado

- Autenticação com Supabase Auth (login, cadastro com senha forte, logout, sessão persistida, rotas protegidas).
- Layout com sidebar responsiva, tema `light`/`dark`/`system` e paleta teal.
- **Pacientes** (`/customers`, `/customers/:id`): listagem paginada com filtros server-side, cadastro/edição com plano de cobrança (transação via RPC `save_customer_with_billing_plan`), inativação e página de detalhes.
- **Pagamentos** (`/payments`): listagem paginada com filtros (paciente, status, vencimento), cadastro manual, dar baixa, cancelar, reabrir. `OVERDUE` é derivado (pendente + vencido), não armazenado.
- **Geração de cobranças** a partir dos planos (RPC `generate_month_payments` / `generate_plan_payments`), idempotente por `(billing_plan_id, reference_month, sequence)`.
- **Dashboard** (`/`) com totais calculados no banco (RPC `get_payment_summary`), pacientes ativos, atrasados e próximos vencimentos.
- **Assistente com IA por paciente** (código pronto, **desligado**): áudio da sessão → transcrição → rascunho de relatório estruturado → revisão; perguntas sobre o histórico. Ativação descrita em "Assistente com IA".
- RLS por `owner_id` em todas as tabelas; migrations em `supabase/migrations`.

### Planejado

- Política de retenção/exclusão automática dos áudios após transcrição.
- Escolha definitiva do provedor de transcrição.

## Assistente com IA (Edge Functions)

> **Desligado.** Para ativar: mover `supabase/pending/20261129200000_session_reports_ai.sql` para `supabase/migrations/`, rodar `npx supabase db push`, configurar os secrets abaixo, publicar as funções e mudar `features.aiReports` para `true` em `src/shared/config/config.ts`.

Fluxo: `Componente → Hook → Repository → supabase.functions.invoke → Edge Function → (STT, Claude) → Supabase (RLS)`.

- `supabase/functions/process-session-audio`: baixa o áudio do bucket privado `session-audio`, transcreve e gera o rascunho em `session_reports`.
- `supabase/functions/ask-patient-history`: responde perguntas com base nos relatórios do paciente (histórico em prompt cache).
- As funções usam o JWT do usuário (nunca service role): RLS vale também nelas.
- Nome, e-mail e telefone do paciente não são enviados aos provedores de IA.

Secrets (`npx supabase secrets set NOME=valor`):

| Secret | Uso |
| --- | --- |
| `ANTHROPIC_API_KEY` | Estruturação do relatório e perguntas (modelo `claude-opus-5-5`). |
| `TRANSCRIPTION_API_KEY` | Provedor de transcrição (formato OpenAI `/audio/transcriptions`). |
| `TRANSCRIPTION_API_URL` | Opcional. Padrão OpenAI; Groq: `https://api.groq.com/openai/v1/audio/transcriptions`. |
| `TRANSCRIPTION_MODEL` | Opcional. Padrão `gpt-4o-transcribe`; Groq: `whisper-large-v3`. |

Deploy das funções: `npx supabase functions deploy process-session-audio ask-patient-history`.

## Stack

- React 19, React DOM, TypeScript 6, Vite 8 e npm.
- Tailwind CSS v4.
- shadcn/ui com Base UI, preset Base Vega, CSS variables e Lucide React.
- React Router e TanStack Query.
- Supabase e Supabase Auth (integração planejada).
- React Hook Form, Yup e `@hookform/resolvers`.
- date-fns e Sonner.

Formulários usam Yup. Zod não faz parte da arquitetura.

## Requisitos

- Node.js `^20.19.0` ou `>=22.12.0`, conforme requisito do Vite instalado.
- npm.

O projeto ainda não define `engines` no `package.json`.

## Instalação e execução

```bash
npm install
npm run dev
```

Build e preview:

```bash
npm run build
npm run preview
```

## Scripts existentes

| Script | Comando | Finalidade |
| --- | --- | --- |
| `dev` | `vite` | Servidor de desenvolvimento. |
| `build` | `tsc -b && vite build` | Verifica TypeScript e gera o build. |
| `lint` | `eslint .` | Executa ESLint. |
| `preview` | `vite preview` | Serve localmente o build. |

Não há script de testes configurado.

## Estrutura

Estrutura atual:

```text
src/
├── app/
│   ├── providers/
│   ├── routes/
│   └── app.tsx
├── components/ui/                 # caminho legado atual
├── lib/                           # caminho legado atual
├── shared/
│   ├── @types/
│   ├── assets/
│   ├── components/
│   ├── hooks/
│   ├── infrastructure/supabase/
│   └── styles/index.css
└── main.tsx
```

Estrutura-alvo, criada conforme a necessidade:

```text
src/
├── app/
│   ├── providers/
│   ├── routes/
│   ├── layouts/
│   └── app.tsx
├── features/
│   ├── auth/
│   ├── customers/
│   ├── payments/
│   └── dashboard/
├── shared/
│   ├── components/ui/
│   ├── hooks/
│   ├── infrastructure/
│   ├── lib/
│   ├── styles/
│   ├── types/
│   └── utils/
└── main.tsx
```

`src/features` ainda não existe. A árvore é direção arquitetural, não exigência para criar pastas vazias.

## Arquitetura

Organização por features e separação pragmática:

```text
Page / Component
        ↓
Hook da feature
        ↓
TanStack Query
        ↓
Repository
        ↓
Supabase
```

Use Case entra somente com regra complexa ou orquestração real:

```text
Page / Component → Hook → Use Case → Repository → Supabase
```

CRUD simples não ganha Use Case. Facades, Adapters e camadas equivalentes não são padrão.

`src/app` concentra providers, rotas, layouts globais e composição. Código de domínio fica nas features. O bootstrap segue:

```text
main.tsx → App → AppProvider → AppRoutes
```

Cada feature concentra, quando necessários, `components`, `pages`, `hooks`, `repositories`, `schemas` e `types`. `shared` recebe apenas recursos realmente genéricos; dois usos não tornam automaticamente um módulo compartilhado.

## Fluxo de uma query

1. Page/component chama um hook da feature.
2. O hook usa TanStack Query e define a `queryKey`.
3. A `queryFn` chama o repository.
4. O repository usa o client compartilhado do Supabase.
5. TanStack Query mantém cache, loading, erro, refetch e sincronização.

`useAppQuery` existe para queries simples. Defaults globais pertencem preferencialmente ao `QueryProvider`; o hook não substitui TanStack Query.

## Query paginada

Paginação administrativa é tradicional e server-side:

```text
UI → usePaginatedQuery → hook da feature → repository → Supabase
```

```ts
type PaginationParams<TFilters> = {
  page: number;
  pageSize: number;
  filters: TFilters;
};

type PaginatedResponse<TData> = {
  data: TData[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
};
```

`usePaginatedQuery` controla página, `pageSize`, filtros, navegação, reset, atualização parcial, refetch e estados da query. Filtro ou `pageSize` alterado → página 1. A chave efetiva inclui:

```ts
["customers", { page, pageSize, filters }]
```

Filtros devem chegar ao Supabase. Não carregue todos os registros para filtrar/paginar no navegador. Não use `useInfiniteQuery` nessas listagens.

## Repository Pattern e Supabase

Repositories isolam a origem dos dados, por exemplo `customerRepository.findMany(params)`. Pages/components não executam `supabase.from(...)`.

O client compartilhado fica em `src/shared/infrastructure/supabase/supabase.client.ts`. O arquivo existe, mas está vazio; configuração, ambiente e repositories ainda serão implementados.

Supabase fornecerá PostgreSQL e autenticação; Storage poderá ser adotado se necessário. O frontend não é fronteira de segurança. Tabelas devem usar RLS e policies compatíveis com o acesso. Nunca exponha service role key no frontend.

## TanStack Query

O `QueryProvider` atual define:

- `staleTime`: 1 minuto.
- `retry`: 1.
- `refetchOnWindowFocus`: `false`.

Estado remoto usa TanStack Query; estado local simples permanece no React. Redux, Zustand ou outro estado global só entra com necessidade concreta.

Tratamento via `QueryCache`, `MutationCache` e Sonner está planejado. Quando existir, mensagens globais não devem ser repetidas em cada hook; erros contextuais podem ser tratados localmente.

## Tema

`ThemeProvider` suporta `light`, `dark` e `system`, persiste `app-theme`, acompanha `prefers-color-scheme` em `system` e alterna `.dark` no `<html>`.

Tokens ficam em `src/shared/styles/index.css`. Prefira `bg-background`, `text-foreground`, `border-border`, `text-muted-foreground`, `text-success`, `text-warning` e `text-danger` a cores hardcoded.

## Auth Provider

O provider atual expõe `user`, `isAuthenticated` e `setUser`, somente em memória. Login/logout, restauração de sessão, listener do Supabase Auth e rotas protegidas ainda são planejados. Não o trate como autenticação pronta para produção.

## Formulários

Use React Hook Form, Yup e `@hookform/resolvers/yup`. Schemas específicos ficam na feature:

```text
src/features/customers/schemas/customer-form.schema.ts
```

Schemas validam entrada/UX. Regras reais de negócio não devem existir somente no formulário. Não use Zod.

## shadcn/ui

`components.json` usa Base UI, `base-vega`, Lucide, Tailwind CSS v4 e CSS variables. Aliases:

```json
{
  "components": "@/shared/components",
  "utils": "@/shared/lib/utils",
  "ui": "@/shared/components/ui",
  "lib": "@/shared/lib",
  "hooks": "@/shared/hooks"
}
```

Adicionar componente com o CLI instalado:

```bash
npm exec shadcn -- add input
```

Destino configurado: `src/shared/components/ui`. Revise o diff. `Button` e `cn` atuais ainda estão em caminhos legados; não amplie a divergência. Componentes de domínio, como `customer-table.tsx`, ficam na feature e compõem primitivas compartilhadas.

## Imports e TypeScript

`@/*` aponta para `src/*` no TypeScript e Vite. Prefira imports absolutos e evite caminhos relativos longos.

O projeto adota disciplina de TypeScript estrito, tipos públicos explícitos e ausência de `any`. A configuração atual possui checks de unused/fallthrough, mas ainda não declara `strict: true`; ativá-lo é passo futuro e exige validação do código existente.

## Como criar uma feature

1. Crie `src/features/<feature>` ao iniciar a implementação.
2. Adicione somente subpastas necessárias.
3. Defina contratos próximos da feature.
4. Implemente repository sem expor Supabase à UI.
5. Crie hooks de query/mutation sobre o repository.
6. Componha UI com primitivas de `shared`.
7. Registre a rota em `src/app/routes`.
8. Valide loading, vazio, erro e sucesso.

## Como criar uma listagem paginada

1. Defina filtros tipados.
2. Faça o repository receber `PaginationParams<TFilters>`.
3. Aplique range, ordenação e filtros na consulta remota.
4. Retorne `PaginatedResponse<TData>` com total e `totalPages`.
5. Crie hook da feature sobre `usePaginatedQuery`.
6. Use base estável de `queryKey`; o hook anexa página, tamanho e filtros.
7. Diferencie loading inicial de fetching em background.
8. Valide vazio, primeira/última página, filtros e `pageSize`.

## Convenções principais

- Supabase/backend = fonte da verdade.
- Componentes pequenos; fetching separado da renderização quando útil.
- Domínio na feature; genéricos em `shared`.
- Não duplicar paginação ou erros globais.
- Não criar Use Cases, Facades ou Adapters de mero repasse.
- Não adicionar dependências/providers sem necessidade.
- Usar npm e ler `AGENTS.md` antes de alterar o projeto.

## Próximos passos

1. Configurar Supabase e ambiente.
2. Integrar Auth e proteger rotas.
3. Centralizar erros e montar o Toaster do Sonner.
4. Consolidar caminhos legados de UI/lib nos aliases configurados.
5. Criar features conforme os fluxos forem implementados.
6. Modelar banco, migrations, RLS e policies.
7. Definir testes e scripts.
8. Avaliar `strict: true` com correções validadas.
