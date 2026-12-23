"""Setter sammen bitene, lyden og tekstingen -> ut/titanic-hvert-lys.mp4 (og .srt / .vtt)."""
import json, re, subprocess; from pathlib import Path
import imageio_ffmpeg; FF=imageio_ffmpeg.get_ffmpeg_exe(); H=Path(__file__).resolve().parent; U=H/'ut'
S=json.load(open(H/'tidslinje.json'))['tale']; K={k['id']:k['lengde'] for k in json.load(open(H/'lyd/klipp.json'))}
f=lambda t,k: f"{int(t//3600):02}:{int(t//60%60):02}:{int(t%60):02}{k}{int(round(t%1*1000))%1000:03}"
bit=[]
for r in json.load(open(H/'replikker.json')):
    d=re.split(r'(?<=[.!?]) ',r['si']); tot=sum(map(len,d)); t=S[r['id']]
    for x in d: l=K[r['id']]*len(x)/tot; bit.append((t,t+l+(.35 if x is d[-1] else 0),x)); t+=l
(U/'titanic.srt').write_text('\n'.join(f"{i}\n{f(a,',')} --> {f(b,',')}\n{x}\n" for i,(a,b,x) in enumerate(bit,1)))
(U/'titanic.vtt').write_text('WEBVTT\n\n'+'\n'.join(f"{f(a,'.')} --> {f(b,'.')}\n{x}\n" for a,b,x in bit))
b=sorted((U/'biter').glob('??.mp4')); assert len(b)==14,len(b); (U/'liste.txt').write_text(''.join(f"file '{x}'\n" for x in b))
T=sorted((tuple(map(int,x.stem.split('-'))),x) for x in (U/'tekst').glob('*-*.mp4') if '.del' not in x.name)  # nyere tekstpartier legges oppå
fc,v='[0:v]null[v0]','v0'
for i,((a,b_),x) in enumerate(T): fc+=f";[{i+3}:v]setpts=PTS-STARTPTS+{a}/TB[t{i}];[{v}][t{i}]overlay=eof_action=pass:enable='gte(t,{a}-0.01)*lt(t,{b_}-0.01)'[v{i+1}]"; v=f'v{i+1}'
subprocess.run([FF,'-loglevel','error','-y','-f','concat','-safe','0','-i',U/'liste.txt','-i',H/'lyd/miks.wav','-i',U/'titanic.srt',*[y for _,x in T for y in('-i',x)],'-filter_complex',fc,'-map',f'[{v}]','-map','1:a','-map','2:s','-c:v','libx264','-preset','medium','-crf','19','-maxrate','14M','-bufsize','28M','-tune','film','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','224k','-c:s','mov_text','-metadata:s:s:0','language=nob','-metadata','title=Titanic: Hvert lys er ett menneske','-movflags','+faststart',U/'titanic-hvert-lys.mp4'],check=True)
