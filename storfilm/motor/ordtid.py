"""Når hvert ord blir sagt, målt i opptaket: filmer/<film>/data/ord.json, én liste per replikk med [ordet, sekunder etter at replikken begynner].
  python motor/hent_stemme.py <film> stemme.mp3 && python motor/ordtid.py <film> stemme.mp3        (rundt ett minutt på fire kjerner)
Tidene er regnet fra replikkens start, så fila tåler at pust.py flytter replikkene. Ord som ikke ble gjenkjent, får en tid midt mellom naboene.
Linjene som skrives ut, viser hva som ble hørt. Les dem: engelske ord eller rare navn betyr at stemmen må høres på. Krever: pip install faster-whisper"""
import difflib, json, os, re, subprocess, sys; from multiprocessing import Pool; from pathlib import Path
import numpy as np
F = Path(__file__).resolve().parent.parent / 'filmer' / sys.argv[1] / 'data'; TL = json.loads((F / 'tidslinje.json').read_text('utf8'))['replikker']; n = lambda w: re.sub(r'[^a-zæøåé0-9]', '', w.lower())
def del_(S):
    from faster_whisper import WhisperModel; from huggingface_hub import snapshot_download
    a = np.frombuffer(subprocess.run([os.environ.get('FFMPEG', 'ffmpeg'), '-loglevel', 'error', '-i', sys.argv[2], '-f', 's16le', '-ar', '16000', '-ac', '1', '-'], capture_output=True, check=True).stdout, np.int16).astype(np.float32) / 32768
    m = WhisperModel(snapshot_download('NbAiLab/nb-whisper-small', allow_patterns=['ct2/*']) + '/ct2', device='cpu', compute_type='int8', cpu_threads=1); ut = {}
    for nr in range(S, len(TL), 4):
        r = TL[nr]; f = max(0, r['fra'] - .15); s, _ = m.transcribe(a[int(f * 16000):int((r['til'] + .2) * 16000)], language='no', word_timestamps=True, condition_on_previous_text=False, beam_size=1)
        H = [(n(w.word), w.start + f) for x in s for w in x.words if n(w.word)]; O = [n(w) for w in r['si'].split() if n(w)]; T = {}
        for i, j, k in difflib.SequenceMatcher(None, O, [h[0] for h in H], autojunk=False).get_matching_blocks(): T.update({i + q: H[j + q][1] for q in range(k)})
        kj = [(-1, r['fra']), *sorted(T.items()), (len(O), r['til'])]; x = np.interp(range(len(O)), *zip(*kj)); x[0] = r['fra']; x = np.maximum.accumulate(np.clip(x, r['fra'], r['til']))
        ut[nr] = [[o, round(float(v - r['fra']), 2)] for o, v in zip(O, x)]; len(T) < len(O) and print(nr, f'{len(T)} av {len(O)} ord. Hørte:', ' '.join(h[0] for h in H), flush=True)
    return ut
if __name__ == '__main__':
    d = {}; [d.update(x) for x in Pool(4).map(del_, range(4))]; (F / 'ord.json').write_text(json.dumps([d[i] for i in range(len(TL))], ensure_ascii=False), 'utf8'); print('ord.json:', len(d), 'replikker')
