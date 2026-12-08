"""Builds www/data/*.json from the EduLab OL app (maths + science). Serve that repo at :8765 first."""
from playwright.sync_api import sync_playwright
import json,os,re
A10={1:'mea',2:'num',3:'num',4:'alg',5:'geo',6:'mea',7:'alg',8:'geo',9:'geo',10:'num',11:'sta',12:'alg',13:'alg',14:'num',15:'alg',16:'geo',17:'geo',18:'sta',19:'num',20:'num',21:'alg',22:'num',23:'alg',24:'num',25:'alg',26:'sta',27:'geo',28:'geo',29:'mea',30:'sta',31:'geo',32:'mea'}
A11={1:'num',2:'num',3:'num',4:'mea',5:'mea',6:'alg',7:'alg',8:'geo',9:'num',10:'num',11:'geo',12:'alg',13:'alg',14:'geo',15:'sta',16:'num',17:'geo',18:'mea',19:'alg',20:'alg',21:'geo',22:'geo',23:'geo',24:'sta',25:'sta'}
JS='''([A10,A11])=>{const T=OL.sci.T,out=[],figs={};
const svg=s=>{try{const d=VIZ[s.viz],p=Object.assign({},s.p);(d.params||[]).forEach(q=>{if(p[q.key]===undefined)p[q.key]=q.value});(s.sliders||[]).forEach(q=>{if(p[q.key]===undefined)p[q.key]=q.value});const t=s.t!==undefined?s.t:d.caps(p).length-1;return d.draw(t,p).replace(/(\\d+\\.\\d)\\d+/g,'$1')}catch(e){return ''}};
[[10,UNITS,QB,A10],[11,UNITS11,QB11,A11]].forEach(([g,U,B,A])=>U.forEach(u=>{const o={id:`m${g}-${u.n}`,sj:'m',ar:A[u.n],g,n:u.n,t:u.t,s:[]};
 u.subs.forEach((s,i)=>{const id=`m${g}-${u.n}-${i+1}`,f=B[`u${u.n}-${i+1}`];let q=[];_seed=1000+g*1000+u.n*37+i;
  if(f){q=f().slice(0,8).map((x,k)=>{if(x.fig){const v=svg(x.fig);if(v)figs[id+'.'+k]=v}return{q:x.q,o:x.o,a:x.a,w:x.why||[]}})}
  o.s.push({id,t:s.t,k:s.k||'',q,c:[]})});out.push(o)}));
OL.sci.units.forEach(u=>out.push({id:u.id,sj:'s',ar:u.area,g:u.g,n:u.n,t:T(u.t),s:u.s.map(s=>({id:s.id,t:T(s.t),k:T(s.k),q:s.q.map(x=>({q:T(x.q),o:x.o.map(T),a:x.a,w:x.e?[T(x.e)]:[]})),c:(s.c||[]).map(c=>[T(c[0]),T(c[1])])}))}));
return[out,figs]}'''
D={};F={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for l in ['en','si','ta']:
        c=b.new_context(); c.add_init_script(f"localStorage.setItem('ol-lang','{l}')"); pg=c.new_page(); pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2500)
        D[l],F[l]=pg.evaluate(JS,[{str(k):v for k,v in A10.items()},{str(k):v for k,v in A11.items()}]); c.close()
    b.close()
dump=lambda o,f:json.dump(o,open(f'www/data/{f}.json','w'),ensure_ascii=False,separators=(',',':'))
def lines(a,f):open(f'www/data/{f}.json','w').write('[\n'+',\n'.join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in a)+'\n]\n')
same={k:v for k,v in F['en'].items() if F['si'].get(k)==v==F['ta'].get(k)}
print('figs',len(F['en']),'same',len(same))
seen={}
for g in (10,11): dump({k:v for k,v in same.items() if k.startswith(f'm{g}-')},f'fig{g}')
for l in D:                     # figures whose words or numbers differ by language travel with the question
  for u in D[l]:
    for s in u['s']:
      for i,q in enumerate(s['q']):
        k=f"{s['id']}.{i}"
        if k in F[l] and k not in same: q['f']=F[l][k]
for l in D: lines(D[l],l)
bad=[]
for l in D:
  for u in D[l]:
    for s in u['s']:
      if len(s['q'])<4: bad.append((l,s['id'],len(s['q'])))
      for k,q in enumerate(s['q']):
        if not(0<=q['a']<len(q['o'])) or len(set(q['o']))<len(q['o']) or len(q['o'])<2 or re.search('undefined|NaN|\\[object',json.dumps(q)): bad.append((l,s['id'],k,q['o'],q['a']))
        if not q['w'] : seen[l]=seen.get(l,0)+1
print('bad',len(bad),bad[:8],'no-why',seen, 'secs',sum(len(u['s']) for u in D['en']),'q',sum(len(s['q']) for u in D['en'] for s in u['s']))
mis=[(u['id'],s['id']) for l in('si','ta') for u,v in zip(D['en'],D[l]) for s,t in zip(u['s'],v['s']) for q,r in zip(s['q'],t['q']) if re.findall(r'\d+',q['q'])!=re.findall(r'\d+',r['q']) and u['sj']=='m']
print('number mismatch',len(mis),mis[:5])
