#!/usr/bin/env node
// Den ene køen for artikkelfilmene. Leser artiklene fra origin/main, uansett hvilken gren du står på.
//   node storfilm/motor/ko.mjs             det neste: dagens artikkel, så en film som står halvferdig på en gren, så resten av køen
//   node storfilm/motor/ko.mjs --antall 20 | --oversikt
// Rekkefølge: 1 dagens artikkel (de siste tre døgnene uten film, nyeste først), 2 eierens kø i docs/filmer/ideer.md, 3 uten film,
// 4 film uten brukbar stemme, 5 film med gammel stemme, 6 film med Gemini-stemme. I 3-6: læringsstier, så norsk, KRLE, historie, musikk, samfunnskunnskap.
// Halvferdig: grenen claude/storfilm-<film> har filmen, men main har ingen video til artikkelen, og ingen har pushet på åtte timer. Etter tre forsøk (linjene «forsøk» i kilde.txt) får den ligge.
// Videoer til en youtuber ("kanal" i manus.json) teller ikke: artikkelen kan fortsatt få sin egen film.
// En artikkel er tatt når en storfilm-gren har den i filmer/<film>/kilde.txt eller i manus.json.
import { execFileSync, execSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }).trim(), arg = process.argv.slice(2), LYD = 'https://eiriksbok-lyd.eiriksbok.workers.dev/film/', FAG = ['norsk', 'krle', 'historie', 'musikk', 'samfunnskunnskap'];
execSync("git fetch -q origin main '+refs/heads/storfilm:refs/remotes/origin/storfilm' '+refs/heads/claude/storfilm-*:refs/remotes/origin/claude/storfilm-*'");
const D = fs.mkdtempSync(path.join(os.tmpdir(), 'ko-')); execSync(`git -C "${git('rev-parse', '--show-toplevel')}" archive origin/main public/content docs/filmer src/features/film/manus | tar x -C "${D}"`);
const INN = path.join(D, 'public/content'), les = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } }, filer = (m) => fs.readdirSync(m, { recursive: true }).map(String);
const tatt = new Set(); for (const g of git('for-each-ref', '--format=%(refname)', 'refs/remotes/origin/main', 'refs/remotes/origin/storfilm', 'refs/remotes/origin/claude/storfilm-*').split('\n')) for (const f of git('ls-tree', '-r', '--name-only', g, '--', ':/storfilm/filmer').split('\n').filter((f) => /\/(manus\.json|kilde\.txt)$/.test(f))) { const t = git('show', `${g}:${f}`); if (!f.endsWith('.txt') && JSON.parse(t).kanal) continue; tatt.add((f.endsWith('.txt') ? t.split('\n')[0] : JSON.parse(t).kilde || '').trim().replace(/^\/|\/$/g, '')); }
const pa = (g, f) => { try { return git('show', `${g}:${f}`); } catch { return null; } }, halve = []; for (const g of git('for-each-ref', '--format=%(refname) %(committerdate:unix)', 'refs/remotes/origin/claude/storfilm-*').split('\n').filter(Boolean)) {
    const [ref, tid] = g.split(' '), film = ref.split('claude/storfilm-')[1], m = `storfilm/filmer/${film}`, k = pa(ref, `${m}/kilde.txt`), man = pa(ref, `${m}/manus.json`); if ((!k && !man) || (man && JSON.parse(man).kanal)) continue;
    const kilde = (k ? k.split('\n')[0] : JSON.parse(man).kilde).trim().replace(/^\/|\/$/g, ''), forsok = 1 + (k?.match(/^forsøk/gm)?.length || 0), timer = (Date.now() / 1000 - tid) / 3600; if (!pa('refs/remotes/origin/main', `src/features/film/video/${kilde}.json`)) halve.push({ film, kilde, forsok, timer });
}
const iSti = new Set(filer(INN).filter((f) => f.endsWith('-sti.json')).flatMap((f) => [...fs.readFileSync(path.join(INN, f), 'utf8').matchAll(/\/((?:historie|norsk|krle|samfunnskunnskap|musikk)\/[a-z0-9æøå/-]+)/g)].map((m) => m[1].replace(/\/$/, ''))));
const ord = (a) => (a.content || []).map((b) => (b.type === 'text' ? b.content : b.type === 'list' ? (b.items || []).join(' ') : '')).join(' ').split(/\s+/).filter(Boolean).length;
const alle = []; for (const s of les(path.join(INN, 'manifest.json')).subjects) for (const e of s.topics || []) for (const [m, L] of [[`${s.id}/${e.id}`, e.lessons], ...(e.subTopics || []).map((u) => [`${s.id}/${e.id}/${u.id}`, u.lessons])]) for (const l of L || []) {
    const sti = `${m}/${l.id}`, a = les(path.join(INN, `${sti}.json`)); if (!a || a.layout?.startsWith('learning-path') || ord(a) < 600 || alle.some((x) => x.sti === sti)) continue;
    alle.push({ sti, fag: s.id, tittel: a.title || l.title, laget: Date.parse(l.createdDate || '') || 0, manus: les(path.join(D, 'src/features/film/manus', `${sti}.json`)) });
}
const eier = (fs.readFileSync(path.join(D, 'docs/filmer/ideer.md'), 'utf8').split(/^## Kø/m)[1] || '').split(/^## /m)[0].split('\n').filter((l) => l.startsWith('- /') && !l.includes('(ferdig')).map((l) => ({ sti: l.slice(3).split(/\s/)[0], onske: l.split('ØNSKE:')[1]?.trim() }));
await Promise.all(alle.filter((a) => a.manus).map(async (a) => { try { const r = await fetch(`${LYD}${a.sti}.json`); if (r.status === 404) return (a.stemme = 'mangler'); const d = await r.json(), vil = a.manus.scener.flatMap((s) => s.replikker.map((x) => x.uttale || x.si)); a.stemme = JSON.stringify(vil) !== JSON.stringify(d.replikker.map((x) => x.tekst)) ? 'mangler' : d.modell ? 'gemini' : 'gammel'; } catch { a.stemme = 'gammel'; } }));
const NAVN = ['', 'dagens artikkel', 'eierens kø', 'uten film', 'film uten stemme', 'film med gammel stemme', 'film med Gemini-stemme'], nr = (a) => eier.findIndex((e) => e.sti === a.sti);
for (const a of alle) { a.onske = eier[nr(a)]?.onske; a.g = !a.manus && Date.now() - a.laget < 3 * 864e5 ? 1 : nr(a) >= 0 ? 2 : !a.manus ? 3 : a.stemme === 'mangler' ? 4 : a.stemme === 'gammel' ? 5 : 6; }
const fag = (a) => (iSti.has(a.sti) ? -1 : FAG.indexOf(a.fag)), ko = alle.filter((a) => !tatt.has(a.sti)).sort((a, b) => a.g - b.g || (a.g === 1 ? b.laget - a.laget : a.g === 2 ? nr(a) - nr(b) : fag(a) - fag(b) || b.laget - a.laget));
fs.rmSync(D, { recursive: true });
const klar = halve.filter((h) => h.timer > 8 && h.forsok < 3).sort((a, b) => b.timer - a.timer)[0];
if (arg.includes('--oversikt')) { for (const h of halve) console.log(`halvferdig: claude/storfilm-${h.film}, ${h.kilde}, forsøk ${h.forsok}, siste push for ${Math.round(h.timer)} timer siden`); for (let g = 1; g < 7; g++) console.log(String(ko.filter((a) => a.g === g).length).padStart(4), NAVN[g]); console.log(String(ko.length).padStart(4), 'i alt, og', alle.length - ko.length, 'tatt eller ferdig'); }
else if (klar && ko[0]?.g !== 1 && !arg.includes('--antall')) console.log(`${klar.kilde}\tHALVFERDIG på grenen claude/storfilm-${klar.film}\tforsøk ${klar.forsok + 1}`);
else for (const a of ko.slice(0, Number(arg[arg.indexOf('--antall') + 1]) || 1)) console.log([a.sti, NAVN[a.g], a.tittel, a.onske && `ØNSKE: ${a.onske}`].filter(Boolean).join('\t'));
