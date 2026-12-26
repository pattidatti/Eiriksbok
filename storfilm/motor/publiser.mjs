#!/usr/bin/env node
// Gjør en ferdig film synlig på nettsiden: skriver src/features/film/video/<fag>/<emne>/<artikkel>.json.
//   node storfilm/motor/publiser.mjs <film>          LYD_BASE=http://localhost:8787 for å prøve lokalt
// Sjekker først at video, teksting og plakat faktisk kan hentes, slik at siden aldri lenker til en film som ikke finnes.
import fs from 'node:fs'; import { createHash } from 'node:crypto'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const ROT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'), BASE = process.env.LYD_BASE || 'https://eiriksbok-lyd.eiriksbok.workers.dev';
const film = process.argv[2], stopp = (x) => { console.error('Ikke publisert:', x); process.exit(1); };
if (!/^[a-z0-9-]+$/.test(film || '')) stopp('skriv navnet på filmen, bare a-z, 0-9 og bindestrek');
const les = (f) => JSON.parse(fs.readFileSync(path.join(ROT, 'storfilm/filmer', film, f), 'utf8')), m = les('manus.json'), tl = les('data/tidslinje.json');
// Seriene Øya og Mattebyen ("serie" og "episode" i manus.json) bygger ikke på en artikkel, men på planen i docs/serier/.
let episode = 0; const serie = m.serie, nrIPlan = serie && String(m.episode), kanal = m.kanal || serie;
if (serie) {
    execFileSync('node', [path.join(ROT, 'storfilm/motor/serier.mjs')], { stdio: 'inherit' });
    const post = (JSON.parse(fs.readFileSync(path.join(ROT, 'src/features/film/serier.json'), 'utf8'))[serie] || []).flatMap((d) => d.poster).find((p) => p.nr === nrIPlan);
    if (!post) stopp(`nummer ${nrIPlan} finnes ikke i planen til ${serie} i docs/serier/`); if (!m.beskrivelse) stopp('en film i en serie må ha "beskrivelse" i manus.json: én eller to setninger til eleven');
    // Seriene er nummerert: «1: Skipbruddet». Øya følger nummeret i planen. Mattebyen lages på tvers av bydelene og får neste ledige nummer.
    // En film som alt er ute, beholder nummeret sitt.
    const mappe = path.join(ROT, 'src/features/film/video/kanal', serie), ute = fs.existsSync(mappe) ? fs.readdirSync(mappe).map((f) => JSON.parse(fs.readFileSync(path.join(mappe, f), 'utf8'))) : [];
    episode = /^\d+$/.test(nrIPlan) ? +nrIPlan : ute.find((v) => v.film === film)?.episode ?? 1 + Math.max(0, ...ute.map((v) => v.episode || 0));
    if (ute.some((v) => v.film !== film && v.episode === episode)) stopp(`episode ${episode} finnes alt i ${serie}`);
    m.tittel = `${episode}: ${post.tittel}`;
}
const kilde = (m.kilde || '').replace(/\/$/, ''); if (!serie && !fs.existsSync(path.join(ROT, 'public/content', `${kilde}.json`))) stopp(`artikkelen ${kilde} finnes ikke`);
// Tittelen skal si hva filmen handler om, også for en elev som ikke har lest artikkelen. Kanalvideoer har friere titler.
// Bare emnet foran kolon i artikkeltittelen teller: «År null» slapp ellers gjennom på «Røde Khmer: året null i Kambodsja».
const ord = serie ? () => [] : (x) => x.toLowerCase().match(/[a-zæøåéü]{4,}/g) || [], artikkel = serie ? '' : JSON.parse(fs.readFileSync(path.join(ROT, 'public/content', `${kilde}.json`), 'utf8')).title || '', emne = ord(artikkel.split(':')[0]);
if (!kanal && !m.tittelvalg && !ord(m.tittel).some((a) => (emne.length ? emne : ord(artikkel)).some((b) => a.slice(0, 5) === b.slice(0, 5)))) stopp(`tittelen «${m.tittel}» sier ikke hva filmen handler om. Emnet i artikkelen er «${artikkel}». Er ordene foran kolon der bare et bilde, setter du "tittelvalg" i manus.json med en kort grunn (FILMRUTINE punkt 6)`);
const n = m.scener.reduce((s, x) => s + x.replikker.length, 0); if (n !== tl.replikker.length) stopp(`${n} replikker i manus, men ${tl.replikker.length} i tidslinja`);
let nr = 0; const kapitler = m.scener.map((s, i) => { if (!s.kapittel) stopp(`scenen «${s.id}» mangler "kapittel" i manus.json`); const start = i ? Math.max(0, Math.round((tl.replikker[nr].start - 0.5) * 10) / 10) : 0; nr += s.replikker.length; return { navn: s.kapittel, start }; });
const mini = path.join(ROT, 'storfilm/filmer', film, 'miniatyr.jpg'); if (!fs.existsSync(mini)) stopp(`miniatyr.jpg mangler. Skriv filmer/${film}/miniatyr.js og kjør: node storfilm/motor/render.mjs ${film} miniatyr`);
let utgave = ''; for (const [f, type] of [['film.mp4', 'video/mp4'], ['tekst.vtt', 'text/vtt'], ['plakat.jpg', 'image/jpeg']]) {
    const r = await fetch(`${BASE}/video/${film}/${f}?sjekk=${Date.now()}`, { headers: { Range: 'bytes=0-99' } }); if (r.status !== 206 || !(r.headers.get('content-type') || '').startsWith(type)) stopp(`${f} svarer ${r.status} ${r.headers.get('content-type')}`);
    if (f === 'film.mp4') utgave = (r.headers.get('etag') || '').replace(/[^a-z0-9]/gi, '').slice(-8); await r.arrayBuffer();
    // Miniatyren må være den som ligger i repoet, og et nytt bilde må få ny adresse, ellers viser nettleseren det gamle.
    if (f === 'plakat.jpg') { const her = fs.readFileSync(mini), der = Buffer.from(await (await fetch(`${BASE}/video/${film}/${f}?sjekk=${Date.now()}`)).arrayBuffer()); if (!her.equals(der)) stopp('miniatyren på nettet er ikke den i repoet. Push miniatyr.jpg og vent på «Miniatyrbilde» på GitHub'); utgave += createHash('sha1').update(her).digest('hex').slice(0, 4); }
}
// Videoen til en youtuber ("kanal" i manus.json) får sin egen sti, så artikkelen også kan ha en vanlig film.
if (kanal && !fs.readFileSync(path.join(ROT, 'src/features/film/kanaler.ts'), 'utf8').includes(`id: '${kanal}'`)) stopp(`kanalen ${kanal} finnes ikke i kanaler.ts`);
if (m.kanal === 'klipp' && !m.avsender) stopp('et klipp må ha "avsender" i manus.json: hvem la det ut?');
// "laget" har klokkeslett: kanalkøen må se hva som kom sist, også når to videoer kommer samme dag.
const ut = path.join(ROT, 'src/features/film/video', kanal ? `kanal/${kanal}/${film}.json` : `${kilde}.json`); fs.mkdirSync(path.dirname(ut), { recursive: true });
fs.writeFileSync(ut, JSON.stringify({ film, tittel: m.tittel, kilde, varighet: tl.slutt, laget: new Date().toISOString().slice(0, 19) + 'Z', utgave, kapitler, ...(kanal && { kanal, ...(serie && { nr: nrIPlan, episode }), beskrivelse: m.beskrivelse, avsender: m.avsender }) }, null, 2) + '\n'); console.log('Skrev', path.relative(ROT, ut));
