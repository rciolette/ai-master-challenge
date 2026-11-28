# Sessões locais da v1: resumo da primeira tentativa (Claude Code)

> 26 a 28/11/2026, Claude Code no app desktop. A v1 foi descartada e não faz parte desta submissão.
> Fonte: o arquivo pessoal da v1 em `~/Documents/lead-scorer-v1-arquivo/`, fora do repositório. Ele guarda os 7 históricos (`.jsonl`) das sessões, o código, o process log da v1 (`jornada.md`, `encerramento-v1.md`), os docs (`logica-score.md`, `arquitetura.md`, `limitacoes.md`), as memórias e o registro da Vercel.
> Horários em UTC, como nos históricos.

## 1. As sessões
| Sessão | Papel | Pedidos do Raphael | Período (UTC) |
|---|---|---|---|
| `29dad114` | Orquestrador: plano multiagente, modelo de cada agente, git, encerramento e arquivamento | 170 | 26/11 19:37 → 28/11 19:27 |
| `54a815c9` | Dados / Lead Score (`lead-score-data`) | 18 | 26/11 18:49 → 27/11 01:06 |
| `90c23814` | Backend (`backend-arquitetura`) | 75 | 26/11 19:31 → 27/11 01:06 |
| `47bf698f` | UI/UX (`ui-ux`) | 51 | 26/11 19:33 → 21:28 |
| `8954153a` | Documentação (`documentacao-submissao`) | 53 | 26/11 19:34 → 27/11 01:06 |
| `c764dade` e `7008b90b` | Frontend (`frontend`); a segunda foi uma tentativa interrompida | 81 e 4 | 26/11 19:35 → 27/11 01:06 |

O Revisor+QA (`revisor-qa`) rodou como subagente dentro dessas sessões. As sessões falavam entre si por mensagens cruzadas, e o Raphael aprovava cada portão.

## 2. O que foi analisado
- **Raio-X das 4 tabelas** (pipeline, contas, produtos e time): 8.800 deals, sendo 2.089 abertos (1.589 Engaging e 500 Prospecting) e 6.711 fechados.
- **Limpeza:** `GTXPro` → `GTX Pro` (1.480 linhas) e `technolgy` → `technology` (12 contas). A conta vazia foi mantida como `null`, porque 68% dos abertos não têm conta.
- **Tempo:** nenhum deal fechado passou de 138 dias abertos. As perdas acontecem cedo (mediana de 14 dias), e a chance de ganho sobe com a idade até esse ponto (63% no dia 0, 71% no dia 90).
- **Perfil:** produto, setor, porte e receita quase não mudam o win rate (60% a 66%). Nenhum atributo de perfil passou de +2 p.p.
- **Teto do dataset:** só a idade dá AUC 0,565, e produto com ICP dá 0,505.
- **Vazamento:** "tem conta" sozinho dá AUC 0,754, porque o campo é preenchido perto do fechamento.
- **Trimestre:** o baseline mostrou que deal ainda aberto depois do fim do trimestre seguinte ao do engajamento nunca foi ganho.
- **Win rate no tempo:** caiu de 82% (4º tri de 2016) para cerca de 60% em 2017.

## 3. O modelo de score
Score de 0 a 100, com regras explicáveis e sem ML, calculado uma vez e congelado. Mover o card no kanban não muda score nem faixa: só as etiquetas mudam. O vendedor fica fora do score, e a performance dele vai para o painel do manager.

| Camada (S3) | Peso | Regra |
|---|---|---|
| Tempo no pipeline | 50 | Rampa nos primeiros 14 dias, pontos cheios até 138 dias e meia-vida de 45 dias depois. Prospecting tem nota fixa (14,3) |
| Produto e valor | 30 | Win rate do produto e preço de tabela |
| Encaixe com o cliente ideal (ICP) | 20 | Setor, porte e receita comparados com os ganhos. Sem conta vale 10 (neutro) |

- **Faixas A a D só nos abertos.** Os fechados mostram Ganho ou Perdido, sem faixa; o score de referência deles fica só no banco.
- **Etiquetas de ação:** Follow-up, Reativar (acima de 138 dias) e Prospectar, recalculadas a cada 30 dias.
- **Motivos com número** no card e no drawer, por exemplo "Engajado há 55 dias; ganhos fecham em ~57 dias (mediana)".
- **Ordem de prioridade dos abertos:** faixa, depois score, depois ação.
- **Evolução:** o modelo mudou 3 vezes. A versão 1 (Tempo 35, Etapa 25, Produto 25, ICP 15) não separava as faixas (AUC 0,495, faixa D vazia). A P2 trouxe a curva de 138 dias. A S3 tirou a Etapa para seguir a regra "a faixa não muda com a etapa".

