# PROGRESSO — vatech

> Estado partilhado do projecto. Actualizado pelo JOCA (/start · executar-projeto · /save).
> Contexto pessoal de cada colaborador vive no Brain do proprio JOCA.

## Estado actual
Versão funcional completa para uso interno, só website (D2; o Electron foi removido, #31/#35). **Projeto só local desde a D24, sem produção online**; outra pessoa vai alojar. Local: web em `http://localhost:3000`, API em `:8000`, emails de dev no Mailpit (`docker-compose.yml`). Código em `frontend/` (Next.js) e `backend/` (Laravel). Em `main`: login, contas por convite do admin com aprovação (#101, D9; substitui o cadastro próprio do #89), funcionários só de leitura para o admin (cada pessoa gere a sua conta), erros da API em português (#87), pedidos com aprovação, agenda da equipa com privacidade para colegas (D7), dashboard para admin e funcionário, filtros e pesquisa global, menu lateral de ícones, paleta Setuptech, Definições editáveis (`PUT /api/me`, palavra-passe atual exigida) e API com opcache. CI (Pint + Pest, web) no GitHub Actions. Depois: data de nascimento e aniversários na agenda, anexos com pré-visualização (#77), pedido urgente, limites de dias por tipo e cúmulo de férias/ausências/licenças (#80, #83), pontes da empresa, ecrãs sem altura fixa em janelas baixas. Limpeza das issues abertas fundida nos PRs #84 e #86 (#7, #9, #10, #11, #17, #24); #12 fechada e #85 fechada como não reproduzível. Mais recente: permissões delegáveis (D23), tipos personalizados, histórico de atividade, estágio, pontes e fichas de RH (#104–#109), redesign fase 2 (#110), temas claro/escuro e limpeza automática aos 6 meses (#112), layout da simulação no calendário e «Ausentes» na coluna lateral do dashboard (#118). Admin inicial documentado no README e contas de teste só em `local`/`testing` (#132). `iniciar-local.bat` corre a API da pasta do projeto e cabeçalho em telemóvel corrigido (#134); textos no tratamento formal (#131). Issue aberta: #128.

Pendente: contacto nos termos (`TODO: contacto em falta`) e revisão dos termos genéricos. Para quem alojar: SMTP (`MAIL_*`; sem ele os convites não chegam por email e o admin copia o link), `FRONTEND_URL`, `APP_URL` e `CORS_ALLOWED_ORIGINS`. `vatech-api` suspensa no Render em 2026-12-03 (reversível).

## Workflows
tipo: [aplicacao]
| # | Workflow | Estado | Começa quando | Entrega | Prova |
|---|---|---|---|---|---|
| 1 | aplicacao (executar-projeto) | ⏳ E4 em curso (só local, D24) | — | app a correr em local; alojamento por outra pessoa (D24) | E4 |

## Fases
| Fase | Estado | Prova |
|---|---|---|
| S1 Produto (PRD inicial)        | ✅ 2026-11-18 | docs/PRD.md (8 pontos em "Fora de âmbito") |
| S2 Fluxos e capacidades         | ✅ 2026-11-18 | PRD §Fluxos (6) · §Ecrãs · §Entidades |
| S3 Stack + ambiente local       | ✅ 2026-11-18 | PRD §Stack (tabela Ambiente local) + docs/DECISIONS.md D1-D4 |
| S4 Infraestrutura               | ✅ 2026-11-18 | repo arthrtx/vatech (privado, criado 2026-11-18) · deploy: Ploi (D5; substituído, ver D24) |
| S5 Direccao de design           | ✅ 2026-11-18 | docs/DESIGN.md (referência HUROH; tokens por medir) |
| E1 Fundacao (scaffold+CI+hooks) | ✅ 2026-11-18 | scaffold, CI verde, hooks (#5) e PRs a fundir com CI verde |
| E2 Design (via: directo)        | ✅ 2026-11-19 | redesenho (#44), paleta Setuptech (#47), filtros (#45), dashboard (#42) |
| E3 Ponto de situacao            | ✅ 2026-12-03 | 327 testes Pest, 377 Vitest, build e tsc ok; telas percorridas como admin e funcionário; issues #126-#131 |
| E4 Desenvolvimento (ondas)      | ⏳ | PRs fundidos até #134; issue #128 aberta |
| Producao                        | ⬜ | sem produção (D24) |

## Ondas (preenchido na E4)
| Onda | Issues | Estado | Portao |
|---|---|---|---|

## Diario (mais recente primeiro)
- 2026-12-03 · Windows · PRs #133 e #134 fundidos (#127, #130); #129 fechada sem alteração; textos no tratamento formal (#131)
- 2026-12-03 · Windows · PR #132 fundido: admin inicial no README, trava no `DatabaseSeeder` (#126)
- 2026-12-03 · Windows · PR #125 fundido; E3 feito (issues #126-#131); `vatech-api` suspensa no Render
- 2026-12-02 · Windows · apagados `design-system/board`, `design-system/calendar` e `docs/referencias-design/`, sem uso
- 2026-12-02 · Windows · PR #121 fundido: sem scroll horizontal no calendário em telemóvel
- 2026-12-02 · Windows · PRs #119 (PROGRESSO) e #120 (limpeza: imagens repetidas, referências juntas em `docs/referencias-design/`, README) fundidos
- 2026-12-02 · commit `e119455` na `main` (mariaSantos): correções dos defeitos do teste geral na API, no site e no telemóvel
- 2026-12-02 · Windows · PR #118 fundido: a simulação do calendário faz scroll dentro do cartão com cabeçalho fixo; painel e legenda ficam abaixo da barra superior; «Ausentes» passa para a coluna lateral do dashboard do admin
- 2026-12-02 · Windows · projecto só local (D24): removidos render.yaml, Dockerfile.prod, entrypoint-prod.sh, deploy-web.yml, vercel.json, docs/DEPLOY.md e iniciar.bat; Vercel, TiDB e Render a desligar pelo utilizador (cópia dos dados antes)
- 2026-12-02 · Windows · PR #112 fundido: temas «claro»/«escuro», foco cinza no login, limpeza automática aos 6 meses (histórico e pedidos terminados; ficam pendentes e férias aprovadas do ano corrente e anterior) com aviso em Histórico e Pedidos. #113: o workflow de deploy define o Root Directory `frontend` no Vercel pela API
- 2026-12-02 · Windows · PR #111 fundido: repositório dividido em `frontend/` (Next.js) e `backend/` (Laravel); CI, `render.yaml` e `docker-compose.yml` ajustados. #110 (redesign, fase 2) fundido antes
- 2026-11-26 · Windows · PRs #104–#109 fundidos: permissões delegáveis (apagar pessoas e pedidos, D23), tipos personalizados, histórico de atividade, estágio, pontes, fichas de RH
- 2026-11-25 · Windows · PR #90 fundido (#89): cadastro próprio (/registo, /termos genéricos a rever), verificação de email por link assinado, login bloqueado sem verificar, admin sem criar/editar/apagar funcionários (lista só de leitura); produção sem SMTP (contas novas não recebem o link)
- 2026-11-25 · Windows · PR #88 fundido (#87): erros 401/403/404/405/429 da API em português
- 2026-11-19 · Windows · PR #86 fundido (#11); #85 fechada (não reproduz); #12 fechada com teste em produção; web/vercel.json não travou os builds fora da main
- 2026-11-19 · Windows · PR #84 fundido (5 issues fechadas); Vercel só constrói a main (web/vercel.json) por causa do limite de deploys
- 2026-11-19 · Windows · retoma via /start: PROGRESSO sincronizado com o git (main em 70a444b, até #83); 7 issues abertas, nenhum PR aberto
- 2026-11-19 · Windows · fundidos #44 menu lateral, #45 filtros, #47 paleta Setuptech, #48 Definições editáveis (`PUT /api/me`); API reiniciada; worktrees antigos removidos; dev server web reiniciado com cache limpo
- 2026-11-19 · Windows · fundidos #36 (sem Electron), #39 (opcache/workers), #42 (dashboard), #34 (busca sempre visível)
- 2026-11-18 · Windows · agenda, funcionários CRUD, pedidos e aprovação, privacidade D7 (#4 a #32)
- 2026-11-18 · Windows · E1: scaffold commitado e enviado para o GitHub, CI verde, labels criadas, iniciar.bat e docs/API-CONTRATO.md adicionados
- 2026-11-18 · Windows · entrevista /start concluída; PRD, DECISIONS, DESIGN e PROGRESSO criados
