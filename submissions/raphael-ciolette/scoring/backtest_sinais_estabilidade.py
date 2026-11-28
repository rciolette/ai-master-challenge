# Etapa 07 — estabilidade no tempo dos sinais de vendedor (AUC por corte) e teste treino mar–jun / teste ago–out.
# Roda de dentro de scoring/: python3 backtest_sinais_estabilidade.py
exec(open('backtest_sinais.py').read().split('# ---------- B)')[0].replace('print(A.to_string(index=False))',''))
for col,sg in [('ag_load',-1),('ag_zombie_share',-1),('eng_q_end',1),('acc_recency',-1),('ag_capacity',1)]:
    per=[auc(g.y,sg*g[col]) for S,g in live.groupby('S')]
    print(col,'AUC por corte',np.round(per,3),'média',round(np.nanmean(per),3))
print(live.groupby('S').y.mean().round(3).to_dict())
print(live.groupby([live.S.dt.month,'eng_q_end']).y.mean().unstack().round(2))
# combined model: age curve + load. out-of-time: fit buckets on S<=Jun, test S>=Aug
live2=snaps.copy(); live2['lb']=pd.cut(live2.ag_load,[0,40,60,80,1000]); live2['ab']=pd.cut(live2.age,[-1,105,120,138,10000])
tr=live2[live2.S<=pd.Timestamp('2017-06-01')]; te=live2[live2.S>=pd.Timestamp('2017-08-01')].copy()
c1=tr.groupby('ab',observed=False).y.mean(); c2=tr.groupby(['ab','lb'],observed=False).y.mean()
te['p1']=te.ab.map(c1).astype(float); te['p2']=[c2.get((a,l),np.nan) for a,l in zip(te.ab,te.lb)]
for k in ['p1','p2']:
    te['ev']=te[k]*te.sales_price; rev=(te.y*te.sales_price).sum(); top=te.sort_values('ev',ascending=False).head(int(len(te)*.2))
    print(k,'AUC',round(auc(te.y,te[k]),3),'top20 rev',round((top.y*top.sales_price).sum()/rev,3))
print(c2.unstack().round(2))
