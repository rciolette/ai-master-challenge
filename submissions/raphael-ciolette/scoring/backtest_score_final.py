"""Backtest da fórmula final (60% valor em log + 40% momento) vs alternativas, em snapshots mensais."""
import pandas as pd, numpy as np
p=pd.read_csv('../data/raw/sales_pipeline.csv',parse_dates=['engage_date','close_date'])
pr=pd.read_csv('../data/raw/products.csv'); p['product']=p['product'].replace({'GTXPro':'GTX Pro'}); p=p.merge(pr,on='product')
H=90; BINS=[-1,15,30,45,60,75,90,105,120,138,10000]
LMIN,LMAX=np.log(55),np.log(26768)
def snap(S):
    d=p[(p.engage_date<S)&((p.close_date>=S)|p.close_date.isna())].copy()
    d['age']=(S-d.engage_date).dt.days; d['y']=((d.deal_stage=='Won')&(d.close_date<S+pd.Timedelta(days=H))).astype(int)
    d['bin']=pd.cut(d.age,BINS); d['S']=S; return d
snaps=pd.concat([snap(s) for s in pd.date_range('2017-03-01','2017-10-01',freq='MS')])
for T in pd.to_datetime(['2017-08-01','2017-09-01','2017-10-01']):
    tr=snaps[snaps.S+pd.Timedelta(days=H)<=T]; te=snaps[snaps.S==T].copy()
    cv=tr.groupby('bin',observed=False).y.mean(); cv.iloc[-1]=0
    te['ch']=te.bin.map(cv).astype(float); v=(np.log(te.sales_price)-LMIN)/(LMAX-LMIN); t=te.ch/cv.max()
    rev=(te.y*te.sales_price).sum(); row=[str(T.date())]
    for name,s in [('final 60/40',np.where(te.ch>0,0.6*v+0.4*t,0)),('chance x valor',te.ch*te.sales_price),('so valor',te.sales_price),('so chance',te.ch)]:
        top=te.assign(s=s).sort_values('s',ascending=False).head(int(len(te)*.2))
        row.append(f"{name}: win {top.y.mean():.0%} receita {(top.y*top.sales_price).sum()/rev:.0%}")
    print(' | '.join(row))
