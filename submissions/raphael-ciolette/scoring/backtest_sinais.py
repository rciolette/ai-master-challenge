"""Etapa 07 — sinais além das features óbvias, validados sem vazamento.
Para cada sinal, só usa informação conhecida ANTES da data de corte.
Dois testes:
  A) Snapshot mensal (mar–out/17): deals abertos em Engaging no dia S; alvo = ganho em 90 dias.
     Mede AUC do sinal sozinho e AUC DENTRO da janela viva (idade ≤ 105), onde a idade não separa.
  B) Deals fechados (Won × Lost): sinal medido na data de engage; alvo = ganhou.
Roda de dentro de scoring/:  python3 backtest_sinais.py
"""
import pandas as pd, numpy as np, json
RAW='../data/raw/'
p=pd.read_csv(RAW+'sales_pipeline.csv',parse_dates=['engage_date','close_date'])
pr=pd.read_csv(RAW+'products.csv'); t=pd.read_csv(RAW+'sales_teams.csv')
p['product']=p['product'].replace({'GTXPro':'GTX Pro'})
p=p.merge(pr,on='product').merge(t,on='sales_agent')
rng=np.random.default_rng(7)

def auc(y,s):
    y=np.asarray(y); s=np.asarray(s,dtype=float); m=~np.isnan(s); y=y[m]; s=s[m]
    n1=y.sum(); n0=len(y)-n1
    if n1==0 or n0==0: return np.nan
    r=pd.Series(s).rank().values; return (r[y==1].sum()-n1*(n1+1)/2)/(n1*n0)

def ci(y,s,B=300):
    y=np.asarray(y); s=np.asarray(s,dtype=float); n=len(y); v=[]
    for _ in range(B):
        i=rng.integers(0,n,n); v.append(auc(y[i],s[i]))
    return np.nanpercentile(v,[2.5,97.5])

closed=p[p.deal_stage.isin(['Won','Lost'])]

def feats(d,S):
    """d: deals abertos em S (com engage_date). Calcula sinais com dados < S."""
    hist=closed[closed.close_date<S]
    won=hist[hist.deal_stage=='Won']
    # conta
    aw=won.groupby('account').agg(acc_won=('opportunity_id','size'),acc_last=('close_date','max'))
    al=hist.groupby('account').deal_stage.apply(lambda x:(x=='Won').mean()).rename('acc_wr')
    d=d.join(aw,on='account').join(al,on='account')
    d['acc_won']=d.acc_won.fillna(0)
    d['acc_recency']=(S-d.acc_last).dt.days
    bought=set(zip(won.account,won['product'])); bseries=set(zip(won.account,won.series))
    d['acc_bought_prod']=[float((a,b) in bought) if isinstance(a,str) else np.nan for a,b in zip(d.account,d['product'])]
    d['acc_bought_series']=[float((a,b) in bseries) if isinstance(a,str) else np.nan for a,b in zip(d.account,d.series)]
    d['acc_open']=d.groupby('account').opportunity_id.transform('size')-1
    for c in ['acc_won','acc_wr','acc_recency','acc_bought_prod','acc_bought_series','acc_open']:
        d.loc[d.account.isna(),c]=np.nan
    # vendedor
    d['ag_load']=d.groupby('sales_agent').opportunity_id.transform('size')
    d['ag_zombies']=d.groupby('sales_agent').age.transform(lambda x:(x>138).sum())
    d['ag_zombie_share']=d.ag_zombies/d.ag_load
    rec=hist[hist.close_date>=S-pd.Timedelta(days=90)]
    tw=rec.groupby('sales_agent').deal_stage.apply(lambda x:(x=='Won').mean()).rename('ag_wr90')
    tv=rec[rec.deal_stage=='Won'].groupby('sales_agent').size().rename('ag_wins90')
    d=d.join(tw,on='sales_agent').join(tv,on='sales_agent'); d['ag_wins90']=d.ag_wins90.fillna(0)
    d['ag_capacity']=d.ag_wins90/d.ag_load   # vendas recentes por deal aberto
    cyc=won.assign(c=(won.close_date-won.engage_date).dt.days).groupby('sales_agent').c.median().rename('ag_cycle')
    d=d.join(cyc,on='sales_agent')
    # calendário
    d['eng_dom']=d.engage_date.dt.day
    d['eng_q_end']=d.engage_date.dt.month.isin([3,6,9,12]).astype(float)
    return d

