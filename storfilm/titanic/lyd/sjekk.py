import sys,json,difflib,numpy as np,soundfile as sf; from pathlib import Path
H=Path(__file__).resolve().parent; sys.path.insert(0,str(H.parents[2]/'scripts/film-lyd')); import lag_lyd as L
S=json.load(open(H.parent/'tidslinje.json'))['tale']; R=json.load(open(H.parent/'replikker.json')); x,_=sf.read(H/'miks.wav'); x=x.mean(1)[::2]
d,m=int(sys.argv[1]),int(sys.argv[2]); ids=list(S); K={k['id']:k for k in json.load(open(H/'klipp.json'))}
for r in R[d::m]:
    a=S[r['id']]; s=x[int((a-.3)*24000):int((a+K[r['id']]['lengde']+.4)*24000)]; h=L.normaliser(' '.join(o[0] for o in L.hor_ord((s/abs(s).max()*30000).astype(np.int16).tobytes(),False))); f=L.normaliser(r.get('uttale') or r['si']); q=difflib.SequenceMatcher(None,f.split(),h.split()).ratio(); print(f"{q:.2f} {r['id']}", '' if q>.9 else '| '+h)
