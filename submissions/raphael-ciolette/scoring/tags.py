"""Regras das tags dos cards (M1) aplicadas ao leads.json + checagem de contraste WCAG.
Uso: python3 tags.py [leads.json] [../data]
Gera contagens por tag, testa cobertura (todo deal recebe exatamente 1 tag de cada tipo) e contraste das cores."""
import sys, json, pandas as pd
LEADS = sys.argv[1] if len(sys.argv) > 1 else '../data/processed/leads.json'
DATA = sys.argv[2] if len(sys.argv) > 2 else '../data/raw'
d = pd.DataFrame(json.load(open(LEADS))['leads'])

# 1. Nome do card (fallback quando falta conta)
def card_name(r):
    return r.account if isinstance(r.account, str) else f"Conta não informada · {r['product']}"
d['card_name'] = d.apply(card_name, axis=1)
d['card_sub'] = '#' + d.id

# 2. Tag de prazo (só Engaging tem data; Prospecting não tem engage_date)
def time_tag(r):
    if r.stage == 'Prospecting': return ('prospeccao', 'Prospecção · sem data')
    a = r.age_days
    if a <= 90:  return ('em_dia', f'Em dia · {a}d')
    if a <= 105: return ('atencao', f'Atenção · janela em {106 - a}d')
    if a <= 138: return ('janela', f'Janela · faltam {138 - a}d')
    return ('vencido', f'Vencido · +{a - 138}d')
d[['time_key', 'time_text']] = d.apply(lambda r: pd.Series(time_tag(r)), axis=1)

# 3. Tag de ação (verbo único, derivado de momento x valor)
def action_tag(r):
    m, v = r.momento, r.value_tier
    if m == 'No ciclo':        return {'Alto': 'fechar', 'Medio': 'follow_up', 'Baixo': 'cadencia'}[v]
    if m == 'Janela fechando': return 'decidir'
    if m == 'Vencido':         return 'reativar' if v == 'Alto' else 'revisar'
    return 'engajar_lote' if v == 'Baixo' else 'engajar'
d['action_key'] = d.apply(action_tag, axis=1)

# 4. Tags de higiene
d['hyg_sem_conta'] = d.account.isna()

# Testes de consistência
assert d.card_name.notna().all()
assert d.time_key.notna().all() and d.action_key.notna().all()
assert ((d.time_key == 'vencido') == d.flag_overdue).all(), 'vencido deve bater com flag_overdue'
assert (d[d.action_key == 'engajar_lote'].grade == 'E').all() and (d[d.grade == 'E'].action_key == 'engajar_lote').all()
print('OK: 2.089 deals, cada um com 1 nome, 1 nota, 1 tag de prazo e 1 tag de ação')

print('\nTag de prazo:'); print(d.time_key.value_counts().to_string())
print('\nTag de ação:'); print(d.action_key.value_counts().to_string())
print('\nAção x nota:'); print(pd.crosstab(d.action_key, d.grade).to_string())
print('\nSem conta:', int(d.hyg_sem_conta.sum()), f'({d.hyg_sem_conta.mean():.0%})')
print('Nomes repetidos no mesmo vendedor (fallback):',
      int(d[d.hyg_sem_conta].duplicated(['agent', 'card_name']).sum()), '-> por isso o #id aparece no card')
print('\nAbertos por escritório:'); print(pd.crosstab(d.region, d.stage, margins=True).to_string())
team = pd.read_csv(f'{DATA}/sales_teams.csv'); pipe = pd.read_csv(f'{DATA}/sales_pipeline.csv')
print('Vendedores sem nenhum deal no pipeline:', sorted(set(team.sales_agent) - set(pipe.sales_agent)))

# 5. Contraste (WCAG 2.1): texto branco sobre a cor sólida da nota; alvo >= 4.5 (texto pequeno)
def lum(h):
    c = [int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]
    c = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
def ratio(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True); return (la + 0.05) / (lb + 0.05)
print('\nContraste texto branco sobre a cor da nota:')
for name, pal in [('atual (score.py)', {'A': '#DC2626', 'B': '#EA580C', 'C': '#CA8A04', 'D': '#2563EB', 'E': '#6B7280'}),
                  ('proposta', {'A': '#B91C1C', 'B': '#C2410C', 'C': '#A16207', 'D': '#1D4ED8', 'E': '#4B5563'})]:
    print(' ', name, {g: round(ratio(c, '#FFFFFF'), 2) for g, c in pal.items()})
d[['id', 'card_name', 'grade', 'time_key', 'time_text', 'action_key', 'hyg_sem_conta']].to_csv('tags_preview.csv', index=False)
