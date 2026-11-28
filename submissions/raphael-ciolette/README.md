# Submissão — Raphael Ciolette — Challenge 003 (Lead Scorer)

> 🚧 Em construção. Este README segue o [template de submissão](../../templates/submission-template.md) e será completado ao longo das etapas.

## Sobre mim

- **Nome:** Raphael Ciolette
- **LinkedIn:** _a preencher_
- **Challenge escolhido:** 003 — Lead Scorer (Vendas / RevOps)

---

## Executive Summary

_A preencher._ Achado central até agora: vendedor, produto, conta e setor **não preveem** o fechamento (AUC ≈ 0,50 em validação cruzada e split temporal). O único sinal real é a **idade do deal** (nenhum deal foi ganho depois de 138 dias). O scorer prioriza por **momento × valor**. Detalhes em [docs/02-modelo-scoring.md](docs/02-modelo-scoring.md).

---

## Estrutura da pasta

```
submissions/raphael-ciolette/
├── README.md            ← este arquivo
├── CLAUDE.md            ← regras para os agentes de IA que trabalham nesta pasta
├── data/
│   ├── raw/             ← CSVs originais do dataset (não editar)
│   └── processed/       ← leads.json + leads_accounts.json (gerados pelo scoring)
├── scoring/             ← Python: score.py (gera os JSON) + backtests que validam o modelo
├── solution/            ← App Next.js (TypeScript) que o vendedor usa
├── docs/                ← análises por etapa + specs do app
└── process-log/         ← evidências de uso de IA (narrativas, prints, exports)
```

---

## Setup

Pré-requisitos: Python 3.10+ com `pandas` e `numpy`; Node.js 20+.

```bash
# 1. Gerar os dados de scoring (opcional: os JSON já estão versionados)
cd scoring
python3 score.py            # lê ../data/raw, grava ../data/processed/leads.json

# 2. Rodar o app
cd ../solution
npm install
npm run dev                 # copia os JSON para src/data e abre http://localhost:3000
```

Deploy na Vercel (preview):
1. vercel.com → Add New → Project → importar o fork `rciolette/ai-master-challenge`.
2. Root Directory: `submissions/raphael-ciolette/solution` (framework Next.js é detectado; `vercel.json` já define install/build).
3. Deixar ligado "Include files outside the root directory in the Build Step" (o build copia `../data/processed`).
4. Settings → Git → Production Branch = `submission/raphael-ciolette` (única branch da submissão). Deploy.

---

## Solução

### Abordagem
1. Leitura das regras e dos dados → [docs/01-analise-regras-e-dados.md](docs/01-analise-regras-e-dados.md)
2. Modelo de scoring e backtests → [docs/02-modelo-scoring.md](docs/02-modelo-scoring.md)
3. Simulação de 3 modelos de classificação e escolha da matriz M1 → [docs/03-simulacao-3-modelos.md](docs/03-simulacao-3-modelos.md)
4. App (kanban por etapa, notas A–E, acessos vendedor / manager / diretoria) → _em construção_

### Lógica de scoring
_Resumo final a preencher._ Ver docs/02 e docs/03.

### Resultados / Findings
_A preencher._

### Recomendações
_A preencher._

### Limitações
_A preencher._

---

## Process Log — Como usei IA

> Obrigatório. Narrativa detalhada em [process-log/](process-log/).

| Ferramenta | Para que usou |
|------------|--------------|
| Claude (projeto com threads paralelas + Claude Code) | Análise dos dados, backtests, modelo de scoring, construção do app e documentação |

### Workflow
_A preencher por etapa._

### Onde a IA errou e como corrigi
_A preencher._

### O que eu adicionei que a IA sozinha não faria
_A preencher._

---

## Evidências

- [ ] Screenshots das conversas com IA (`process-log/screenshots/`)
- [ ] Chat exports (`process-log/chat-exports/`)
- [x] Git history
- [x] Narrativa escrita por etapa (`process-log/`, `docs/`)

---

_Submissão enviada em: [data]_
