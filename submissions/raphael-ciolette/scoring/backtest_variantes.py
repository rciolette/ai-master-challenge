"""Testa variantes pedidas pelo Raphael: (a) valor médio ganho por produto / produto x vendedor
vs preço de tabela; (b) idade vs prazo médio dos ganhos em vez da curva fina."""
import pandas as pd, numpy as np
p=pd.read_csv('../data/raw/sales_pipeline.csv',parse_dates=['engage_date','close_date'])
pr=pd.read_csv('../data/raw/products.csv'); p['product']=p['product'].replace({'GTXPro':'GTX Pro'}); p=p.merge(pr,on='product')
H=90; BINS=[-1,15,30,45,60,75,90,105,120,138,10000]
def auc(y,s):
    y=np.asarray(y); r=pd.Series(np.asarray(s,dtype=float)).rank().values; n1=y.sum(); n0=len(y)-n1
    return (r[y==1].sum()-n1*(n1+1)/2)/(n1*n0)
def snap(S):
    d=p[(p.engage_date<S)&((p.close_date>=S)|p.close_date.isna())].copy()
    d['age']=(S-d.engage_date).dt.days; d['y']=((d.deal_stage=='Won')&(d.close_date<S+pd.Timedelta(days=H))).astype(int)
    d['rev']=np.where(d.y==1,d.close_value,0); d['bin']=pd.cut(d.age,BINS); d['S']=S; return d
snaps=pd.concat([snap(s) for s in pd.date_range('2017-03-01','2017-10-01',freq='MS')])
res=[]
for T in pd.to_datetime(['2017-08-01','2017-09-01','2017-10-01']):
    tr=snaps[snaps.S+pd.Timedelta(days=H)<=T]; te=snaps[snaps.S==T].copy()
    won=p[(p.deal_stage=='Won')&(p.close_date<T)]; cl=p[p.deal_stage.isin(['Won','Lost'])&(p.close_date<T)]
    cv=tr.groupby('bin',observed=False).y.mean(); cv.iloc[-1]=0; te['ch']=te.bin.map(cv).astype(float)
    # (b) prazo médio dos ganhos / perdidos
    wd=(won.close_date-won.engage_date).dt.days; ld=(cl[cl.deal_stage=='Lost'].close_date-cl[cl.deal_stage=='Lost'].engage_date).dt.days
    mw,mx=wd.mean(),wd.max()
    above=te.age>mw
    chb=np.where(te.age>mx,0,np.where(above,tr[tr.age>mw].y.mean(),tr[tr.age<=mw].y.mean()))
    # (a) valores
    vp=te['product'].map(won.groupby('product').close_value.mean())
    g=won.groupby(['sales_agent','product']).close_value.agg(['mean','size'])
    k=10; gm=won.groupby('product').close_value.mean()
    sm=((g['mean']*g['size']+k*g.index.get_level_values(1).map(gm).values)/(g['size']+k))
    vap=pd.Series(list(zip(te.sales_agent,te['product']))).map(sm).values
    vap=np.where(np.isnan(vap),vp,vap)
    tot=te.rev.sum()
    for name,s in [('atual: curva x preço tabela',te.ch*te.sales_price),('(a) curva x média ganha produto',te.ch*vp),
                   ('(a) curva x média ganha vendedor×produto',te.ch*vap),('(b) acima/abaixo prazo médio x preço',chb*te.sales_price)]:
        top=te.assign(s=s).sort_values('s',ascending=False).head(int(len(te)*.2))
        res.append(dict(T=str(T.date()),modelo=name,win=top.y.mean(),receita=top.rev.sum()/tot))
    print(T.date(),'prazo médio ganhos',round(mw),'perdidos',round(ld.mean()),'max ganho',mx,
          '| corr preço tabela vs média ganha', round(np.corrcoef(te.sales_price,vp)[0,1],4))
r=pd.DataFrame(res); print(r.pivot_table(index='modelo',columns='T',values=['win','receita']).round(3))
print(r.groupby('modelo')[['win','receita']].mean().round(3))
