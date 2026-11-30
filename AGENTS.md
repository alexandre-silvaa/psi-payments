# Escopo deste arquivo

> Este é o AGENTS.md raiz da aplicação. Suas regras se aplicam ao projeto inteiro. Futuramente poderão existir arquivos AGENTS.md dentro de módulos, features ou pastas específicas. Quando existirem, as regras mais específicas do diretório devem complementar ou sobrescrever as regras gerais deste arquivo quando houver conflito.

Leia este arquivo antes de analisar ou alterar código.

## Visão geral do projeto

Psi Payments é uma aplicação React para controle de clientes e pagamentos e um estudo de arquitetura frontend organizada. O domínio planejado inclui login, dashboard, clientes, pagamentos pendentes/atrasados/realizados, observações e cobranças mensais, avulsas ou por pacote.

Estado atual: fundação técnica, autenticação com Supabase Auth e layout base implementados. Features de domínio (`customers`, `payments`, `dashboard`) em desenvolvimento com placeholders. Não tratar item planejado como pronto.

Stack: React, TypeScript, Vite, npm, Tailwind CSS v4, shadcn/ui, Base UI, Vega, Lucide, React Router, TanStack Query, Supabase, React Hook Form, Yup, `@hookform/resolvers`, date-fns e Sonner. Não usar Zod.

## Regras gerais

- Entender fluxo, arquitetura e contratos antes de alterar.
- Buscar implementação semelhante antes de criar solução.
- Fazer a menor mudança que resolve a tarefa.
- Preservar comportamento e decisões existentes.
- Não inventar dependências, scripts, endpoints, tabelas ou funcionalidades.
- Marcar como planejado aquilo que ainda não existe.
- Revisar consumidores ao mudar contrato compartilhado.
- Não refatorar fora do escopo.

## Arquitetura

Fluxo padrão:

```text
Page / Component
        ↓
Hook
        ↓
TanStack Query
        ↓
Repository
        ↓
Supabase
```

Regra complexa/orquestração real pode usar:

```text
Page / Component → Hook → Use Case → Repository → Supabase
```

- Não criar Use Case para CRUD simples.
- Não usar Facade por padrão.
- Não criar Adapter ou camada adicional sem necessidade concreta.
- Supabase/backend é fonte da verdade para dados e regras persistidas.
- Validação de UX não substitui validação definitiva.

## Estrutura de pastas

Estrutura-alvo, criada incrementalmente:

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

Não criar pastas vazias antecipadamente. `src/features` ainda não existe. `src/components/ui/button.tsx` e `src/lib/utils.ts` são caminhos legados; `components.json` direciona novas gerações para `src/shared`.

## Responsabilidades por camada

### `src/app`

- Providers, rotas, layouts globais e composição principal.
- Sem regra de domínio.
- Fluxo: `main.tsx` → `App` → `AppProvider` → `AppRoutes`.
- `main.tsx` deve permanecer mínimo.

### `src/features`

- Código específico do domínio.
- Pode conter `components`, `pages`, `hooks`, `repositories`, `schemas` e `types`.
- Criar somente subpastas necessárias.
- Componente/regra de domínio não pertence a `shared`.

### `src/shared`

- UI genérica, hooks genéricos, infraestrutura, estilos, tipos e utilitários realmente compartilháveis.
- Dois usos não tornam automaticamente um código genérico.
- Sem regra específica de cliente, pagamento ou autenticação.

## React

- Componentes pequenos, focados e com responsabilidade clara.
- Separar fetching e renderização quando melhorar clareza/teste.
- Estado local simples permanece no React.
- Estado remoto usa TanStack Query.
- Não adicionar Redux, Zustand ou equivalente sem necessidade concreta.
- Não acessar banco/Supabase em componente de apresentação.
- Evitar componentes que misturam consulta, transformação complexa, formulário e UI.

## Hooks

- Hooks de feature coordenam tela, TanStack Query e repositories.
- Reutilizar `useAppQuery` e `usePaginatedQuery` quando os contratos servirem.
- Não duplicar paginação.
- Não criar hook que apenas renomeia um retorno sem valor adicional.
- Manter regras dos hooks e dependências corretas.
- Defaults globais ficam no provider sempre que possível.

## TanStack Query

