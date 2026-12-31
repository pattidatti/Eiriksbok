// Bygger wiki-dataene til dashboardet rett fra spillreglene, så tallene stemmer med koden.
// Kjøres slik: node scripts/eventyrmarka-wiki.mjs <ut.json>   (krever esbuild: npm install, eller ESBUILD=<sti til pakken>)
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL } from 'node:url';

const rot = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const R = path.join(rot, 'src/features/taakelandet/regler');
const { build } = await import(process.env.ESBUILD ? pathToFileURL(process.env.ESBUILD).href : 'esbuild');
const moduler = ['ting', 'spiller', 'prover', 'kart', 'baser', 'kryp', 'huler', 'gruver', 'festninger', 'logg', 'fortelling',
    'aasfolk', 'elvfolk', 'husfolk', 'skogfolk', 'krims', 'haug', 'bryllup', 'brutroll'];
const inn = moduler.map((m) => `export * as ${m} from ${JSON.stringify(path.join(R, m + '.ts'))};`).join('\n');
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'wiki-')), 'r.mjs');
await build({
    stdin: { contents: inn, resolveDir: R, loader: 'ts' }, bundle: true, format: 'esm', platform: 'node', outfile: tmp,
    logLevel: 'error',
    // Oppdragene i boka er private i logg.ts. De åpnes bare her, i bygget til wikien.
    plugins: [{ name: 'aapne', setup: (b) => b.onLoad({ filter: /regler\/logg\.ts$/ }, (a) => ({
        contents: fs.readFileSync(a.path, 'utf8') + '\nexport { store, skogsidene };', loader: 'ts' })) }],
});
const G = await import(pathToFileURL(tmp).href);
const { ting: T, spiller: S, prover: P, kart: K, baser: B, kryp: KR, huler: H, gruver: GR, festninger: F, logg: L, fortelling: FT } = G;

const navn = (t) => T.TING[t]?.navn ?? t;
const liste = (l) => (l ?? []).map(([t, n]) => `${n} ${navn(t).toLowerCase()}`).join(', ');
const retning = ['øst', 'sørøst', 'sør', 'sørvest', 'vest', 'nordvest', 'nord', 'nordøst'];
const hvor = (p) => {
    if (G.krims && Math.hypot(p.x - G.skogfolk.ved(0, 0).x, p.z) === 0) return '';
    const s = K.STED.reduce((a, b) => (Math.hypot(b.x - p.x, b.z - p.z) < Math.hypot(a.x - p.x, a.z - p.z) ? b : a));
    const oy = Math.hypot(p.x + 1500, p.z - 3420) < 300;
    if (oy) return 'På Øya';
    const d = Math.hypot(p.x - s.x, p.z - s.z);
    if (d < 40) return `I ${s.navn}`;
    const v = (Math.round(Math.atan2(p.z - s.z, p.x - s.x) / (Math.PI / 4)) + 8) % 8;
    return `${Math.round(d / 10) * 10} m ${retning[v]} for ${s.navn}`;
};
const erPunkt = (v) => v && typeof v === 'object' && !Array.isArray(v) && Number.isFinite(v.x) && Number.isFinite(v.z);
const stort = (s) => s.toLowerCase().replace(/^./, (c) => c.toUpperCase());
const steder = (mod) => Object.entries(mod).filter(([, v]) => erPunkt(v)).map(([k, v]) => [stort(k.replaceAll('_', ' ')).replace(/^Aa/, 'Å').replaceAll('aa', 'å'), hvor(v)]);
const sagt = (l) => (l ?? []).map((r) => (Array.isArray(r) ? `${stort(r[0])}: ${r[1]}` : String(r)));
const sider = [];
const side = (kat, tittel, ingress, blokker) => sider.push({ kat, tittel, ingress, blokker: blokker.filter((b) => b && (b.r?.length || b.l?.length)) });
const tab = (h, k, r) => ({ h, k, r });
const pkt = (h, l) => ({ h, l });