SIGNALS={ # nome: (coluna, sinal esperado +1 = maior ajuda)
 'idade (referência)':('age',-1),
 'preço (referência)':('sales_price',1),
 'conta: nº de compras anteriores':('acc_won',1),
 'conta: win rate histórico':('acc_wr',1),
 'conta: dias desde a última compra':('acc_recency',-1),
 'conta: já comprou este produto':('acc_bought_prod',1),
 'conta: já comprou esta série':('acc_bought_series',1),
 'conta: outros deals abertos':('acc_open',-1),
 'vendedor: carteira aberta (nº deals)':('ag_load',-1),
 'vendedor: % carteira vencida >138d':('ag_zombie_share',-1),
 'vendedor: win rate últimos 90d':('ag_wr90',1),
 'vendedor: vendas últimos 90d':('ag_wins90',1),
 'vendedor: capacidade (vendas 90d / carteira)':('ag_capacity',1),
 'vendedor: ciclo mediano':('ag_cycle',-1),
 'engage no mês de fim de trimestre':('eng_q_end',1),
}

# ---------- A) snapshots
H=90; rows=[]
for S in pd.date_range('2017-03-01','2017-10-01',freq='MS'):
    d=p[(p.engage_date<S)&((p.close_date>=S)|p.close_date.isna())].copy()
    d['age']=(S-d.engage_date).dt.days
    d['y']=((d.deal_stage=='Won')&(d.close_date<S+pd.Timedelta(days=H))).astype(int)
    d=feats(d,S); d['S']=S; rows.append(d)
snaps=pd.concat(rows,ignore_index=True)
live=snaps[snaps.age<=105]
print(f'snapshots: {len(snaps)} linhas, {snaps.S.nunique()} cortes; janela viva {len(live)} (base {live.y.mean():.3f})')
resA=[]
for name,(col,sg) in SIGNALS.items():
    a_all=auc(snaps.y,sg*snaps[col]); a_live=auc(live.y,sg*live[col]); lo,hi=ci(live.y.values,sg*live[col].values)
    cov=live[col].notna().mean()
    resA.append(dict(sinal=name,auc_todos=round(a_all,3),auc_janela_viva=round(a_live,3),ic95=f'{lo:.2f}–{hi:.2f}',cobertura=f'{cov:.0%}'))
A=pd.DataFrame(resA); print(A.to_string(index=False))

# ---------- B) fechados, sinal na data de engage
# reaproveita feats() com S = engage_date de cada deal (mensal para custo: usa 1º dia do mês do engage)
rowsB=[]
cb=closed.copy(); cb['M']=cb.engage_date.dt.to_period('M').dt.to_timestamp()
for M,g in cb.groupby('M'):
    openM=p[(p.engage_date<M)&((p.close_date>=M)|p.close_date.isna())].copy(); openM['age']=(M-openM.engage_date).dt.days
    f=feats(pd.concat([openM,g.assign(age=0)]).drop_duplicates('opportunity_id',keep='last'),M)
    rowsB.append(f[f.opportunity_id.isin(g.opportunity_id)])
B=pd.concat(rowsB); B['y']=(B.deal_stage=='Won').astype(int)
B=B[B.M>=pd.Timestamp('2017-01-01')]  # precisa de histórico
print(f'\nfechados com histórico: {len(B)} (win rate {B.y.mean():.3f})')
resB=[]
for name,(col,sg) in SIGNALS.items():
    if col=='age': continue
    a=auc(B.y,sg*B[col]); lo,hi=ci(B.y.values,sg*B[col].values)
    resB.append(dict(sinal=name,auc_won_vs_lost=round(a,3),ic95=f'{lo:.2f}–{hi:.2f}'))
Bt=pd.DataFrame(resB); print(Bt.to_string(index=False))

# ---------- lift em faixas legíveis (janela viva)
def lift(col,bins,labels):
    x=pd.cut(live[col],bins,labels=labels)
    return live.groupby(x,observed=True).y.agg(['mean','size']).round(3)
print('\nLift janela viva — conta já comprou este produto'); print(live.groupby('acc_bought_prod').y.agg(['mean','size']).round(3))
print('Lift — carteira do vendedor'); print(lift('ag_load',[0,40,60,80,1000],['≤40','41–60','61–80','>80']))
print('Lift — recência da conta'); print(lift('acc_recency',[-1,15,30,60,1000],['≤15d','16–30d','31–60d','>60d']))
print('Lift — % carteira vencida'); print(lift('ag_zombie_share',[-0.01,.2,.4,.6,1],['≤20%','21–40%','41–60%','>60%']))

json.dump({'snapshot':resA,'fechados':resB},open('../data/processed/backtest_sinais.json','w'),ensure_ascii=False,indent=1)
