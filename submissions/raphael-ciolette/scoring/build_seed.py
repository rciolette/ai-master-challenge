"""Gera o seed do app (dados crus, sem score) a partir dos CSVs originais.
Uso (de dentro de scoring/): python3 build_seed.py [pasta_csv] [pasta_saida]
Saída em data/processed/: deals.json (8.800 deals, na ordem do CSV), team.json, products.json, accounts.json.
A ordem do deals.json importa: é o desempate do priority_rank, igual ao score.py."""
import sys, json
import pandas as pd

RAW = sys.argv[1] if len(sys.argv) > 1 else '../data/raw'
OUT = sys.argv[2] if len(sys.argv) > 2 else '../data/processed'

p = pd.read_csv(f'{RAW}/sales_pipeline.csv')
acc = pd.read_csv(f'{RAW}/accounts.csv')
team = pd.read_csv(f'{RAW}/sales_teams.csv')
prod = pd.read_csv(f'{RAW}/products.csv')
# mesmas correções do score.py
p['product'] = p['product'].replace({'GTXPro': 'GTX Pro'})
acc['sector'] = acc['sector'].replace({'technolgy': 'technology'})
assert set(p.sales_agent) <= set(team.sales_agent) and set(p['product']) <= set(prod['product'])

def nn(v): return None if pd.isna(v) else v
deals = [{'id': r.opportunity_id, 'agent': r.sales_agent, 'product': r['product'], 'account': nn(r.account),
          'stage': r.deal_stage, 'engageDate': nn(r.engage_date), 'closeDate': nn(r.close_date),
          'closeValue': None if pd.isna(r.close_value) else int(r.close_value)} for _, r in p.iterrows()]
team_out = [{'agent': r.sales_agent, 'manager': r.manager, 'office': r.regional_office} for _, r in team.iterrows()]
prod_out = [{'product': r['product'], 'series': r.series, 'listPrice': int(r.sales_price)} for _, r in prod.iterrows()]
acc_out = [{'account': r.account, 'sector': r.sector, 'yearEstablished': int(r.year_established),
            'revenue': float(r.revenue), 'employees': int(r.employees), 'officeLocation': r.office_location,
            'subsidiaryOf': nn(r.subsidiary_of)} for _, r in acc.iterrows()]

for name, data in [('deals', deals), ('team', team_out), ('products', prod_out), ('accounts', acc_out)]:
    json.dump(data, open(f'{OUT}/{name}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(f'seed: {len(deals)} deals, {len(team_out)} vendedores, {len(prod_out)} produtos, {len(acc_out)} contas -> {OUT}')