/* ---------- quester ---------- */
const tom = { gjort: { iland: 1, landet: 1 }, sekk: T.tomSekk(), xp: T.nullXp() };
const store = L.store(tom);
const storSted = { tyven: [{ x: K.STED[0].x, z: K.STED[0].z }, G.krims], haugen: [G.haug.BORGHILD, G.haug], bryllupet: [G.bryllup.PER, G.bryllup], brutrollet: [G.brutroll.BRUA, null] };
for (const [id, q] of Object.entries(store)) {
    const [start, mod] = storSted[id];
    side('Quester', q.tittel, `Stort oppdrag. Start: ${q.start} (${hvor(start)}). Lønn: ${q.lonn}. ${q.kan ? '' : 'Krav: ' + q.laast}`, [
        tab('Steg', ['#', 'Hva du gjør', 'Tips og krav'], q.steg.map((r, i) => [i + 1, r[1], r[3] ?? ''])),
        pkt('Sagt i starten', sagt(q.sagt)),
    ]);
}
for (const [mod, bok] of [[G.aasfolk, G.aasfolk.AASBOKA], [G.elvfolk, G.elvfolk.ELVBOKA ?? G.elvfolk.ELVEBOKA], [G.husfolk, G.husfolk.HUSBOKA]]) {
    for (const q of Object.values(bok.oppdrag))
        side('Quester', q.tittel, `${bok.navn}. ${q.start ? 'Start: ' + q.start + '. ' : ''}${q.kobber ? 'Lønn: ' + q.kobber + ' mynter.' : ''}`, [
            tab('Steg', ['#', 'Hva du gjør', 'Tips og krav'], q.skritt.map((s, i) => [i + 1, s.skal, s.raad ?? ''])),
            pkt('Sagt i starten', sagt(q.sagt)),
        ]);
    side('Steder', 'Steder i historien: ' + bok.navn, '', [tab('', ['Sted', 'Hvor'], steder(mod))]);
}
const full = { gjort: { iland: 1, 'her:3': 1, 'skog:vev': 99, 'skog:dor': 99, 'skog:stovel': 99, 'skog:gryte': 99 }, sekk: T.tomSekk(), xp: T.nullXp() };
for (const q of L.skogsidene(full))
    side('Quester', q.tittel, `På Skogkanten. Start: ${q.start}. Lønn: ${q.lonn ?? G.skogfolk.LONN[q.id.split(':').pop()] + ' mynter'}.`, [
        pkt('Steg', q.steg.map((s) => s.tekst + (s.om ? ` (${s.om})` : ''))),
        pkt('Sagt i starten', sagt(q.sagt)),
    ]);
side('Quester', 'Den faste historien (målene fra Øya og utover)', 'Målene oppe i hjørnet, i rekkefølge. Nivå = målet venter til du er så sterk.', [
    tab('', ['#', 'Mål', 'Antall', 'Nivå'], S.MAAL.map((m, i) => [i + 1, m.tekst, m.n[1], S.MAALNIVA[m.id] ?? ''])),
]);
for (const m of P.MESTRENE)
    side('Prøver', `Prøvene hos ${P.MESTER[m].navn}`, [P.MESTER[m].yrke ?? P.MESTER[m].tittel, 'i Klokkeheim'].filter(Boolean).join(' '), [
        tab('', ['#', 'Prøve', 'Krav', 'Lønn'], P.rekka(m).map((p, i) => [i + 1, p.tekst,
            p.krav.map((k) => `${k.n} × ${k.navn}`).join(', ') + (p.niva ? ` (${T.FERDIGHET[p.niva[0]]} ${p.niva[1]} anbefales)` : ''),
            [`${p.lonn.mynter} mynter`, ...p.lonn.xp.map(([f, x]) => `${x} XP ${T.FERDIGHET[f]}`), liste(p.lonn.ting), p.lonn.laer ? 'lærer: ' + p.lonn.laer.map((id) => utNavn(T.OPPSKRIFTER.find((o) => o.id === id))).join(', ') : ''].filter(Boolean).join(', ')])),
    ]);

/* ---------- ting ---------- */
function utNavn(o) {
    if (!o) return '';
    if ('ting' in o.ut) return (o.ut.n > 1 ? o.ut.n + ' × ' : '') + navn(o.ut.ting);
    if ('sekk' in o.ut) return T.SEKKENE[o.ut.sekk].navn ?? 'Sekk ' + o.ut.sekk;
    return T.UTSTYRNAVN(o.ut.utstyr, o.ut.trinn);
}
const slipper = {};
for (const [id, a] of Object.entries(KR.ARTER)) for (const [t] of a.slipp) (slipper[t] ??= new Set()).add(a.navn);
const lagesAv = (t) => T.OPPSKRIFTER.filter((o) => o.ut.ting === t).map((o) => liste(o.inn));
const brukesI = (t) => T.OPPSKRIFTER.filter((o) => o.inn.some(([x]) => x === t)).map(utNavn);
for (const [slag, tittel] of [['vare', 'Materialer og redskap'], ['mat', 'Mat'], ['krukke', 'Krukker og tau'], ['skatt', 'Skatter']])
    side('Ting', tittel, '', [tab('', ['Ting', 'Hva det er', 'Får du fra', 'Brukes til', 'Pris', 'Stabel'],
        Object.entries(T.TING).filter(([, v]) => v.slag === slag).map(([t, v]) => [v.navn, v.om,
            [...(slipper[t] ?? []), ...lagesAv(t).map((l) => 'lages av ' + l)].join(', '), [...new Set(brukesI(t))].join(', '), v.pris, v.stabel]))]);
