import pandas as pd, numpy as np
p=pd.read_csv('../data/raw/sales_pipeline.csv',parse_dates=['engage_date','close_date'])
a=pd.read_csv('../data/raw/accounts.csv'); t=pd.read_csv('../data/raw/sales_teams.csv'); pr=pd.read_csv('../data/raw/products.csv')
p['product']=p['product'].replace({'GTXPro':'GTX Pro'}); a['sector']=a['sector'].replace({'technolgy':'technology'})
a['size']=pd.qcut(a.employees,3,labels=['pequena','media','grande']).astype(str)
p=p.merge(t,on='sales_agent').merge(pr,on='product').merge(a,on='account',how='left')
p['agent_product']=p.sales_agent+'|'+p['product']
def auc(y,s):
    y=np.asarray(y); s=np.asarray(s); r=pd.Series(s).rank().values
    n1=y.sum(); n0=len(y)-n1; return (r[y==1].sum()-n1*(n1+1)/2)/(n1*n0)
FACTORS=['sales_agent','product','agent_product','account','sector','size','regional_office','manager','series']
def fit(tr,k=30):
    base=tr.won.mean(); L=lambda q:np.log(q/(1-q)); m={}
    for f in FACTORS:
        g=tr.groupby(f).won.agg(['sum','size'])
        m[f]=(L((g['sum']+k*base)/(g['size']+k))-L(base)).to_dict()
    return base,m
def score(df,base,m,feats):
    lo=np.log(base/(1-base))+sum(df[f].map(m[f]).fillna(0) for f in feats)
    return 1/(1+np.exp(-lo))
c=p[p.deal_stage.isin(['Won','Lost'])].copy(); c['won']=(c.deal_stage=='Won').astype(int)
END=pd.Timestamp('2017-12-31')
for S in ['2017-06-01','2017-08-01','2017-10-01']:
    S=pd.Timestamp(S); tr=c[c.close_date<S]
    te=p[(p.engage_date<S)&((p.close_date>=S)|p.close_date.isna())].copy()
    te['won']=(te.deal_stage=='Won').astype(int); te['age']=(S-te.engage_date).dt.days
    base,m=fit(tr)
    print(S.date(),'train',len(tr),'test',len(te),'test winrate',round(te.won.mean(),3))
    for name,feats in [('agent',['sales_agent']),('product',['product']),('agent_product',['agent_product']),('a+p+ap',['sales_agent','product','agent_product']),('acct',['account']),('sector',['sector']),('all',FACTORS)]:
        print('  ',name,round(auc(te.won,score(te,base,m,feats)),3))
    print('   value(price)',round(auc(te.won,te.sales_price),3),' age(neg)',round(auc(te.won,-te.age),3))
    print(te.groupby(pd.cut(te.age,[-1,30,60,90,120,138,1000])).won.agg(['mean','size']).T)
print('--- closed deals won vs lost')
rng=np.random.default_rng(0); c['fold']=rng.integers(0,5,len(c))
for k in [10,30,100]:
  res={}
  for name,feats in [('agent',['sales_agent']),('product',['product']),('agent_product',['agent_product']),('a+p+ap',['sales_agent','product','agent_product']),('acct',['account']),('all',FACTORS)]:
    s=pd.Series(index=c.index,dtype=float)
    for f in range(5):
        base,m=fit(c[c.fold!=f],k); s[c.fold==f]=score(c[c.fold==f],base,m,feats)
    res[name]=round(auc(c.won,s),3)
  print('cv k',k,res)
tr=c[c.close_date<'2017-09-01']; te=c[c.close_date>='2017-09-01']; base,m=fit(tr)
print('temporal', {n:round(auc(te.won,score(te,base,m,f)),3) for n,f in [('agent',['sales_agent']),('ap',['agent_product']),('acct',['account']),('all',FACTORS)]})
# chi-square-ish: is agent x product spread more than chance? simulate
g=c.groupby('agent_product').won.agg(['mean','size']); g=g[g['size']>=30]
print('real spread',g['mean'].min(),g['mean'].max(),len(g))
sp=[]
for i in range(200):
    yy=rng.permutation(c.won.values); gg=pd.Series(yy,index=c.index).groupby(c.agent_product).agg(['mean','size']); gg=gg[gg['size']>=30]; sp.append((gg['mean'].min(),gg['mean'].max()))
sp=np.array(sp); print('permuted spread mean',sp.mean(0), 'p95 max',np.percentile(sp[:,1],95),'p5 min',np.percentile(sp[:,0],5))