- Usar para queries, mutations, cache, loading, refetch, sincronização e invalidação.
- `queryKey` estável, determinística e específica.
- Invalidar somente recursos afetados.
- Diferenciar loading inicial, fetching, refetch e mutation.
- Não bloquear a interface em refetch de background.
- Não repetir default global em cada hook.
- Defaults atuais: `staleTime: 60_000`, `retry: 1`, `refetchOnWindowFocus: false`.
- `QueryCache`, `MutationCache` e Sonner globais estão planejados, não implementados.

## Queries paginadas

- Paginação tradicional server-side.
- Entrada: `page`, `pageSize`, `filters`.
- Saída: `data` e `pagination` com `page`, `pageSize`, `total`, `totalPages`.
- Reutilizar `src/shared/@types/pagination.types.ts` e `usePaginatedQuery`.
- `queryKey` inclui página, tamanho e filtros.
- Mudança de filtro ou `pageSize` → página 1.
- Enviar filtros à consulta Supabase.
- Não carregar tudo para filtrar/paginar no frontend.
- Não usar `useInfiniteQuery` nas listagens administrativas atuais.
- Validar vazio, total zero, primeira/última página e conjunto reduzido por filtro.

## Repositories

- Isolam origem e detalhes de acesso a dados.
- Recebem/retornam contratos tipados.
- Pages/components não chamam `supabase.from(...)`.
- Reutilizar repository existente; não duplicar camada ou endpoint.
- Usar nomes descritivos coerentes com o domínio.
- Relacionamentos usam IDs validados contra a entidade correta.
- Use Case só entra quando houver regra/orquestração relevante.

## Supabase

- Client único em infraestrutura compartilhada, usado pelos repositories.
- Local atual: `src/shared/infrastructure/supabase/supabase.client.ts`; arquivo vazio.
- Não inventar variáveis de ambiente antes da configuração adotada.
- Nunca expor service role key no frontend.
- Segurança não depende da UI.
- Habilitar RLS e criar policies ao configurar tabelas.
- Confirmar schema, colunas, relações, payload e resposta reais.
- Storage somente se surgir necessidade.

## shadcn/ui

- Base UI, preset `base-vega`, Lucide, Tailwind CSS v4 e CSS variables.
- Novos componentes: `src/shared/components/ui`.
- Comando: `npm exec shadcn -- add <componente>`; revisar diff.
- Reutilizar primitivas existentes.
- Componente de domínio fica na feature.
- Não alterar `components.json` sem necessidade.
- Não ampliar a divergência dos caminhos legados de Button/`cn`.

## Estilos

- CSS global: `src/shared/styles/index.css`.
- Tailwind CSS v4 e tokens CSS.
- Dark mode via `.dark`.
- Preferir `bg-background`, `text-foreground`, `bg-primary`, `border-border`, `text-muted-foreground`, `text-success`, `text-warning`, `text-danger`.
- Evitar cor hardcoded quando houver token semântico.
- Toda UI deve funcionar em light/dark.
- Não executar formatter/fix em massa sem verificar escopo.

## Formulários e Yup

- React Hook Form + Yup + `@hookform/resolvers/yup`.
- Não usar Zod.
- Schema específico fica na feature: `features/customers/schemas/customer-form.schema.ts`.
- Schema valida entrada/UX; regra real fica na camada adequada e no backend quando aplicável.
- Tipar valores, payload e retorno.
- Não duplicar mensagens de erro globais.

## Providers

- Globais atuais: `ThemeProvider`, `QueryProvider`, `AuthProvider`, agregados em `AppProvider`.
- Ordem atual: Theme → Query → Auth.
- Não criar provider global sem necessidade transversal.
- Provider de feature permanece na feature.
- Não mover estado local simples para Context.

## Tema

- Suportar `light`, `dark`, `system`.
- Persistir preferência em `localStorage`.
- Em `system`, observar `prefers-color-scheme` e mudanças.
- Alternar `.dark` no `<html>`.
- Não usar preferência do sistema como única fonte; respeitar escolha persistida.
- Usar tokens CSS.

## Autenticação

- Provider atual é parcial: usuário somente em memória.
- Supabase Auth, sessão persistida e rotas protegidas ainda não existem.
- Ao integrar: centralizar sessão, limpar subscriptions e representar loading inicial.
- Proteção de rota não substitui RLS.
- Não inventar campos além do contrato real.

## Imports

- `@/*` = `src/*`, configurado em TypeScript e Vite.
- Preferir imports absolutos; evitar relativos longos.
- Respeitar aliases shadcn: `@/shared/components`, `@/shared/lib/utils`, `@/shared/components/ui`, `@/shared/lib`, `@/shared/hooks`.
- Não ampliar imports dos caminhos legados.

