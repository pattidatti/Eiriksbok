#!/usr/bin/env node
// Gjør en ferdig film synlig på nettsiden: skriver src/features/film/video/<fag>/<emne>/<artikkel>.json.
//   node storfilm/motor/publiser.mjs <film>          LYD_BASE=http://localhost:8787 for å prøve lokalt
// Sjekker først at video, teksting og plakat faktisk kan hentes, slik at siden aldri lenker til en film som ikke finnes.
import fs from 'node:fs'; import path from 'node:path';
const ROT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'), BASE = process.env.LYD_BASE || 'https://eiriksbok-lyd.eiriksbok.workers.dev';
const film = process.argv[2], stopp = (x) => { console.error('Ikke publisert:', x); process.exit(1); };
if (!/^[a-z0-9-]+$/.test(film || '')) stopp('skriv navnet på filmen, bare a-z, 0-9 og bindestrek');
const les = (f) => JSON.parse(fs.readFileSync(path.join(ROT, 'storfilm/filmer', film, f), 'utf8')), m = les('manus.json'), tl = les('data/tidslinje.json');
const kilde = m.kilde.replace(/\/$/, ''); if (!fs.existsSync(path.join(ROT, 'public/content', `${kilde}.json`))) stopp(`artikkelen ${kilde} finnes ikke`);
// Tittelen skal si hva filmen handler om, også for en elev som ikke har lest artikkelen. Kanalvideoer har friere titler.
const ord = (x) => x.toLowerCase().match(/[a-zæøåéü]{4,}/g) || [], artikkel = JSON.parse(fs.readFileSync(path.join(ROT, 'public/content', `${kilde}.json`), 'utf8')).title || '';
if (!m.kanal && !ord(m.tittel).some((a) => ord(artikkel).some((b) => a.slice(0, 5) === b.slice(0, 5)))) stopp(`tittelen «${m.tittel}» sier ikke hva filmen handler om. Bruk et ord fra «${artikkel}», og sett emnet først (FILMRUTINE punkt 6)`);
const miniatyr = `/images/film/${film}.webp`; if (!fs.existsSync(path.join(ROT, 'public', miniatyr))) stopp(`miniatyrbildet mangler. Lag storfilm/filmer/${film}/miniatyr.js og kjør: node storfilm/motor/render.mjs ${film} miniatyr (FILMRUTINE punkt 6)`);
const n = m.scener.reduce((s, x) => s + x.replikker.length, 0); if (n !== tl.replikker.length) stopp(`${n} replikker i manus, men ${tl.replikker.length} i tidslinja`);
let nr = 0; const kapitler = m.scener.map((s, i) => { if (!s.kapittel) stopp(`scenen «${s.id}» mangler "kapittel" i manus.json`); const start = i ? Math.max(0, Math.round((tl.replikker[nr].start - 0.5) * 10) / 10) : 0; nr += s.replikker.length; return { navn: s.kapittel, start }; });
let utgave = ''; for (const [f, type] of [['film.mp4', 'video/mp4'], ['tekst.vtt', 'text/vtt'], ['plakat.jpg', 'image/jpeg']]) {
    const r = await fetch(`${BASE}/video/${film}/${f}?sjekk=${Date.now()}`, { headers: { Range: 'bytes=0-99' } }); if (r.status !== 206 || !(r.headers.get('content-type') || '').startsWith(type)) stopp(`${f} svarer ${r.status} ${r.headers.get('content-type')}`);
    if (f === 'film.mp4') utgave = (r.headers.get('etag') || '').replace(/[^a-z0-9]/gi, '').slice(-8); await r.arrayBuffer();
}
// Videoen til en youtuber ("kanal" i manus.json) får sin egen sti, så artikkelen også kan ha en vanlig film.
if (m.kanal && !fs.readFileSync(path.join(ROT, 'src/features/film/kanaler.ts'), 'utf8').includes(`id: '${m.kanal}'`)) stopp(`kanalen ${m.kanal} finnes ikke i kanaler.ts`);
const ut = path.join(ROT, 'src/features/film/video', m.kanal ? `kanal/${m.kanal}/${film}.json` : `${kilde}.json`); fs.mkdirSync(path.dirname(ut), { recursive: true });
fs.writeFileSync(ut, JSON.stringify({ film, tittel: m.tittel, miniatyr, kilde, varighet: tl.slutt, laget: new Date().toISOString().slice(0, 10), utgave, kapitler, ...(m.kanal && { kanal: m.kanal, beskrivelse: m.beskrivelse }) }, null, 2) + '\n'); console.log('Skrev', path.relative(ROT, ut));
