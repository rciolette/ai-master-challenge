import pandas as pd, numpy as np
p=pd.read_csv('../data/raw/sales_pipeline.csv',parse_dates=['engage_date','close_date'])
pr=pd.read_csv('../data/raw/products.csv'); p['product']=p['product'].replace({'GTXPro':'GTX Pro'}); p=p.merge(pr,on='product')
def auc(y,s):
    y=np.asarray(y); r=pd.Series(np.asarray(s)).rank().values; n1=y.sum(); n0=len(y)-n1
    return (r[y==1].sum()-n1*(n1+1)/2)/(n1*n0)
H=90; BINS=[-1,15,30,45,60,75,90,105,120,138,10000]
def snap(S):
    S=pd.Timestamp(S); d=p[(p.engage_date<S)&((p.close_date>=S)|p.close_date.isna())].copy()
    d['age']=(S-d.engage_date).dt.days; d['y']=((d.deal_stage=='Won')&(d.close_date<S+pd.Timedelta(days=H))).astype(int)
    d['bin']=pd.cut(d.age,BINS); d['S']=S; return d
snaps=pd.concat([snap(s) for s in pd.date_range('2017-03-01','2017-10-01',freq='MS')])
print(snaps.pivot_table(index='bin',columns=snaps.S.dt.month,values='y',aggfunc='mean',observed=False).round(2))
# backtest: fit curve on snapshots whose horizon ends before test S
for T in ['2017-08-01','2017-09-01','2017-10-01']:
    T=pd.Timestamp(T); tr=snaps[snaps.S+pd.Timedelta(days=H)<=T]; te=snaps[snaps.S==T].copy()
    if not len(tr): continue
    curve=tr.groupby('bin',observed=False).y.mean()
    te['p']=te.bin.map(curve).astype(float).fillna(0)
    te['ev']=te.p*te.sales_price
    rev=te.y*te.sales_price
    top=te.sort_values('p',ascending=False).head(int(len(te)*.2))
    topv=te.sort_values('sales_price',ascending=False).head(int(len(te)*.2))
    tope=te.sort_values('ev',ascending=False).head(int(len(te)*.2))
    print(T.date(),'train snaps',tr.S.nunique(),'n',len(te),'base',round(te.y.mean(),3),'AUC',round(auc(te.y,te.p),3),
      'top20% winrate',round(top.y.mean(),3),'| value-only top20 winrate',round(topv.y.mean(),3),
      '| revenue captured top20 by EV',round((tope.y*tope.sales_price).sum()/rev.sum(),3),'by value',round((topv.y*topv.sales_price).sum()/rev.sum(),3),
      'brier',round(((te.p-te.y)**2).mean(),3),'vs const',round(((te.y.mean()-te.y)**2).mean(),3))
print('--- fixed bands')
B=[-1,60,105,138,10000]; snaps['band']=pd.cut(snaps.age,B)
for T in ['2017-08-01','2017-09-01','2017-10-01']:
    T=pd.Timestamp(T); tr=snaps[snaps.S+pd.Timedelta(days=H)<=T]; te=snaps[snaps.S==T].copy()
    cv=tr.groupby('band',observed=False).y.mean(); te['p']=te.band.map(cv).astype(float)
    te['ev']=te.p*te.sales_price; rev=(te.y*te.sales_price).sum()
    for col in ['ev','sales_price']:
        top=te.sort_values(col,ascending=False).head(int(len(te)*.2))
        print(T.date(),col,'top20 winrate',round(top.y.mean(),3),'rev captured',round((top.y*top.sales_price).sum()/rev,3))
    print('  AUC',round(auc(te.y,te.p+te.sales_price*1e-9),3), cv.round(2).to_dict())
print(snaps[snaps.S+pd.Timedelta(days=H)<=pd.Timestamp('2017-12-31')].groupby('band',observed=False).y.agg(['mean','size']))
print(p.close_date.dt.to_period('M').value_counts().sort_index().to_dict())