const PLASSNAVN = { vaapen: 'Våpen', redskap: 'Redskap', klaer: 'Brynje', bukser: 'Bukser', skuldre: 'Skuldre', hjelm: 'Hjelm', skjold: 'Skjold', stovler: 'Støvler' };
side('Utstyr', 'Alt utstyr, trinn for trinn', 'Hvert trinn lages av oppskriften til høyre. Tom oppskrift: kan ikke lages.', Object.keys(T.TOMT).map((k) => {
    const rader = [];
    for (let i = 1; i <= T.toppen(k); i++) {
        const o = T.OPPSKRIFTER.find((x) => x.ut.utstyr === k && x.ut.trinn === i);
        rader.push([i, T.UTSTYRNAVN(k, i), o ? `${liste(o.inn)} (${T.FERDIGHET[o.ferdighet]} ${o.niva})` : '']);
    }
    return tab(PLASSNAVN[k] ?? stort(k), ['Trinn', 'Navn', 'Oppskrift'], rader);
}));
side('Utstyr', 'Våpenkraft', 'Skade er kraften ganger 1 % ekstra for hvert kampnivå.', [tab('', ['Våpen', 'Kraft'], T.VAAPEN.map((v) => [v.navn, v.kraft]))]);
for (const [b, n] of Object.entries(T.BENKNAVN))
    side('Oppskrifter', n, '', [tab('', ['Lager', 'Av', 'Ferdighet', 'Nivå', 'XP'],
        T.OPPSKRIFTER.filter((o) => o.benk === b).sort((a, c) => a.niva - c.niva).map((o) => [utNavn(o), liste(o.inn), T.FERDIGHET[o.ferdighet], o.niva, o.xp]))]);

/* ---------- XP ---------- */
const nivaer = Array.from({ length: T.MAKSNIVA }, (_, i) => i + 1);
side('XP og nivåer', 'Kampnivå: hva som skal til', `Et drap gir ${T.KAMPXP} × fiendens nivå × artens faktor (ledere ×5, sjefer mer). Hvert kampnivå gir 1 % skade, 2 liv og 1 vern.`, [
    tab('', ['Nivå', 'XP totalt', 'XP til neste', 'Fiender på eget nivå', 'Liv'], nivaer.map((n) => [n, T.kampxpFor(n), n < 99 ? T.kampxpFor(n + 1) - T.kampxpFor(n) : '', n < 99 ? T.slaatteFor(n) : '', T.livAv(n)])),
]);
side('XP og nivåer', 'Ferdighetene', Object.values(T.FERDIGHET).join(', ') + '. Alle utenom kamp deler denne stigen.', [
    tab('', ['Nivå', 'XP totalt', 'XP til neste'], nivaer.map((n) => [n, T.xpFor(n), n < 99 ? T.xpFor(n + 1) - T.xpFor(n) : ''])),
    pkt('Låses opp', Object.entries(T.LAASER).flatMap(([f, l]) => l.map(([n, t]) => `${T.FERDIGHET[f]} ${n}: ${t}`))),
]);

/* ---------- fiender ---------- */
side('Fiender', 'Artene', 'Tallene er på nivå 1. De vokser med nivået.', [tab('', ['Art', 'Liv', 'Skade', 'Fart', 'XP-faktor', 'Slipper'],
    Object.values(KR.ARTER).map((a) => [a.navn, a.liv, a.skade, a.fart, a.xp, [...new Set(a.slipp.map(([t]) => navn(t)))].join(', ')]))]);
side('Fiender', 'Sjefene', 'Liv og skade er ganger arten sin.', [tab('', ['Sjef', 'Art', 'Liv ×', 'Skade ×', 'XP-faktor', 'Egne slag'],
    Object.values(KR.SJEFER).map((s) => [s.navn, KR.ARTER[s.dyr].navn, s.liv, s.skade, s.xp, s.slag.join(', ')]))]);

/* ---------- steder ---------- */
side('Steder', 'Basene', '', [tab('', ['Base', 'Nivå', 'Henter', 'Ovn og smie', 'Videre til'],
    B.REISEN.map((b) => [K.STED[b.i].navn, `${b.fra}-${b.til}`, b.varer.map(navn).join(', '), b.verksted ? 'Ja' : '', b.neste.map((i) => K.STED[i].navn).join(' eller ')]))]);
side('Steder', 'Hulene', '', [tab('', ['Hule', 'Hvor', 'Om', 'Ryktet'], H.HULER.map((h) => [h.navn, erPunkt(h) ? hvor(h) : '', h.om ?? '', h.rykte ?? '']))]);
side('Steder', 'Gruvene', '', [tab('', ['Gruve', 'Hvor', 'Malm', 'Grave-nivå'], GR.GRUVER.map((g) => [g.navn, g.hvor || hvor(g), navn(g.malm), g.niva]))]);
side('Steder', 'Festningene', '', [tab('', ['Festning', 'Hvor', 'Nivå', 'Sjef', 'Deler'], F.FESTNINGER.map((f) => [f.navn, hvor(f), f.niva, KR.SJEFER[f.sjef].navn, (f.deler ?? []).map((d) => d.navn).join(', ')]))]);

const versjon = execSync('git log -1 --format=%h,%ad --date=format:"%d.%m kl. %H:%M"', { cwd: rot, env: { ...process.env, TZ: 'Europe/Oslo' } }).toString().trim().replace(',', ' · ');
fs.writeFileSync(process.argv[2], JSON.stringify({ versjon, sider }));
console.log(sider.length, 'sider', fs.statSync(process.argv[2]).size, 'byte');
