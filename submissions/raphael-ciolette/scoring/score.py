"""Lead scorer v0 — limpa os CSVs, cruza as tabelas e gera leads.json.
Uso: python3 score.py [pasta_dados] [saida.json]
Modelo: receita esperada = chance de ganhar em 90 dias pela idade do deal (curva histórica
reconstruída por snapshots mensais) x valor (preço de tabela). Score 0-100 em escala log; notas A-E. Atributos (vendedor, produto,
conta, setor) NÃO entram no score: no backtest tiveram AUC ~0,50 (ruído)."""
import sys, json
import pandas as pd, numpy as np

DATA = sys.argv[1] if len(sys.argv) > 1 else '../data/raw'
OUT = sys.argv[2] if len(sys.argv) > 2 else '../data/processed/leads.json'
TODAY = pd.Timestamp('2017-12-31')      # "hoje" implícito do dataset
HORIZON = 90                            # janela de previsão (dias)
MAX_CYCLE = 138                         # maior ciclo já ganho no histórico
BINS = [-1, 15, 30, 45, 60, 75, 90, 105, 120, 138, 10_000]

# 1. Carregar e limpar
p = pd.read_csv(f'{DATA}/sales_pipeline.csv', parse_dates=['engage_date', 'close_date'])
acc = pd.read_csv(f'{DATA}/accounts.csv')
team = pd.read_csv(f'{DATA}/sales_teams.csv')
prod = pd.read_csv(f'{DATA}/products.csv')
p['product'] = p['product'].replace({'GTXPro': 'GTX Pro'})
acc['sector'] = acc['sector'].replace({'technolgy': 'technology'})
df = (p.merge(team, on='sales_agent', how='left')
       .merge(prod, on='product', how='left')
       .merge(acc, on='account', how='left'))
assert df.manager.notna().all() and df.sales_price.notna().all()

# 2. Curva de chance por idade: snapshots mensais com horizonte totalmente observado
def snapshot(S):
    d = df[(df.engage_date < S) & ((df.close_date >= S) | df.close_date.isna())].copy()
    d['age'] = (S - d.engage_date).dt.days
    d['y'] = ((d.deal_stage == 'Won') & (d.close_date < S + pd.Timedelta(days=HORIZON))).astype(int)
    return d
snaps = pd.concat([snapshot(S) for S in pd.date_range('2017-03-01', TODAY - pd.Timedelta(days=HORIZON), freq='MS')])
snaps['bin'] = pd.cut(snaps.age, BINS)
curve = snaps.groupby('bin', observed=False).y.mean()
curve.iloc[-1] = 0.0
prospect_chance = float(snaps[snaps.age <= 60].y.mean())   # Prospecting não tem data: usa deals novos

# 3. Contexto (não entra no score): taxa histórica vendedor x produto
closed = df[df.deal_stage.isin(['Won', 'Lost'])]
ctx = closed.groupby(['sales_agent', 'product']).deal_stage.agg(lambda s: (s == 'Won').mean()).to_dict()
ctx_n = closed.groupby(['sales_agent', 'product']).size().to_dict()

# 4. Pontuar pipeline aberto
o = df[df.deal_stage.isin(['Engaging', 'Prospecting'])].copy()
o['age'] = (TODAY - o.engage_date).dt.days
o['chance'] = np.where(o.deal_stage == 'Prospecting', prospect_chance,
                       pd.cut(o.age, BINS).map(curve).astype(float))
o['expected_value'] = o.chance * o.sales_price
alive = o.chance > 0
# Score 0-100 = receita esperada (chance x valor) em escala log, com limites fixos
# (não depende do pipeline do dia: o mesmo deal tem sempre o mesmo score)
EV_MIN = float(curve[curve > 0].min()) * prod.sales_price.min()
EV_MAX = float(curve.max()) * prod.sales_price.max()
o['score'] = 0
o.loc[alive, 'score'] = (100 * (np.log(o.loc[alive, 'expected_value']) - np.log(EV_MIN))
                         / (np.log(EV_MAX) - np.log(EV_MIN))).clip(0, 100).round().astype(int)

# Classificação M1 — Matriz Momento x Valor (escolhida pelo Raphael em 2026-11-28)
def momento(r):
    if r.deal_stage == 'Prospecting': return 'Prospecting'
    if r.age <= 105: return 'No ciclo'
    if r.age <= MAX_CYCLE: return 'Janela fechando'
    return 'Vencido'
