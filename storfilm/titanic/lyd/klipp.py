"""Klipper opptaket i én bit per replikk ved den lengste stillheten rundt hver grense."""
import sys,json,wave,difflib
from pathlib import Path
import numpy as np
H=Path(__file__).resolve().parent; sys.path.insert(0,str(H.parents[2]/'scripts/film-lyd')); import lag_lyd as L
R=json.load(open(H.parent/'replikker.json')); O=json.load(open(H/'ord.json'))
a=np.frombuffer(wave.open(str(H/'stemme-raa.wav')).readframes(10**9),np.int16).astype(float)/32768
fas=[];ri=[]
for i,r in enumerate(R):
    for w in L.normaliser(r.get('uttale') or r['si']).split(): fas.append(w);ri.append(i)
hor=[];hi=[]
for i,(w,_,_) in enumerate(O):
    for t in L.normaliser(w).split(): hor.append(t);hi.append(i)
st=[None]*len(R);sl=[None]*len(R)
for b in difflib.SequenceMatcher(None,fas,hor,autojunk=False).get_matching_blocks():
    for k in range(b.size):
        i=ri[b.a+k];o=O[hi[b.b+k]]
        if st[i] is None: st[i]=o[1]
        sl[i]=o[2]
n=len(a)//240; rms=np.sqrt((a[:n*240].reshape(n,240)**2).mean(1)); 
kutt=[0]
for i in range(1,len(R)):
    f=int(max(0,sl[i-1]-.5)*100);t=int((st[i]+.6)*100)
    best=(0,(f+t)//2);s=None
    for p in range(f,t+1):
        q=p<t and rms[min(p,n-1)]<.006
        if q and s is None:s=p
        if not q and s is not None:
            if p-s>best[0]:best=(p-s,(p+s)//2)
            s=None
    kutt.append(best[1])
    if best[0]<25: print('kort pause foran',R[i]['id'],best)
kutt.append(n)
ut=[]
for i,r in enumerate(R):
    x=np.where(rms[kutt[i]:kutt[i+1]]>.006)[0]; f=max(0,kutt[i]+x[0]-6);t=min(n,kutt[i]+x[-1]+18)
    ut.append(dict(id=r['id'],fra=f/100,til=t/100,lengde=round((t-f)/100,2)))
json.dump(ut,open(H/'klipp.json','w'),indent=0)
print(' '.join(f"{u['id']}:{u['fra']:.1f}+{u['lengde']}" for u in ut))
for i in map(int,sys.argv[1:]):
    u=ut[i];s=a[int(u['fra']*24000):int(u['til']*24000)]
    print(i,u['id'],' '.join(o[0].strip() for o in L.hor_ord((np.pad(s,12000)*32767).astype(np.int16).tobytes(),False)))
