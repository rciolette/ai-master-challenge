"""Simulação de 3 modelos de classificação A-E com camadas condicionais por etapa.
Regras do Raphael: Engaging primeiro; E só para Prospecting de menor valor; ordem por etapa."""
import pandas as pd, numpy as np
p=pd.read_csv('../data/raw/sales_pipeline.csv',parse_dates=['engage_date','close_date'])
pr=pd.read_csv('../data/raw/products.csv'); p['product']=p['product'].replace({'GTXPro':'GTX Pro'}); p=p.merge(pr,on='product')
H=90; BINS=[-1,15,30,45,60,75,90,105,120,138,10000]; TODAY=pd.Timestamp('2017-12-31')
def snap(S):
    d=p[(p.engage_date<S)&((p.close_date>=S)|p.close_date.isna())].copy()
    d['age']=(S-d.engage_date).dt.days; d['y']=((d.deal_stage=='Won')&(d.close_date<S+pd.Timedelta(days=H))).astype(int)
    d['rev']=np.where(d.y==1,d.close_value,0); d['S']=S; d['stage_now']='Engaging'; return d  # no snapshot todo deal estava em negociação
snaps=pd.concat([snap(s) for s in pd.date_range('2017-03-01','2017-10-01',freq='MS')]); snaps['bin']=pd.cut(snaps.age,BINS)

def value_tier(v): return np.select([v>=3000, v>=500],['Alto','Medio'],'Baixo')
def moment(d): return np.select([d.stage_now=='Prospecting', d.age<=105, d.age<=138],['Prospecting','No ciclo','Janela fechando'],'Vencido')

def m1(d, curve):  # Matriz Momento x Valor
    M={('No ciclo','Alto'):'A',('No ciclo','Medio'):'B',('No ciclo','Baixo'):'C',
       ('Janela fechando','Alto'):'B',('Janela fechando','Medio'):'C',('Janela fechando','Baixo'):'D',
       ('Vencido','Alto'):'C',('Vencido','Medio'):'D',('Vencido','Baixo'):'D',
       ('Prospecting','Alto'):'C',('Prospecting','Medio'):'D',('Prospecting','Baixo'):'E'}
    return [M[k] for k in zip(moment(d),value_tier(d.sales_price))]
def m2(d, curve):  # Etapa primeiro (estrito): Engaging ocupa A-C, Prospecting D-E
    M={('No ciclo','Alto'):'A',('No ciclo','Medio'):'B',('No ciclo','Baixo'):'B',
       ('Janela fechando','Alto'):'B',('Janela fechando','Medio'):'C',('Janela fechando','Baixo'):'C',
       ('Vencido','Alto'):'C',('Vencido','Medio'):'C',('Vencido','Baixo'):'C',
       ('Prospecting','Alto'):'D',('Prospecting','Medio'):'D',('Prospecting','Baixo'):'E'}
    return [M[k] for k in zip(moment(d),value_tier(d.sales_price))]
def ev3(d, curve):  # receita esperada com residual p/ vencido e desconto p/ Prospecting
    ch=pd.cut(d.age,BINS).map(curve).astype(float).fillna(0)
    ch=np.where(d.stage_now=='Prospecting', curve.iloc[:4].mean()*0.5, np.where(d.age>138,0.03,ch))
    return ch*d.sales_price
def m3(d, curve):  # Score contínuo com camadas: Engaging nunca abaixo de D; E só Prospecting
    ev=ev3(d,curve); s=100*(np.log(np.maximum(ev,1))-np.log(1.5))/(np.log(12300)-np.log(1.5))
    g=np.select([s>=75,s>=62,s>=48],['A','B','C'],'D')
    eng=(d.stage_now=='Engaging').values
    g=np.where(~eng & (g=='A'),'B',g)                  # Prospecting no máximo B
    g=np.where(~eng & (g=='D'),'E',g)                  # E só para Prospecting fraco
    return list(g), s
order={'A':0,'B':1,'C':2,'D':3,'E':4}
res=[]
for T in pd.to_datetime(['2017-08-01','2017-09-01','2017-10-01']):
    tr=snaps[snaps.S+pd.Timedelta(days=H)<=T]; te=snaps[snaps.S==T].copy()
    curve=tr.groupby('bin',observed=False).y.mean(); curve.iloc[-1]=0
    te['ev']=pd.cut(te.age,BINS).map(curve).astype(float)*te.sales_price
    tot=te.rev.sum()
    for name,f in [('M1 Matriz',m1),('M2 Etapa estrita',m2),('M3 Score em camadas',lambda d,c:m3(d,c)[0])]:
        te['g']=f(te,curve); te['k']=te.g.map(order)
        tie = ev3(te,curve) if name.startswith('M3') else te.ev
        top=te.assign(t=tie).sort_values(['k','t'],ascending=[True,False]).head(int(len(te)*.2))
        gw=te.groupby('g').y.mean()
        res.append(dict(T=str(T.date()),modelo=name,win_top20=top.y.mean(),receita_top20=top.rev.sum()/tot,
                        **{f'win_{g}':gw.get(g,np.nan) for g in 'ABCD'}))
r=pd.DataFrame(res)
print(r.groupby('modelo').mean(numeric_only=True).round(3).to_string())
# Distribuição no pipeline atual
cur=p[p.deal_stage.isin(['Engaging','Prospecting'])].copy(); cur['age']=(TODAY-cur.engage_date).dt.days; cur['stage_now']=cur.deal_stage
allsn=snaps[snaps.S+pd.Timedelta(days=H)<=TODAY]; curve=allsn.groupby('bin',observed=False).y.mean(); curve.iloc[-1]=0
cur['M1']=m1(cur,curve); cur['M2']=m2(cur,curve); cur['M3']=m3(cur,curve)[0]
for m in ['M1','M2','M3']:
    print('\n',m); print(pd.crosstab(cur[m],[cur.deal_stage]).assign(total=lambda x:x.sum(axis=1)).to_string())
cur['momento']=moment(cur)
print('\nVencidos (>138d) por modelo:'); print(pd.crosstab(cur[cur.momento=='Vencido'].M1, 'n'), pd.crosstab(cur[cur.momento=='Vencido'].M3,'n'))
cur.to_csv('simulacao_3_modelos.csv',index=False)
