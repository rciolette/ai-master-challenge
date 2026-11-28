"""Etapa 07 — perfil de contas e performance do time (descritivo, para painéis).
Saída: data/processed/insights.json   Roda de dentro de scoring/: python3 analise_perfil.py
Regras: hoje = 2017-12-31; vencido = Engaging > 138 dias; ticket = close_value médio dos ganhos;
ciclo = mediana de dias engage→close dos ganhos. Diferenças entre pessoas só são chamadas de
'reais' quando passam no teste de permutação (abaixo); o resto é rotulado como ruído.
"""
import pandas as pd, numpy as np, json
RAW='../data/raw/'; TODAY=pd.Timestamp('2017-12-31')
p=pd.read_csv(RAW+'sales_pipeline.csv',parse_dates=['engage_date','close_date'])
a=pd.read_csv(RAW+'accounts.csv'); t=pd.read_csv(RAW+'sales_teams.csv'); pr=pd.read_csv(RAW+'products.csv')
p['product']=p['product'].replace({'GTXPro':'GTX Pro'}); a['sector']=a['sector'].replace({'technolgy':'technology'})
p=p.merge(pr,on='product').merge(t,on='sales_agent',how='left')
leads=pd.DataFrame(json.load(open('../data/processed/leads.json'))['leads'])
p['won']=p.deal_stage=='Won'; p['lost']=p.deal_stage=='Lost'; p['closed']=p.won|p.lost
p['open']=p.deal_stage.isin(['Engaging','Prospecting'])
p['cycle']=(p.close_date-p.engage_date).dt.days
p['age']=(TODAY-p.engage_date).dt.days
p['vencido']=(p.deal_stage=='Engaging')&(p.age>138)
rng=np.random.default_rng(11)
BASE=p[p.closed].won.mean()

def perm_test(col, stat, B=500):
    """Spread (max-min) de win rate ou ciclo entre grupos vs o esperado ao acaso."""
    c=p[p.closed] if stat=='wr' else p[p.won]
    v=c.won.values if stat=='wr' else c.cycle.values
    f=(lambda g:g.mean()) if stat=='wr' else (lambda g:g.median())
    real=pd.Series(v,index=c.index).groupby(c[col]).agg(f); rs=real.max()-real.min()
    sims=[pd.Series(rng.permutation(v),index=c.index).groupby(c[col]).agg(f) for _ in range(B)]
    ss=np.array([s.max()-s.min() for s in sims])
    return dict(spread_real=round(float(rs),3),spread_acaso_p95=round(float(np.percentile(ss,95)),3),
                p_valor=round(float((ss>=rs).mean()),3),veredito='real' if (ss>=rs).mean()<0.05 else 'ruído')

def profile(g):
    c=g[g.closed]; w=g[g.won]; o=g[g.open]; eng=g[g.deal_stage=='Engaging']
    mix=w.groupby('series').close_value.sum(); mix=(mix/mix.sum()).round(3).to_dict() if len(w) else {}
    lo=leads[leads.id.isin(o.opportunity_id)]
    return pd.Series(dict(
        fechados=len(c), ganhos=len(w), win_rate=round(w.shape[0]/max(len(c),1),3),
        receita=float(w.close_value.sum()), ticket=round(float(w.close_value.mean()),0) if len(w) else 0,
        ciclo_mediano=float(w.cycle.median()) if len(w) else None,
        abertos=len(o), engaging=len(eng), prospecting=int((g.deal_stage=='Prospecting').sum()),
        vencidos=int(g.vencido.sum()), pct_vencidos=round(g.vencido.sum()/max(len(eng),1),3),
        sem_conta=int(o.account.isna().sum()) if 'account' in o else 0,
        notas={k:int(v) for k,v in lo.grade.value_counts().items()},
        receita_esperada=float(lo.expected_value.sum()),
        receita_viva=float(lo[~lo.flag_overdue].expected_value.sum()),
        mix_series=mix, produto_top=w['product'].mode().iat[0] if len(w) else None,
        vendas_q4=int((w.close_date>='2017-10-01').sum()),
    ))

def level(col):
    df=p.groupby(col).apply(profile,include_groups=False)
    return df.sort_values('receita',ascending=False)

ag=level('sales_agent'); mg=level('manager'); of=level('regional_office')
ag=ag.join(t.set_index('sales_agent'))
# vendedores sem pipeline nenhum (em sales_teams, sem deals)
sem_deals=sorted(set(t.sales_agent)-set(p.sales_agent))
tests={f'{lvl}_{s}':perm_test(lvl,s) for lvl in ['sales_agent','manager','regional_office'] for s in ['wr','cycle']}

# ---------- contas: RFM + whitespace
w=p[p.won]; series_all=sorted(pr.series.unique())
acc=p[p.account.notna()].groupby('account').apply(profile,include_groups=False)
last=w.groupby('account').close_date.max(); first=w.groupby('account').close_date.min()
acc['dias_desde_ultima_compra']=(TODAY-last).dt.days
acc['cliente_desde']=first.dt.strftime('%Y-%m-%d')
acc['series_compradas']=w.groupby('account').series.apply(lambda s:sorted(s.unique()))
acc['whitespace']=acc.series_compradas.apply(lambda s:[x for x in series_all if x not in s])
acc['vendedores']=p[p.account.notna()].groupby('account').sales_agent.nunique()
acc=acc.join(a.set_index('account'))
acc['porte']=pd.qcut(acc.employees,3,labels=['pequena','média','grande']).astype(str)
def status(r):
    if r.dias_desde_ultima_compra<=30: s='Ativa (compra ≤30d)'
    elif r.dias_desde_ultima_compra<=90: s='Esfriando (31–90d)'
    else: s='Sem compra >90d'
    return s