## TypeScript

- Disciplina de TypeScript estrito.
- Evitar `any`; usar `unknown` + narrowing quando necessário.
- Tipar contratos públicos, repositories, payloads e respostas.
- Reutilizar tipos; não duplicar contratos.
- Manter tipos próximos da responsabilidade.
- Não criar enum temporário sem necessidade.
- Preservar checks de unused/fallthrough.
- O tsconfig ainda não declara `strict: true`; não alegar modo estrito ativo. Ativação deve ser deliberada e validada.

## Tratamento de erros

- Investigar mensagem, payload, contrato, origem, mapeamento e relações.
- Corrigir causa; não remover validação ou esconder erro com fallback genérico.
- Centralizar erros globais via `QueryCache`/`MutationCache` + Sonner quando implementados.
- Não espalhar `toast.error` idêntico.
- Erro contextual pode ser tratado localmente.
- Não exibir detalhes sensíveis do Supabase.

## Performance

- Evitar requests duplicados; verificar cache/dados existentes.
- Paginar e filtrar no servidor.
- Manter `queryKey` completa.
- Não invalidar todo cache sem necessidade.
- Não usar loading global para background refetch.
- Memoizar somente com benefício/identidade estável necessária.
- Evitar providers com rerender global desnecessário.
- Evitar consulta de relações registro a registro quando a origem pode resolver.

## Criação de novas features

1. Ler este arquivo e procurar `AGENTS.md` específico.
2. Inspecionar feature semelhante e contratos.
3. Criar somente diretórios necessários em `src/features/<nome>`.
4. Definir tipos/schemas próximos da feature.
5. Implementar repository sobre o client compartilhado.
6. Criar hooks de query/mutation.
7. Reutilizar recursos compartilhados.
8. Criar UI sem acesso direto à infraestrutura.
9. Registrar rota em `app`.
10. Validar loading, vazio, erro, sucesso e integração.

## Práticas proibidas

- Zod.
- Supabase direto em page/component.
- Paginação/filtros administrativos somente no frontend.
- `useInfiniteQuery` nas listagens atuais.
- Duplicar paginação ou erros globais.
- Use Case CRUD, Facade de repasse ou Adapter sem necessidade.
- Mock/hardcode para dado existente no backend.
- Fallback que mascara erro.
- Estado global/provider/dependência sem necessidade concreta.
- Arquivo vago como `helpers.ts`, `service.ts` ou `utils.ts` em feature sem responsabilidade clara.
- Mover código para `shared` só por dois usos.
- Refatoração fora do escopo.
- Mudança automática em massa sem revisar impacto.

## Checklist antes de finalizar

- [ ] Li este `AGENTS.md` antes de alterar o projeto.
- [ ] Verifiquei se existe um `AGENTS.md` mais específico na pasta em que estou trabalhando.
- [ ] Reutilizei componentes e hooks existentes antes de criar novos.
- [ ] Não coloquei chamada direta ao Supabase em componente de UI.
- [ ] Não dupliquei lógica de paginação.
- [ ] Não dupliquei tratamento global de erros.
- [ ] Mantive filtros e paginação server-side.
- [ ] Mantive regras específicas dentro da feature correta.
- [ ] Não criei abstrações desnecessárias.
- [ ] Não introduzi dependências novas sem necessidade.
- [ ] Utilizei os aliases do projeto.
- [ ] Mantive compatibilidade com o tema claro e escuro.
- [ ] Utilizei tokens semânticos de estilo quando disponíveis.
- [ ] Mantive tipagem adequada e evitei `any`.
- [ ] Validei os fluxos alterados antes de finalizar.

Também revisar diff, consumidores de contratos e integração request/response. Quando aplicável, validar criação, edição, listagem, vazio/nulo/inexistente e erros. Verificações disponíveis: `npm run lint` e `npm run build`. Não há script de testes; não inventar um.

## Evolução futura

Estratégia prevista:

```text
AGENTS.md
src/features/customers/AGENTS.md
src/features/payments/AGENTS.md
src/features/auth/AGENTS.md
```

Não criar arquivos locais antecipadamente. O raiz mantém regras gerais. Arquivos locais poderão definir domínio, nomenclatura, repositories, formulários, regras de negócio, componentes, testes e contratos. Em conflito, vale a instrução mais específica do diretório.
