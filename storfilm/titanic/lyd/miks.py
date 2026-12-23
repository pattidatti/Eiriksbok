"""Musikk, lydeffekter og stemme -> lyd/miks.wav. Alt er laget her: orkester fra soundfont (MuseScore General, MIT), effekter syntetisert."""
import json, sys, wave
from pathlib import Path
import numpy as np, tinysoundfont as tsf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
H=Path(__file__).resolve().parent; SR=48000
TL=json.load(open(H.parent/'tidslinje.json')); S=TL['tale']; SLUTT=TL['slutt']; N=int(SLUTT*SR)
rng=np.random.default_rng(4)
def filt(x,lo=None,hi=None,o=2):
    if lo: x=sosfilt(butter(o,lo,'hp',fs=SR,output='sos'),x,axis=0)
    if hi: x=sosfilt(butter(o,hi,'lp',fs=SR,output='sos'),x,axis=0)
    return x
def kurve(*p): t=np.arange(N)/SR; return np.interp(t,[a for a,_ in p],[b for _,b in p])[:,None]
def romklang(x,sek=4.5,hi=5200,lo=140,pre=.03,seed=1):
    r=np.random.default_rng(seed); n=int(sek*SR); t=np.arange(n)/SR
    ir=r.standard_normal((n,2))*np.exp(-t*6.9/sek)[:,None]*np.minimum(1,t/.02)[:,None]; ir=filt(ir,lo,hi,1); ir=np.vstack([np.zeros((int(pre*SR),2)),ir]); ir/=np.sqrt((ir**2).sum(0))
    return np.stack([fftconvolve(x[:,c],ir[:,c])[:len(x)] for c in (0,1)],1)

# ---------- partituret: (tid, varighet, instrument, tone, styrke) ----------
PI,CEL,BAS,SLO,FI,KOR,HARPE,HORN='piano','cel','bas','slo','fiolin','kor','harpe','horn'
NOTER=[]
def n(t,d,i,*toner,v=60):
    for x in toner: NOTER.append((t,d,i,x,v))
D2,A2,D3,E3,F3,Fs3,G3,A3,Bb3,B3,C4,D4,E4,F4,Fs4,G4,A4,Bb4,B4,Cs5,D5,E5,Fs5,G5,A5=38,45,50,52,53,54,55,57,58,59,60,62,64,65,66,67,69,70,71,73,74,76,78,79,81
# Temaet: fire stigende toner, spørsmålet «ett menneske»
def tema(t,p=1.0,opp=0,v=50,i=PI,siste=G4):
    for k,(x,d) in enumerate([(A3,1),(D4,1),(E4,1),(F4,2),(E4,1),(siste,3)]): n(t+[0,1,2,3,5,6][k]*p,d*p*1.6,i,x+opp,v=v+[0,3,6,8,2,-4][k])