def faixa_valor(v): return 'Alto' if v >= 3000 else ('Medio' if v >= 500 else 'Baixo')
MATRIZ = {('No ciclo', 'Alto'): 'A', ('No ciclo', 'Medio'): 'B', ('No ciclo', 'Baixo'): 'C',
          ('Janela fechando', 'Alto'): 'B', ('Janela fechando', 'Medio'): 'C', ('Janela fechando', 'Baixo'): 'D',
          ('Vencido', 'Alto'): 'C', ('Vencido', 'Medio'): 'D', ('Vencido', 'Baixo'): 'D',
          ('Prospecting', 'Alto'): 'C', ('Prospecting', 'Medio'): 'D', ('Prospecting', 'Baixo'): 'E'}
ORDEM_MOMENTO = {'No ciclo': 0, 'Janela fechando': 1, 'Prospecting': 2, 'Vencido': 3}
o['momento'] = o.apply(momento, axis=1)
o['value_tier'] = o.sales_price.map(faixa_valor)
o['grade'] = [MATRIZ[k] for k in zip(o.momento, o.value_tier)]
# Ordem de atendimento: nota -> momento -> valor -> receita esperada
o = o.sort_values(['grade', 'momento', 'sales_price', 'expected_value'],
                  key=lambda c: c.map(ORDEM_MOMENTO) if c.name == 'momento' else c,
                  ascending=[True, True, False, False])
o['priority_rank'] = range(1, len(o) + 1)

GRADE_INFO = {
    'A': {'label': 'Quente: fechar agora', 'color': '#DC2626',
          'action': 'Prioridade máxima da semana: agendar próximo passo e buscar fechamento.'},
    'B': {'label': 'Aquecendo', 'color': '#EA580C',
          'action': 'Follow-up nesta semana: confirmar decisor, prazo e proposta.'},
    'C': {'label': 'Morno', 'color': '#CA8A04',
          'action': 'Manter cadência: avançar quando A e B estiverem em dia.'},
    'D': {'label': 'Frio', 'color': '#2563EB',
          'action': 'Baixo retorno esperado: tocar em lote ou requalificar.'},
    'E': {'label': 'Prospecção de baixo valor', 'color': '#6B7280',
          'action': 'Engajar em lote (e-mail/cadência automática) quando sobrar agenda.'},
}

def chance_tier(r):
    if r.chance == 0: return 'Fora do ciclo'
    if r.chance >= 0.35: return 'Alta'
    if r.chance >= 0.15: return 'Média'
    return 'Baixa'

def action(r):
    if r.momento == 'Vencido':
        return 'Sinalizado (+138 dias): follow-up de reativação ou revisar a oportunidade (atualizar ou encerrar).'
    if r.momento == 'Janela fechando' and r.grade in 'BC':
        return 'Janela fechando (106-138 dias): contato nesta semana para decidir avanço ou perda.'
    if r.deal_stage == 'Prospecting' and r.grade in 'CD':
        return 'Engajar: primeiro contato/follow-up para abrir a negociação (' + GRADE_INFO[r.grade]['label'].lower() + ').'
    return GRADE_INFO[r.grade]['action']

def reasons(r):
    out = []
    if r.deal_stage == 'Prospecting':
        out.append(f'Em prospecção, sem data de engajamento: chance estimada como deal novo ({r.chance:.0%}).')
    elif r.age > MAX_CYCLE:
        out.append(f'Aberto há {int(r.age)} dias. Nenhum deal foi ganho depois de {MAX_CYCLE} dias.')
    else:
        out.append(f'Aberto há {int(r.age)} dias: deals com essa idade fecharam ganhos em 90 dias {r.chance:.0%} das vezes.')
    out.append(f'Valor esperado US$ {r.sales_price:,.0f}'.replace(',', '.') + f' ({r["product"]}, preço de tabela).')
    k = (r.sales_agent, r['product'])
    if ctx_n.get(k, 0) >= 10:
        out.append(f'Contexto: {r.sales_agent.split()[0]} ganhou {ctx[k]:.0%} dos {ctx_n[k]} deals de {r["product"]} (não pesa no score).')
    if pd.isna(r.account):
        out.append('Sem conta associada no CRM: completar o cadastro.')
    return out