acc['status']=acc.apply(status,axis=1)
acc=acc.sort_values('receita',ascending=False)
acc['pct_receita_acum']=(acc.receita.cumsum()/acc.receita.sum()).round(3)

# grupos (subsidiary_of)
acc['grupo']=acc.subsidiary_of.fillna(acc.index.to_series())
grp=acc.groupby('grupo').agg(contas=('receita','size'),receita=('receita','sum')).sort_values('receita',ascending=False)

# setor / porte (descritivo + teste)
p2=p.merge(a[['account','sector','employees']],on='account',how='left')
setor=p2[p2.closed].groupby('sector').agg(fechados=('won','size'),win_rate=('won','mean'),ticket=('close_value',lambda x:x[x>0].mean())).round(3)
p['sector']=p.account.map(a.set_index('account').sector.replace({'technolgy':'technology'}))
tests['sector_wr']=perm_test('sector','wr')

# ---------- empresa
emp=dict(
    hoje=str(TODAY.date()), base_win_rate=round(BASE,3),
    contas=len(a), contas_com_ganho=int((acc.ganhos>0).sum()), contas_com_aberto=int((acc.abertos>0).sum()),
    contas_so_perdas=int(((acc.ganhos==0)&(acc.fechados>0)).sum()), contas_sem_negociacao=int(len(set(a.account)-set(p.account.dropna()))),
    abertos=int(p.open.sum()), abertos_sem_conta=int((p.open&p.account.isna()).sum()),
    pct_receita_top10_contas=round(float(acc.receita.head(10).sum()/acc.receita.sum()),3),
    status_contas=acc.status.value_counts().to_dict(),
    vendedores_cadastrados=len(t), vendedores_com_deals=int(p.sales_agent.nunique()), vendedores_sem_deals=sem_deals,
    sazonalidade=p[p.closed].groupby(p.close_date.dt.to_period('M').astype(str)).agg(fechados=('won','size'),win_rate=('won','mean')).round(3).to_dict('index'),
    whitespace_contas={s:int(acc.whitespace.apply(lambda x:s in x).sum()) for s in series_all},
)

# fluxo de entrada: novos engajamentos por escritório e mês
emp['engajamentos_por_mes']=p.dropna(subset=['engage_date']).groupby([p.engage_date.dt.to_period('M').astype(str),'regional_office']).size().unstack(fill_value=0).to_dict('index')
emp['prospecting_por_escritorio']=p[p.deal_stage=='Prospecting'].regional_office.value_counts().to_dict()
emp['ultimo_engajamento_por_manager']=p.groupby('manager').engage_date.max().dt.strftime('%Y-%m-%d').to_dict()
# intervalo de confiança (Wilson 95%) do win rate de cada vendedor
def wilson(k,n,z=1.96):
    if n==0: return (None,None)
    ph=k/n; d=1+z*z/n; c=(ph+z*z/(2*n))/d; h=z*np.sqrt(ph*(1-ph)/n+z*z/(4*n*n))/d
    return (round(c-h,3),round(c+h,3))
ag['wr_ic95']=[wilson(g,f) for g,f in zip(ag.ganhos,ag.fechados)]
ag['wr_fora_do_esperado']=[not(lo<=BASE<=hi) for lo,hi in ag.wr_ic95]
out_extra=True

def J(df): return json.loads(df.to_json(orient='index',force_ascii=False))
out=dict(empresa=emp,testes=tests,escritorios=J(of),managers=J(mg),vendedores=J(ag),contas=J(acc),grupos=J(grp),setores=J(setor))
json.dump(out,open('../data/processed/insights.json','w'),ensure_ascii=False,indent=1)

pd.set_option('display.width',250); pd.set_option('display.max_columns',40)
cols=['fechados','win_rate','receita','ticket','ciclo_mediano','abertos','vencidos','pct_vencidos','sem_conta','receita_viva']
print('EMPRESA',json.dumps({k:v for k,v in emp.items() if k!='sazonalidade'},ensure_ascii=False))
print('TESTES',json.dumps(tests,ensure_ascii=False,indent=0))
print(of[cols]); print(mg[cols])
print(ag[cols+['manager','produto_top']].to_string())
print(acc[['receita','ganhos','win_rate','dias_desde_ultima_compra','status','abertos','vencidos','whitespace','porte','sector','pct_receita_acum']].head(15).to_string())
print(acc.groupby('status').agg(n=('receita','size'),abertos=('abertos','sum'),vencidos=('vencidos','sum')))
print(grp.head(8)); print(setor)
print(json.dumps(emp['sazonalidade']))
print(json.dumps(emp['engajamentos_por_mes']))
print(emp['prospecting_por_escritorio'],emp['ultimo_engajamento_por_manager'])
print(ag[ag.wr_fora_do_esperado][['win_rate','fechados','wr_ic95']])