tema(3.0,1.15,0,40)
n(9,9,BAS,D2,v=34); n(10,8,SLO,D3,A3,v=30); tema(12,1.05,0,44)
def flate(t,d,ak,v=44,bas=None,i=SLO): n(t,d,i,*ak,v=v); bas and n(t,d,BAS,bas,v=v+6)
for k,(ak,b) in enumerate([((D3,A3,F4),D2),((Bb3-12,F3,D4),34),((F3,C4,A4),41),((C4-12,G3,E4),36)]): flate(18+k*3.2,3.7,ak,36+k*6,b)
flate(30.8,5,(D3,A3,D4,F4),58,D2); n(31,5,KOR,A4,D5,v=44)
flate(35.4,3.2,(Bb3-12,F3,Bb3,D4),60,34)
# tittelen
flate(38.4,6.4,(D3,A3,D4,Fs4),70,D2); n(38.4,5.6,HORN,D3,A3,v=58); n(38.6,5.6,KOR,D4,A4,D5,v=58); n(38.6,5,PI,26,38,v=64); tema(38.8,.8,12,58,FI,A4)
for k,(ak,b) in enumerate([((G3,B3,D4),43),((A3,Cs5-12,E4),45),((Fs3,B3,D4),47),((G3,Bb3,D4),43)]): flate(44.8+k*2.35,2.8,ak,46,b); n(44.8+k*2.35,2.4,HARPE,ak[0]+12,v=38); n(45.95+k*2.35,2,HARPE,ak[2]+12,v=32)
# utkikken: det høye og det lave, tomt mellom
n(54.2,10,BAS,26+12,v=40); n(55,9.4,FI,A5,v=24); n(58,6.3,FI,A5+1,v=26); n(59.5,4.8,CEL,D2+1,v=50); n(61.4,3,CEL,D2,D2+1,v=74)
n(64.3,4.6,'trem',D3,D3+1,A3,v=78); n(64.3,5,BAS,26+12,27+12,v=86); n(66.6,4,HORN,D3,D3+6,v=66); n(69,4.2,'trem',D3+1,A3+1,v=62)
tema(75.2,1.0,0,34)
# vannet: ostinat som mister fotfestet
for k in range(26):
    t=86.5+k*.86; q=[D3,A3,D4,A3][k%4] if k<14 else [D3-(k-14)//4,A3-(k-14)//4,D4-(k-14)//4,A3-(k-14)//4][k%4]; n(t,1.4,PI,q,v=34+k*.8)
flate(86.4,9,(D3,F3,A3),34,D2); flate(95.6,6.2,(D3-1,F3,Bb3),44,37); flate(101.8,6.8,(D3-2,E3,A3),52,36); n(101.8,6.4,'trem',A4,v=34)
# plassene
flate(109.2,5,(Bb3-12,D3,F3),44,34); flate(114.2,4.6,(C4-12,E3,G3),50,36); flate(118.8,6.2,(D3,F3,A3,D4),60,D2); n(118.8,6,KOR,F4,A4,v=48); n(119,5,PI,26,38,v=48)
tema(126,1.15,0,36); flate(133,4.4,(G3,Bb3,D4),36,43); flate(137.4,4.4,(F3,A3,D4),38,41); flate(141.8,4.2,(E3,A3,Cs5-12),42,45)
# forliset: bygger seg opp til 161.6, så ingenting
for k,(t,d,ak,b,v) in enumerate([(146,3.7,(D3,A3,D4,F4),D2,52),(149.7,3.6,(D3,Bb3,D4,G4),43,60),(153.3,3.2,(E3,A3,Cs5-12,A4),45,68),(156.5,2.8,(F3,Bb3,D4,Bb4),34,76),(159.3,2.6,(E3,A3,Cs5-12,E4,A4),45,86)]): flate(t,d+.25,ak,v,b); n(t,d,CEL,b+12,v=v)
for t,d,x,v in [(150,2,A4,54),(152,1.6,Bb4,58),(153.6,2.8,A4,62),(156.6,1.5,D5,70),(158.1,1.2,F4+12,74),(159.3,2.5,E5,80)]: n(t,d+.2,FI,x,v=v)
n(153.3,8.4,HORN,A3-12,A3,v=62); n(156.5,5.2,KOR,D5,F4+12,v=60); n(150,12,'trem',D3,v=44)
# lysene slukner: bare piano, én og én tone, lengre og lengre mellom
for t,x,v in [(173.2,F4+12,58),(175.2,E5,54),(177.4,D5,52),(180.0,A4,48),(183.6,F4,46),(188.2,D4,46)]: n(t,6,PI,x,v=v)
n(174,16,BAS,D2,v=26); n(180.4,10,SLO,D3,A3,v=26)
tema(193.6,1.0,0,38)
for t,d,ak,b in [(197,5.4,(Bb3-12,F3,D4),34),(202.4,5.2,(G3,Bb3,D4),43),(207.8,5,(F3,A3,C4),41),(212.8,5,(E3,G3,C4),36),(217.8,5.4,(D3,F3,A3),D2)]: flate(t,d+.4,ak,46,b)
for t,x in [(210.6,A4),(212.6,C4+12),(214.6,Bb4),(217.4,A4),(219.4,F4)]: n(t,2.3,CEL,x-12,v=52)
# daggry: samme tema, nå i dur
for k,(t,ak,b) in enumerate([(224.4,(D3,A3,D4,Fs4),D2),(228.4,(B3-12,Fs3,D4),47-12),(232.4,(G3-12,D3,B3,G4),43),(236.4,(A3-12,E3,Cs5-12,E4),45),(240.2,(D3,A3,Fs4),D2),(244,(G3,B3,D4),43),(247.6,(A3,Cs5-12,E4),45),(251,(D3,A3,D4,Fs4),D2)]): flate(t,4.4,ak,46+k*3,b); n(t,3.6,HARPE,b+12,v=44); n(t+.9,3,HARPE,ak[-1]+12,v=36); n(t+1.8,3,HARPE,ak[1]+12,v=34)
def durtema(t,p,opp,v,i): 
    for x,a,d in [(A3,0,1),(D4,1,1),(E4,2,1),(Fs4,3,2),(E4,5,1),(A4,6,3)]: n(t+a*p,d*p*1.35,i,x+opp,v=v)
durtema(233.6,.95,12,48,FI); durtema(243.8,1.0,12,56,FI); n(251,6,KOR,Fs4,A4,D5,v=48)
for t,x,v in [(259,A3,38),(260.1,D4,40),(261.2,E4,42),(262.4,Fs4,44),(266,D3,32),(266,A3,30),(266,D4,34)]: n(t,6,PI,x,v=v)

PROG={PI:(0,0),CEL:(0,42),BAS:(50,49),SLO:(0,49),FI:(20,49),KOR:(0,52),HARPE:(0,46),HORN:(0,60),'trem':(0,44)}; NIV={PI:1.0,CEL:.55,BAS:.6,SLO:.62,FI:.5,KOR:.42,HARPE:.7,HORN:.4,'trem':.42}; PAN={PI:-.1,CEL:.3,BAS:.35,SLO:-.05,FI:-.3,KOR:0,HARPE:-.35,HORN:.2,'trem':.1}
def spill(ins):
    s=tsf.Synth(samplerate=SR,gain=0); f=s.sfload(str(H/'kilder/mg.sf2')); s.program_select(0,f,*PROG[ins]); ev=[]
    for t,d,i,x,v in NOTER:
        if i==ins: h=0 if i==PI else rng.uniform(-.02,.02); ev+=[(t+h,1,x,int(min(127,v*1.15))),(t+d,0,x,0)]
    if not ev: return np.zeros((N,2))
    ut=np.zeros((N,2)); p=0
    for t,paa,x,v in sorted(ev):
        q=min(N,max(p,int(t*SR)))
        if q>p: ut[p:q]=np.frombuffer(bytes(s.generate(q-p)),np.float32).reshape(-1,2)
        p=q; s.noteon(0,x,v) if paa else s.noteoff(0,x)
    if p<N: ut[p:]=np.frombuffer(bytes(s.generate(N-p)),np.float32).reshape(-1,2)
    a=(PAN[ins]+1)/2; return ut*NIV[ins]*np.array([np.sqrt(1-a),np.sqrt(a)])*1.4
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(5) as ex: sp=dict(zip(PROG,ex.map(spill,PROG)))
str_=sum(sp[k] for k in (CEL,BAS,SLO,FI,KOR,HORN,'trem')); str_=filt(str_,28,6500,1); pi=filt(sp[PI]+sp[HARPE],50,5200,1)
musikk=str_*.62+pi*.8+romklang(str_,4.2)*.55+romklang(pi,5.2,4200)*.75
musikk*=kurve((0,1),(161.9,1),(162.3,.0),(172.8,.0),(173,1),(SLUTT-5,1),(SLUTT-.3,0))

# ---------- lydeffekter ----------
fx=np.zeros((N,2))
def stoy(k=2): return rng.standard_normal((N,k))
def legg(t,x,g=1.,p=0.):
    a=int(t*SR); x=x if x.ndim==2 else np.stack([x*np.sqrt((1-p)/2),x*np.sqrt((1+p)/2)],1); m=min(len(x),N-a); fx[a:a+m]+=x[:m]*g
hav=filt(stoy(),70,520,1); lfo=1+.45*np.sin(np.arange(N)/SR*2*np.pi*.11)+.25*np.sin(np.arange(N)/SR*2*np.pi*.173+1)
hav=hav/hav.std()*lfo[:,None]; fx+=hav*.012*kurve((0,0),(27,0),(34,1),(44,1),(45,1.9),(53,1.9),(55,1),(81.5,.8),(84,.12),(108,.12),(110,.6),(145,.9),(160,1.3),(169,1.3),(180,.55),(224,.5),(226,1.2),(255,1.2),(258,0))
vind=filt(stoy(),250,900,1); fx+=vind/vind.std()*.006*kurve((0,0),(53,0),(55,1.6),(63,1.9),(64.3,.4),(74,.3),(80,0),(145,0),(163,1.2),(172,1.6),(192,.5),(200,0))
t_=np.arange(N)/SR; mot=sum(np.sin(2*np.pi*f*t_+p)*a for f,p,a in[(37.5,0,1),(56.2,1,.6),(75,2,.4),(112.4,.4,.2)])*(1+.25*np.sin(2*np.pi*1.25*t_)); fx+=np.stack([mot,np.roll(mot,300)],1)*.020*kurve((0,0),(30,0),(36,.6),(44,.8),(45,1.4),(53.5,1.4),(54.5,.6),(64,.6),(65,1.3),(72,1.2),(75.5,0))
# utkikksklokka: tre slag
for k in range(3):
    t=np.arange(int(3.2*SR))/SR; b=sum(np.sin(2*np.pi*f*t)*a*np.exp(-t*d) for f,a,d in[(1046,1,1.8),(2093*1.01,.55,2.6),(2815,.4,3.4),(4180,.25,5),(523,.35,1.3)]); legg(59.4+k*.55,b,.055,-.1)
# isen mot stålet
def slag(d,lo,hi,dec): x=rng.standard_normal(int(d*SR)); x=filt(x,lo,hi); return x/x.std()*np.exp(-np.arange(len(x))/SR*dec)
d=6.4; m=int(d*SR); tt=np.arange(m)/SR; skr=filt(rng.standard_normal(m),35,240); skr/=skr.std(); hk=filt(rng.standard_normal(m),None,14); hk=np.abs(hk/hk.std()); env=np.interp(tt,[0,.35,2.6,5,6.4],[0,1,.85,.35,0]); legg(67.7,skr*env*(.35+hk*.7),.16)
sk2=filt(rng.standard_normal(m),700,2600); sk2/=sk2.std(); legg(67.8,sk2*env*np.clip(hk-.8,0,2),.020,.3)
sv=np.cumsum(2*np.pi*(74+9*np.sin(tt*1.9)+5*np.sin(tt*5.3)))/SR; legg(68,(np.sin(sv)+.5*np.sin(2.76*sv)+.3*np.sin(5.4*sv))*env*(.4+.4*hk),.045,-.2)
legg(67.7,np.sin(2*np.pi*np.cumsum(np.interp(tt,[0,.6,6.4],[58,34,30]))/SR)*np.exp(-tt*1.6),.4)
for k in range(16): legg(68.9+rng.uniform(0,4.6),slag(.9,260,1900,rng.uniform(6,11)),rng.uniform(.012,.034),rng.uniform(-.6,.4))
# vann inn i rommene, hørt under vann
van=filt(stoy(),60,420); van/=van.std(); bob=filt(stoy(),None,5); bob=1+.5*bob/bob.std(); fx+=van*bob*.017*kurve((0,0),(82.4,0),(84,.8),(91,1.2),(98,1.6),(104,1.7),(107.5,1.1),(109.5,0))
dy=filt(stoy(),22,85); fx+=dy/dy.std()*.035*kurve((0,0),(81.6,0),(84,1),(107,1),(109.8,0))
def stonn(t,f,d,g,p=0):
    k=int(d*SR); q=np.arange(k)/SR; ph=2*np.pi*np.cumsum(f*(1+.12*np.sin(q*2.1+f)+.05*np.sin(q*7)))/SR; e=np.sin(np.pi*q/d)**1.5; x=(np.sin(ph)+.55*np.sin(2.01*ph)+.35*np.sin(3.9*ph)+.2*np.sin(6.3*ph))*e*(1+.4*np.sin(q*31)); legg(t,x,g,p)
for a in [(92,61,3.6,.022,.4),(99.5,54,4.2,.026,.3),(104.5,47,3.6,.03,.1),(150.5,58,4,.02,-.3),(155,49,4.4,.034,-.2),(158.6,66,3,.03,-.3),(160.6,41,5,.06,-.2),(164,36,4.6,.07,-.2)]: stonn(*a)
# strømmen går, og havet lukker seg
legg(160.95,slag(.35,900,4200,16),.02,-.3); legg(161.55,slag(.3,900,4200,18),.02,-.3); legg(162.05,np.sin(2*np.pi*np.cumsum(np.interp(np.arange(int(2.6*SR))/SR,[0,2.6],[62,26]))/SR)*np.exp(-np.arange(int(2.6*SR))/SR*1.5),.30)
br=filt(stoy(),45,700); fx+=br/br.std()*.05*kurve((0,0),(158,0),(162,.35),(166,1),(168.5,1),(173,.12),(176,0))
# vann mot båtripa
def klukk(t,g): 
    f0=rng.uniform(260,620); k=int(.16*SR); q=np.arange(k)/SR; legg(t,np.sin(2*np.pi*np.cumsum(f0*(1+2.2*q))/SR)*np.exp(-q*26)*np.minimum(1,q*300),g,rng.uniform(-.5,.5))
for a,b,ant in((125.5,145,42),(171,192,26),(225,236,26)):
    for _ in range(ant): klukk(rng.uniform(a,b),rng.uniform(.006,.022))
# fløyta til Carpathia, måker over fjorden
q=np.arange(int(3.6*SR))/SR; fl=sum(np.sin(2*np.pi*f*q+.3*np.sin(q*17))*a for f,a in[(147,1),(185,.8),(220,.6),(294,.4),(441,.2)])*np.interp(q,[0,.25,2.6,3.6],[0,1,.9,0]); legg(225,filt(fl[:,None],None,900)[:,0],.017,-.35)
for t,p in((238.6,.5),(239.4,.55),(244.9,-.4),(252.3,.3),(253,.35)):
    for j in range(3): k=int(.24*SR); w=np.arange(k)/SR; legg(t+j*.33,np.sin(2*np.pi*np.cumsum(1500-1900*(w-.08)**2*18)/SR)*np.sin(np.pi*w/.24)**2,.006,p)
fx=fx+romklang(fx,3.6,3500)*.5

# ---------- stemmen ----------
raa=np.frombuffer(wave.open(str(H/'stemme-raa.wav')).readframes(10**9),np.int16).astype(float)/32768
st=np.zeros(N); fri=0
for k in json.load(open(H/'klipp.json')):
    x=resample_poly(raa[int(k['fra']*24000):int(k['til']*24000)],2,1); a=int(S[k['id']]*SR); f=int(.012*SR); x[:f]*=np.linspace(0,1,f); x[-f*4:]*=np.linspace(1,0,f*4)
    if a<fri: print('OVERLAPP',k['id'])
    fri=a+len(x); st[a:a+len(x)]+=x
st=filt(st[:,None],75)[:,0]; low=filt(st[:,None],None,190)[:,0]; st=st+low*.18
env=np.sqrt(np.maximum(1e-9,filt((st**2)[:,None],None,9,1)[:,0])); g=np.minimum(1,(np.maximum(env,1e-5)/.075)**-.42); st=st*g; akt=np.abs(st)>.01; st*=.092/np.sqrt((st[akt]**2).mean())
hoy=sosfilt(butter(2,5200,'hp',fs=SR,output='sos'),st); st+=hoy*.25
stem=np.stack([st,st],1); stem+=romklang(stem,1.3,4200,260,.018,7)*.07
duk=np.interp(np.arange(N)/SR,np.arange(0,SLUTT,.05),np.convolve(np.interp(np.arange(0,SLUTT,.05),np.arange(N)/SR,(env>.012).astype(float)),np.hanning(18)/np.hanning(18).sum(),'same'))[:,None]
mus=musikk/np.sqrt((musikk[int(39*SR):int(43*SR)]**2).mean())*.085
def db(x): return 20*np.log10(np.sqrt((x**2).mean())+1e-9)
mix=mus*(1-.42*duk)+fx*(1-.25*duk)+stem
for navn,a,b in(('start',4,20),('tittel',38,44),('utkikk',55,64),('skrap',68,73),('snitt',86,107),('forlis',150,162),('stillhet',164,172),('slukner',173,190),('klasser',197,222),('daggry',225,256)): s=slice(int(a*SR),int(b*SR)); print(f"{navn:9} musikk {db(mus[s]):6.1f}  effekt {db(fx[s]):6.1f}  stemme {db(stem[s]):6.1f}")
mix=np.tanh(mix*1.55/.95)*.95; print('topp',np.abs(mix).max())
import soundfile as sf; sf.write(H/'miks.wav',mix.astype(np.float32),SR,subtype='PCM_16')
