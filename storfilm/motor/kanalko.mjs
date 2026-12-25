#!/usr/bin/env node
// Køen for youtuber-kanalene (KANALRUTINE.md). Leser origin/main, uansett hvilken gren du står på.
//   node storfilm/motor/kanalko.mjs             det neste: en halvferdig kanalvideo, ellers kanalen som har ventet lengst, og ideen dens
//                                               annenhver gang er det «klipp»: to korte klipp du finner på selv
//   node storfilm/motor/kanalko.mjs --oversikt  alle kanalene, når de sist fikk en video, og hvor mange ideer som er igjen
// Blandingen: kanalen med eldst siste video er neste. En video under arbeid på en gren teller, så to kjøringer aldri tar samme kanal.
// Ideene står i docs/filmer/kanaler.md under «## Idékø». Første linje som ikke er brukt i kanalen, er neste.
// En gren er tatt av kanalen når storfilm/filmer/<film>/kanal.txt finnes: linje 1 kanal, linje 2 artikkel, så «forsøk <n>» for hver ny kjøring.
import { execFileSync } from 'node:child_process';
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }).trim();
const vis = (ref, f) => { try { return git('show', `${ref}:${f}`); } catch { return null; } };
const MAIN = process.env.KO_FRA || 'refs/remotes/origin/main', rens = (s) => s.trim().replace(/^\/|\/$/g, '');
git('fetch', '-q', '--prune', 'origin', '+refs/heads/main:refs/remotes/origin/main', '+refs/heads/claude/storfilm-*:refs/remotes/origin/claude/storfilm-*');

const kanaler = [...(vis(MAIN, 'src/features/film/kanaler.ts') || '').matchAll(/id: '([a-z]+)'(?:(?!id: ')[\s\S])*?vert: '/g)].map((m) => m[1]);
if (!kanaler.length) { console.error('Fant ingen youtuber-kanaler i src/features/film/kanaler.ts på main.'); process.exit(1); }

const videoer = git('ls-tree', '-r', '--name-only', MAIN, '--', ':/src/features/film/video/kanal').split('\n').filter((f) => f.endsWith('.json'))
    .map((f) => { const v = JSON.parse(vis(MAIN, f)); return { film: v.film, tittel: v.tittel, avsender: v.avsender, kanal: v.kanal, kilde: rens(v.kilde), tid: Date.parse(v.laget) }; });
const ute = new Set(videoer.map((v) => v.film)), arbeid = [];
for (const g of git('for-each-ref', '--format=%(refname) %(committerdate:unix)', 'refs/remotes/origin/claude/storfilm-*').split('\n').filter(Boolean)) {
    const [ref, unix] = g.split(' '), film = ref.split('claude/storfilm-')[1], m = `storfilm/filmer/${film}`; if (ute.has(film)) continue;
    const txt = vis(ref, `${m}/kanal.txt`)?.split('\n'), manus = JSON.parse(vis(ref, `${m}/manus.json`) || '{}'), kanal = txt?.[0].trim() || manus.kanal; if (!kanal) continue;
    arbeid.push({ film, kanal, kilde: rens(txt?.[1] || manus.kilde || ''), tid: unix * 1000, timer: (Date.now() - unix * 1000) / 36e5, forsok: 1 + (txt || []).filter((l) => l.startsWith('forsøk')).length });
}
const ideer = (vis(MAIN, 'docs/filmer/kanaler.md')?.split(/^## Idékø.*$/m)[1] || '').split(/^## /m)[0].split('\n')
    .map((l) => l.match(/^- ([a-z]+): \/(\S+) (.*)$/)).filter(Boolean).map(([, kanal, kilde, tittel]) => ({ kanal, kilde: rens(kilde), tittel }))
    .filter((i) => !videoer.concat(arbeid).some((v) => v.kanal === i.kanal && v.kilde === i.kilde));
const sist = (k) => Math.max(0, ...videoer.concat(arbeid).filter((v) => v.kanal === k).map((v) => v.tid));
const klippTur = sist('klipp') < Math.max(0, ...kanaler.map(sist)), klipp = videoer.concat(arbeid).filter((v) => v.kanal === 'klipp');
const rekke = [...kanaler].sort((a, b) => sist(a) - sist(b) || kanaler.indexOf(a) - kanaler.indexOf(b));

if (process.argv.includes('--oversikt')) {
    for (const a of arbeid) console.log(`under arbeid: claude/storfilm-${a.film}, ${a.kanal}, forsøk ${a.forsok}, siste push for ${Math.round(a.timer)} timer siden`);
    console.log(`klipp   \t${klipp.length} klipp\t${klippTur ? 'står for tur nå' : 'neste gang'}`);
    for (const k of rekke) console.log([k.padEnd(8), `${videoer.filter((v) => v.kanal === k).length} videoer`, sist(k) ? `sist ${new Date(sist(k)).toISOString().slice(0, 10)}` : 'ingen ennå', `${ideer.filter((i) => i.kanal === k).length} ideer igjen`].join('\t'));
} else {
    const halv = arbeid.filter((a) => a.timer > 8 && a.forsok < 3).sort((a, b) => b.timer - a.timer)[0], ide = ideer.find((i) => i.kanal === rekke[0]);
    if (halv) console.log(`${halv.kanal}\t${halv.kilde}\tHALVFERDIG på grenen claude/storfilm-${halv.film}\tforsøk ${halv.forsok + 1}`);
    else if (klippTur) console.log(`klipp\tLag to korte klipp med stemme i ett opptak, som du finner på selv (KANALRUTINE.md, «Klipp»).\nLaget før, så ikke gjenta dem:\n${klipp.map((v) => `  ${v.kilde}  ${v.avsender ? v.avsender + ': ' : ''}${v.tittel || v.film}`).join('\n') || '  ingen ennå'}`);
    else console.log(ide ? `${ide.kanal}\t${ide.kilde}\t${ide.tittel}` : `${rekke[0]}\tINGEN IDEER IGJEN: velg en artikkel selv, og legg fem nye ideer i docs/filmer/kanaler.md`);
}
