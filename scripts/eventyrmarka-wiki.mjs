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
const moduler = ['reir', 'byfolk', 'ting', 'spiller', 'prover', 'kart', 'baser', 'kryp', 'huler', 'gruver', 'festninger', 'logg', 'fortelling',
    'aasfolk', 'elvfolk', 'husfolk', 'skogfolk', 'krims', 'haug', 'bryllup', 'brutroll', 'slekter', 'evner', 'trollfolk', 'trolldom', 'jobbene', 'klatreveier'];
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
const { reir: RE, byfolk: BY, ting: T, spiller: S, prover: P, kart: K, baser: B, kryp: KR, huler: H, gruver: GR, festninger: F, logg: L, fortelling: FT, slekter: SL, evner: EV, trollfolk: TF, trolldom: TD, jobbene: JB, klatreveier: KV } = G;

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
for (const [mod, bok] of [[G.aasfolk, G.aasfolk.AASBOKA], [G.elvfolk, G.elvfolk.ELVBOKA ?? G.elvfolk.ELVEBOKA], [G.husfolk, G.husfolk.HUSBOKA], [TF, TF.SVARTBOKA]]) {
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

// Prøvene som skjer ute i landet, med stegene sine.
for (const j of JB.JOBBER) {
    const p = P.proven(j.id);
    side('Quester', p.tekst, `Prøve for ${P.MESTER[j.mester].navn} (${hvor(j.sted)}). Først ser du: «${j.lokk}».`, [
        pkt('Steg', j.steg.map((s) => s.skal).filter(Boolean)),
    ]);
}
side('XP og nivåer', 'Trolldom', 'Formlene i Svartboka. Runer lages på runesteinen.', [tab('', ['Formel', 'Nivå', 'Rune', 'Vent', 'Hva den gjør'],
    TD.FORMLENE.map((f) => TD.FORMLER[f]).map((f) => [f.navn, f.niva, f.rune ? navn(f.rune) : '', f.vent + ' s', f.om]))]);

/* ---------- ting ---------- */
function utNavn(o) {
    if (!o) return '';
    if ('piler' in o.ut) return o.ut.piler + ' piler';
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
const PLASSNAVN = { vaapen: 'Våpen', redskap: 'Redskap', klaer: 'Brynje', bukser: 'Bukser', skuldre: 'Skuldre', hjelm: 'Hjelm', skjold: 'Skjold', stovler: 'Støvler', bue: 'Bue', tohand: 'Tohåndsvåpen' };
side('Utstyr', 'Alt utstyr, trinn for trinn', 'Hvert trinn lages av oppskriften til høyre. Tom oppskrift: kan ikke lages.', Object.keys(T.TOMT).map((k) => {
    const rader = [];
    for (let i = 1; i <= T.toppen(k); i++) {
        const o = T.OPPSKRIFTER.find((x) => x.ut.utstyr === k && x.ut.trinn === i);
        rader.push([i, T.UTSTYRNAVN(k, i), o ? `${liste(o.inn)} (${T.FERDIGHET[o.ferdighet]} ${o.niva})` : '']);
    }
    return tab(PLASSNAVN[k] ?? stort(k), ['Trinn', 'Navn', 'Oppskrift'], rader);
}));
side('Utstyr', 'Våpenkraft', 'Skade er kraften ganger 1 % ekstra for hvert kampnivå.', [tab('', ['Våpen', 'Kraft'], [...T.VAAPEN, ...T.BUER.slice(1), ...T.TOHAND.slice(1)].map((v) => [v.navn, v.kraft]))]);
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

side('XP og nivåer', 'Evnene', 'Det ferdighetene gir deg utover skade og oppskrifter.', [tab('', ['Ferdighet', 'Nivå', 'Evne', 'Hva den gjør'],
    Object.values(EV.EVNER).map((e) => [T.FERDIGHET[e.f], e.niva, e.navn, e.om]))]);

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

/* ---------- alt samlet der det hører til, i rekkefølgen du kommer dit ---------- */
const reir = [];
for (let i = -90; i <= 90; i++) for (let j = -90; j <= 90; j++) { const r = RE.reirI(i, j); if (r) reir.push(r); }
const naer = (p) => B.REISEN.map((b) => [b, Math.hypot(K.STED[b.i].x - p.x, K.STED[b.i].z - p.z)]).sort((a, c) => a[1] - c[1])[0];
const oppdragI = { Øya: [], Klokkeheim: ['Tyven i Klokkeheim', 'Haugen som gikk sin vei', 'Bryllupet i berget', 'Brutrollet har fri'],
    Åsene: Object.values(G.aasfolk.AASBOKA.oppdrag).map((q) => q.tittel),
    Elva: [...Object.values((G.elvfolk.ELVBOKA ?? G.elvfolk.ELVEBOKA).oppdrag), ...Object.values(TF.SVARTBOKA.oppdrag)].map((q) => q.tittel),
    Skogkanten: [...L.skogsidene(full).map((q) => q.tittel), ...Object.values(G.husfolk.HUSBOKA.oppdrag).map((q) => q.tittel)] };
const sjefI = { Åsene: ['Gneisten'], Elva: ['Anders'], Skogkanten: ['Nøstemor'], Klokkeheim: ['Haugkallen', 'Brudgommen Gyllenhale'] };
const paaOyaMaal = S.MAAL.filter((m) => m.sted?.startsWith?.('oy:'));
const verden = [{ navn: 'Øya', niva: '1', varer: ['tre', 'stein', 'siv', 'fisk'], oppdrag: [], fiender: [], sjefer: [], huler: [], gruver: [], festninger: [],
    maal: paaOyaMaal.map((m) => m.tekst) }];
for (const b of B.REISEN) {
    const navnet = K.STED[b.i].navn;
    const her = reir.filter((r) => { const [n, d] = naer(r); return n === b && d < 900; });
    const arter = {};
    for (const r of her) { const a = (arter[KR.ARTER[r.dyr].navn] ??= { fra: 99, til: 0, leirer: 0 }); a.fra = Math.min(a.fra, r.niva); a.til = Math.max(a.til, r.niva); a.leirer++; }
    const fest = F.FESTNINGER.filter((f) => B.REISEN.filter((q) => f.niva >= q.fra && f.niva <= q.til + 2).sort((q, w) => Math.hypot(K.STED[q.i].x - f.x, K.STED[q.i].z - f.z) - Math.hypot(K.STED[w.i].x - f.x, K.STED[w.i].z - f.z))[0] === b);
    const slekter = SL.SLEKTENE.filter((n) => { const s = SL.SLEKTER[n];
        return her.some((r) => r.dyr === s.dyr && s.land.includes(r.land) && r.niva >= s.fra && r.niva <= s.til && r.niva <= b.til + 2); })
        .map((n) => SL.SLEKTER[n].navn);
    const prover = JB.JOBBER.filter((j) => naer(j.sted)[0] === b).map((j) => P.proven(j.id).tekst);
    const KLATRENAVN = { haand: 'Steinhånda', loefter: 'Trollet som løfter', kjempe: 'Kjempetrollet' };
    const klatre = KV.KLATREVEIER.filter((k) => naer(k)[0] === b).map((k) => ({ navn: KLATRENAVN[k.form], hvor: hvor(k),
        om: `${k.h} m høyt. Øverst: ${liste(k.ting)}${k.kobber ? `, ${k.kobber} mynter` : ''}, ${k.xp} XP` }));
    verden.push({ navn: navnet, slekter, prover, klatre, niva: `${b.fra}-${b.til}`, varer: b.varer, oppdrag: oppdragI[navnet] ?? [],
        maal: navnet === 'Klokkeheim' ? S.MAAL.filter((m) => !paaOyaMaal.includes(m)).map((m) => m.tekst) : [],
        fiender: Object.entries(arter).map(([navn, a]) => ({ navn, ...a, til: Math.min(a.til, b.til + 2) })).filter((a) => a.fra <= b.til + 2).sort((a, c) => a.fra - c.fra),
        sjefer: [...(sjefI[navnet] ?? []), ...fest.map((f) => KR.SJEFER[f.sjef].navn)],
        huler: H.HULER.filter((h) => erPunkt(h) && naer(h)[0] === b).map((h) => ({ navn: h.navn, hvor: hvor(h), om: h.om ?? '' })),
        gruver: GR.GRUVER.filter((g) => naer(g)[0] === b).map((g) => ({ navn: g.navn, hvor: g.hvor || hvor(g), om: `${navn(g.malm)}, Grave ${g.niva}` })),
        festninger: fest.map((f) => ({ navn: f.navn, hvor: hvor(f), om: `Nivå ${f.niva}. Sjef: ${KR.SJEFER[f.sjef].navn}` })) });
}
const gjenstander = Object.entries(T.TING).map(([t, v]) => ({ id: t, navn: v.navn, om: v.om, slag: v.slag, pris: v.pris,
    fra: [...(slipper[t] ?? []), ...lagesAv(t).map((l) => 'lages av ' + l)].join(', '), brukes: [...new Set(brukesI(t))].join(', ') }));
const utstyr = Object.keys(T.TOMT).flatMap((k) => Array.from({ length: T.toppen(k) }, (_, i) => {
    const o = T.OPPSKRIFTER.find((x) => x.ut.utstyr === k && x.ut.trinn === i + 1);
    return { id: k + (i + 1), plass: PLASSNAVN[k] ?? stort(k), navn: T.UTSTYRNAVN(k, i + 1), lages: o ? `${liste(o.inn)} (${T.FERDIGHET[o.ferdighet]} ${o.niva})` : '' };
}));
const byfolk = Object.fromEntries(BY.BYSTEDER.map((q) => [q.rolle, { navn: q.hvem, jobb: q.gjor }]));
byfolk.utroper = { navn: 'Rolf', jobb: 'Utroper' };

const versjon = execSync('git log -1 origin/main --format=%h,%ad --date=format:"%d.%m kl. %H:%M"', { cwd: rot, env: { ...process.env, TZ: 'Europe/Oslo' } }).toString().trim().replace(',', ' · ');
fs.writeFileSync(process.argv[2], JSON.stringify({ versjon, sider, steder: verden, gjenstander, utstyr, byfolk, ting: Object.fromEntries(Object.entries(T.TING).map(([t, v]) => [t, v.navn])) }));
console.log(sider.length, 'sider', fs.statSync(process.argv[2]).size, 'byte');
