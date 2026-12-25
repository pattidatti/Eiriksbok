"""Leser hele manuset i ett Gemini-kall og klipper det i én wav per replikk."""
import sys, json, wave, re, difflib
from pathlib import Path
import numpy as np
H=Path(__file__).resolve().parent; REPO=H.parents[2]
sys.path.insert(0,str(REPO/'scripts/film-lyd')); import lag_lyd as L, os
for l in open(__import__('os').path.expanduser('~/eiriksbok/.env')):
    if l.startswith('GEMINI_API_KEY='): os.environ['GEMINI_API_KEY']=l.split('=',1)[1].strip().strip('"\'')
L.REGI=('intimate, quiet Norwegian documentary narrator, close to the microphone, grave and tender, slow pace, '
 'long pauses between paragraphs, restrained emotion, never theatrical; urgent only on "Isfjell, rett forut!"')
R=json.load(open(H.parent/'replikker.json'))
raa=H/'stemme-raa.wav'
if not raa.exists():
    pcm=L.tts('\n\n'.join(r.get('uttale') or r['si'] for r in R))
    with wave.open(str(raa),'wb') as w: w.setnchannels(1);w.setsampwidth(2);w.setframerate(24000);w.writeframes(pcm)
pcm=wave.open(str(raa)).readframes(10**9)
ord_=L.hor_ord(pcm,False)
json.dump(ord_,open(H/'ord.json','w'),ensure_ascii=False)