## 4. A arquitetura
```
CSVs ─► scoring em Python ─► scored_deals.json ─► npm run seed ─► PGlite ─► API Next.js ─► telas
```
- **App:** Next.js 16 com PGlite, o Postgres embutido. Roda local com `npm install`, `npm run seed` e `npm run dev`, sem conta nem `.env`.
- **Banco:** a decisão foi revista 4 vezes (SQLite → Supabase com PGlite → PGlite com Supabase opcional → PGlite único). O DDL fica em 4 migrations, com RLS sem policies.
- **Perfis:** Vendedor, Manager e Diretoria, com login simulado e escopo aplicado no servidor. Um filtro na URL nunca amplia o escopo.
- **Escrita:** só o vendedor dono edita (403 para os outros, 404 fora do escopo). Won e Lost são terminais (422) e só aceitam notas. A perda exige `close_reason`. Movimento fora do fluxo é aceito, gravado como `irregular` e pede confirmação. O histórico fica em `deal_events`.
- **Modo demo:** o mesmo app com `LS_DEMO=1`, com o PGlite em memória e as alterações no `localStorage`. A troca acontece só em `lib/db.ts`. Ficou publicado na Vercel até 28/11, quando o projeto foi apagado.
- **Agentes:** 6 definições (Dados, Backend, UI/UX, Frontend, Revisor+QA e Documentação), um orquestrador, uma branch e um dono por pasta.

## 5. Números principais
| Medida | Valor |
|---|---|
| AUC fora da amostra (ganho em 60 dias), score S3 entregue | 0,622 |
| Mesma régua, com o ajuste de trimestre suave (medido, não adotado) | 0,657 |
| Mesma régua, baseline com a IA sozinha (Fable 5.2, um prompt) | **0,672** |
| Mesma régua, com o ICP neutro para todos | 0,605 |
| AUC na calibração por snapshots dos fechados (S3) | 0,559 |
| Win rate por faixa na calibração (A / B / C) | 68% / 60% / 57% |
| Faixas dos abertos (A / B / C / D) | 389 / 525 / 898 / 277 (18,6% / 25,1% / 43,0% / 13,3%) |
| Abertos marcados como Reativar | 1.291 de 2.089 (62%) |
| Bateria da API / do modo demo | 284 PASS e 109 PASS, 0 FAIL |
| Iterações | 52 de construção e 20 de documentação (72) |
| Erros da IA registrados e corrigidos | cerca de 33 |

## 6. O que ficou pendente
**Do produto, que passou para a v2 como aprendizado:**
- Adotar o ajuste de trimestre suave (as faixas iriam para A 105 · B 237 · C 1.356 · D 391).
- Motivo de ICP com número e ICP no drawer.
- Experimento sem ICP, para tratar o vazamento da conta.
- Prints novos e o PR, que nunca foi aberto.

**Fora do escopo desde a v1:** recuperar um perdido como oportunidade nova ligada à antiga, o modo fila (abrir os A um a um) e um banco compartilhado sincronizado com o CRM.

## 7. Por que recomecei
1. **O score perdeu para a IA sozinha** (0,622 contra 0,672). Calibrei só nos fechados e só no fim medi na régua do baseline.
2. **O processo cresceu demais** para um desafio de 4 a 6 horas: 72 iterações, o banco trocado 4 vezes e decisões de produto tomadas no meio da construção.
3. **A coordenação entre agentes gerou problemas próprios:** duas sessões fizeram squash ao mesmo tempo e um agente sobrescreveu o próprio diário.

Em 27/11, o Raphael encerrou a v1 num estado estável. Em 28/11 (17:27 UTC), decidiu refazer o projeto do zero, enviar só uma versão e guardar a v1 como arquivo pessoal. No mesmo dia, a branch antiga saiu do fork, o projeto da Vercel foi apagado e as memórias da v1 saíram do projeto para não influenciar a nova versão.

**O que passou para a v2 (conhecimento, não código):** a limpeza dos dados, o vazamento da conta, o corte de 138 dias, o trimestre como primeiro experimento, a régua do baseline antes do score, as decisões fechadas antes do primeiro prompt, no máximo 3 agentes executores e o git só com o orquestrador.