leads = []
for _, r in o.iterrows():
    leads.append({
        'id': r.opportunity_id, 'agent': r.sales_agent, 'manager': r.manager, 'region': r.regional_office,
        'product': r['product'], 'account': None if pd.isna(r.account) else r.account,
        'sector': None if pd.isna(r.sector) else r.sector, 'stage': r.deal_stage,
        'age_days': None if pd.isna(r.age) else int(r.age),
        'chance': round(float(r.chance), 3), 'chance_tier': chance_tier(r),
        'flag_overdue': bool(r.deal_stage == 'Engaging' and r.age > MAX_CYCLE),
        'value': int(r.sales_price), 'expected_value': round(float(r.expected_value)),
        'priority_rank': int(r.priority_rank), 'priority_score': int(r.score),
        'momento': r.momento, 'value_tier': r.value_tier, 'grade': r.grade, 'grade_label': GRADE_INFO[r.grade]['label'],
        'color': GRADE_INFO[r.grade]['color'], 'reasons': reasons(r), 'next_action': action(r)})

meta = {'today': str(TODAY.date()), 'horizon_days': HORIZON, 'max_cycle_days': MAX_CYCLE,
        'curve': {str(k): round(float(v), 3) for k, v in curve.items()}, 'prospect_chance': round(prospect_chance, 3),
        'grades': GRADE_INFO, 'counts': o.grade.value_counts().sort_index().to_dict()}
json.dump({'meta': meta, 'leads': leads}, open(OUT, 'w'), ensure_ascii=False, indent=1)
print(json.dumps(meta, indent=1, ensure_ascii=False))

# Config do app (porte da M1 em TypeScript lê daqui). Floats em precisão total para a paridade ser exata.
MOMENTO_KEY = {'No ciclo': 'no_ciclo', 'Janela fechando': 'janela', 'Vencido': 'vencido', 'Prospecting': 'prospecting'}
TIER_KEY = {'Alto': 'alto', 'Medio': 'medio', 'Baixo': 'baixo'}
config = {
    'today': str(TODAY.date()), 'horizonDays': HORIZON, 'maxCycle': MAX_CYCLE, 'janelaFrom': 106,
    'curve': [{'maxAge': int(k.right), 'chance': float(v)} for k, v in curve.items()],
    'prospectChance': prospect_chance, 'valueTiers': {'alto': 3000, 'medio': 500},
    'evMin': EV_MIN, 'evMax': EV_MAX,
    'matrix': {f'{MOMENTO_KEY[m]}|{TIER_KEY[v]}': g for (m, v), g in MATRIZ.items()},
    'momentoOrder': {MOMENTO_KEY[m]: i for m, i in ORDEM_MOMENTO.items()},
    # paleta escurecida para contraste AA (app-spec/04-tags-dos-cards.md)
    'palette': {'A': '#B91C1C', 'B': '#C2410C', 'C': '#A16207', 'D': '#1D4ED8', 'E': '#4B5563'},
    'gradeLabels': {g: i['label'] for g, i in GRADE_INFO.items()},
    'contextMinDeals': 10,
}
json.dump(config, open(OUT.replace('leads.json', 'scoring-config.json'), 'w'), ensure_ascii=False, indent=1)
print(o.groupby('grade').agg(n=('score', 'size'), chance=('chance', 'mean'), ev=('expected_value', 'sum')).round(2))
print(pd.crosstab(o.grade, [o.deal_stage, o['product']]).T)

# 5. Referência interna (não entra no score): perfil de contas a partir dos fechados
won = closed[closed.deal_stage == 'Won']
ref = acc.set_index('account')[['sector', 'revenue', 'employees', 'office_location', 'subsidiary_of']].copy()
ref['won_deals'] = won.groupby('account').size()
ref['won_revenue'] = won.groupby('account').close_value.sum()
ref['win_rate'] = closed.groupby('account').deal_stage.agg(lambda s: (s == 'Won').mean()).round(3)
ref['top_product'] = won.groupby('account')['product'].agg(lambda s: s.mode().iat[0])
ref['open_deals'] = o.groupby('account').size()
ref = ref.fillna({'open_deals': 0, 'subsidiary_of': ''}).reset_index().sort_values('won_revenue', ascending=False)
ref.to_json(OUT.replace('.json', '_accounts.json'), orient='records', force_ascii=False, indent=1)
