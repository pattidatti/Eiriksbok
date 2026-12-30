// Rådgiveren: regner ut hva som lønner seg å gjøre nå. Eleven får det som et råd nederst på skjermen når det er
// stille, og testrobotene (robot.ts) bruker det samme til å velge. Rivalene i neste etappe skal også bygge på dette.
import {
    BYGG,
    type Byggslag,
    type SildVare,
    SILDVARER,
    TALL,
    VARENAVN,
    type Veislag,
} from '../sild';
import { oppstartsraad } from '../oppstart';
import { ambisjon } from './ambisjoner';
import { iSetning, stedfaktor, verkdef, type Verkslag, VERKSLAG } from './storby';
import { VERDENSFARVANN } from './data';
import { egne, iHavn, KONGENS, kongens, roverflaate, stengt, styrke } from './sjokrig';
import { kraft } from './sjoslag';
import type { Verden } from './verden';

export type Tiltak = { verdi: number; pris: number } & (
    | { slag: 'bygg'; by: string; plass: number; bygg: Byggslag; vare: SildVare }
    | { slag: 'utvid'; by: string; plass: number; bygg: Byggslag }
    | { slag: 'vei'; a: string; b: string; vei: Veislag; ny: string; snar?: true }
    | { slag: 'skip'; rute: number; a: string; b: string }
    | { slag: 'speid'; by: string }
    | { slag: 'voks'; by: string }
    | { slag: 'kontor'; by: string; plass: number; bygg: Byggslag }
    | { slag: 'verk'; by: string; verk: Verkslag }
);

type Tall = Record<SildVare, number>;
const null_ = () => Object.fromEntries(SILDVARER.map((v) => [v, 0])) as Tall;

/** Byene som henger sammen med Lübeck, og hvor mye som lages, brukes og ønskes der i sekundet. */
function nettet(g: Verden) {
    const med = new Set(['lubeck']);
    for (let n = 0; n < med.size;) {
        n = med.size;
        for (const r of g.s.ruter)
            if (med.has(r.a) !== med.has(r.b)) {
                med.add(r.a);
                med.add(r.b);
            }
    }
    const [lages, brukes, onskes, verd] = [null_(), null_(), null_(), null_()];
    for (const by of med) {
        const b = g.s.byer[by];
        for (const m of g.bydata(by).marked) {
            const mye = (1 + b.nivaa * 0.35) / m.tid;
            onskes[m.vare] += mye;
            verd[m.vare] += mye * g.pris(by, g.markedspris(by, m));
        }
        for (const t of b.tomter) {
            const d = t && BYGG[t.slag];
            if (!t || !d?.ut) continue;
            const fart = arbeidsfart(t.slag, t.trinn);
            lages[d.ut] += fart * d.antall;
            for (const v of d.inn) brukes[v] += fart;
        }
    }
    for (const v of SILDVARER) if (onskes[v]) verd[v] /= onskes[v];
    return { med, lages, brukes, onskes, verd };
}
/** Hvor mange ganger i sekundet et bygg blir ferdig, i snitt over året. */
function arbeidsfart(slag: Byggslag, trinn: number) {
    const d = BYGG[slag];
    const s = d.sesong;
    return ((1 + (trinn - 1) * TALL.trinn) / d.tid) * (s ? s[1] - s[0] : 1);
}

/** Alt som lønner seg nå, det beste først. */
export function tiltak(g: Verden): Tiltak[] {
    const biter = tiltakIBiter(g);
    for (;;) {
        const b = biter.next();
        if (b.done) return b.value;
    }
}
/** Det samme, men med en pause etter hver by, så spillet kan regne litt i hvert skjermbilde. */
export function* tiltakIBiter(g: Verden): Generator<void, Tiltak[]> {
    const ut: Tiltak[] = [];
    const { med, lages, brukes, onskes, verd } = nettet(g);
    const vil = new Set(g.v.ambisjon ? ambisjon(g.v.ambisjon.id).varer : []);
    // Verdien av en vare: det folk betaler, eller det den er verdt for byggene som mangler den
    const verdi = null_();
    for (const v of SILDVARER) {
        const rom = onskes[v] + brukes[v] - lages[v];
        if (rom <= 0.01) continue;
        verdi[v] = onskes[v] ? verd[v] : 0;
        if (brukes[v] > lages[v]) verdi[v] = Math.max(verdi[v], 9);
        if (vil.has(v)) verdi[v] *= 1.6;
    }
    // En ambisjon om en vare som ikke lages ennå, trekker også det den trenger
    for (const v of vil)
        for (const d of Object.values(BYGG))
            if (d.ut === v)
                for (const x of d.inn)
                    if (lages[x] - brukes[x] < 0.1) verdi[x] = Math.max(verdi[x], 12);

    // Det dyreste er laget av noe annet. Vil folk ha silke, er pelsen til silken også verdt noe, og så jernet til våpnene
    const ekstra = null_();
    const finnes = new Set([...med].flatMap((by) => g.bydata(by).bygg.map(([slag]) => slag)));
    for (let runde = 0; runde < 3; runde++)
        for (const slag of finnes) {
            const d = BYGG[slag];
            if (!d.ut || !d.inn.length || !verdi[d.ut]) continue;
            const fart = arbeidsfart(slag, 1);
            for (const v of d.inn) {
                if (lages[v] - brukes[v] >= fart) continue;
                verdi[v] = Math.max(verdi[v], (verdi[d.ut] * d.antall * 0.6) / d.inn.length);
                ekstra[v] = Math.max(ekstra[v], fart);
            }
        }
    const plassTil = (v: SildVare) => Math.max(0, onskes[v] + brukes[v] - lages[v]) + ekstra[v];

    // Ett stort byggverk om gangen holder for de fleste. Ellers går alle pengene til murer og tårn
    const byggerAlt = g.byer.some((b) => g.iArbeid(b.id));
    for (const by of med) {
        yield;
        const b = g.s.byer[by];
        if (g.klar(by)) ut.push({ slag: 'voks', by, pris: g.vokspris(by), verdi: 4 + b.nivaa });
        for (const verk of VERKSLAG) {
            if (!g.kanVerk(by, verk)) continue;
            const pris = g.verkpris(by, verk)!;
            // Et stort byggverk er for den som har råd uten at handelen stanser
            const verdi = pris > g.s.mark * 0.35 ? 0.1 : byggerAlt ? 0.5 : 1.1;
            ut.push({ slag: 'verk', by, verk, pris, verdi });
        }
        const kan = b.tomter.includes(null) ? g.kanBygge(by) : [];
        for (const slag of kan) {
            const d = BYGG[slag];
            const ledig = g.besteTomt(by, slag);
            if (ledig < 0) continue;
            const pris = g.byggpris(slag);
            if (['kontor', 'katedral', 'raadhus', 'boder'].includes(slag)) {
                ut.push({
                    slag: 'kontor',
                    by,
                    plass: ledig,
                    bygg: slag,
                    pris,
                    verdi: slag === 'kontor' ? 3 : slag === 'boder' ? 0.9 : 0.4,
                });
                continue;
            }
            if (!d.ut || !verdi[d.ut]) continue;
            // Står det et slikt verksted her uten nok å gjøre, hjelper det ikke med ett til
            if (d.inn.length && b.tomter.some((t) => t?.slag === slag && (t.flid ?? 0) < 0.3))
                continue;
            const fart = arbeidsfart(slag, 1);
            const rom = plassTil(d.ut);
            // Får bygget det det trenger?
            const mat = d.inn.reduce(
                (n, v) => Math.min(n, Math.max(0.12, Math.min(1, (lages[v] - brukes[v]) / fart))),
                1
            );
            const tjener =
                Math.min(rom, fart * d.antall * mat) *
                verdi[d.ut] *
                (g.gaver[by] === slag ? 1.4 : 1) *
                stedfaktor(b, ledig, slag);
            ut.push({
                slag: 'bygg',
                by,
                plass: ledig,
                bygg: slag,
                vare: d.ut,
                pris,
                verdi: (tjener * 90) / pris,
            });
        }
        b.tomter.forEach((t, plass) => {
            const pris = t && g.utvidpris(t);
            if (!t || !pris || !BYGG[t.slag].ut || (t.flid ?? 0) < 0.75) return;
            const d = BYGG[t.slag];
            const rom = onskes[d.ut!] + brukes[d.ut!] - lages[d.ut!];
            if (rom < 0.03) return;
            const mer = Math.min(rom, arbeidsfart(t.slag, t.trinn) * 0.5);
            ut.push({
                slag: 'utvid',
                by,
                plass,
                bygg: t.slag,
                pris,
                verdi: (mer * Math.max(5, verdi[d.ut!]) * 90) / pris,
            });
        });
    }
    // En ny by ut av nettet: den billigste veien inn
    for (const b of g.byer) {
        if (med.has(b.id)) continue;
        yield;
        const veier = [...med]
            .flatMap((a) => g.veivalg(a, b.id).map((v) => ({ a, ...v })))
            .sort((x, y) => x.pris - y.pris);
        const [v] = veier;
        if (!v) continue;
        const salg = g
            .bydata(b.id)
            .marked.reduce((n, m) => n + (lages[m.vare] > 0.02 ? m.pris / m.tid : 0), 0);
        ut.push({
            slag: 'vei',
            a: v.a,
            b: b.id,
            vei: v.slag,
            ny: b.id,
            pris: v.pris,
            verdi: ((2.5 + salg) * 60) / v.pris,
        });
    }
    // En snarvei der varene må innom mange byer på veien, når det går bra ellers
    if (med.size > 9) {
        const naboer = new Map<string, string[]>([...med].map((id) => [id, []]));
        for (const x of g.s.ruter) {
            naboer.get(x.a)?.push(x.b);
            naboer.get(x.b)?.push(x.a);
        }
        const beste: { a: string; b: string; n: number }[] = [];
        for (const a of med) {
            yield;
            const hopp = new Map([[a, 0]]);
            for (const [x, n] of hopp)
                for (const y of naboer.get(x)!) if (!hopp.has(y)) hopp.set(y, n + 1);
            for (const [b, n] of hopp) if (a < b && n >= 5) beste.push({ a, b, n });
        }
        for (const { a, b, n } of beste) {
            yield;
            const [v] = g.veivalg(a, b);
            if (!v || v.lengde > 1300) continue;
            const verdi = (n * 60 * (1 - v.lengde / 2200)) / v.pris;
            ut.push({ slag: 'vei', a, b, vei: v.slag, ny: b, snar: true, pris: v.pris, verdi });
        }
    }
    // Snarveier mellom byer som alt er med, for den som vil bygge veier
    if (g.v.ambisjon?.id === 'veibyggeren')
        for (const a of med)
            for (const b of med) {
                if (a < b) yield;
                const [v] = a < b ? g.veivalg(a, b) : [];
                if (v && v.lengde < 700)
                    ut.push({
                        slag: 'vei',
                        a,
                        b,
                        vei: v.slag,
                        ny: b,
                        pris: v.pris,
                        verdi: 60 / v.pris,
                    });
            }
    for (const r of g.s.ruter)
        if ((r.fylt ?? 0) > 0.72 && r.farkoster.length < 6) {
            const pris = g.farkostpris(r);
            ut.push({
                slag: 'skip',
                rute: r.id,
                a: r.a,
                b: r.b,
                pris,
                verdi: (((r.fylt ?? 0) - 0.5) * 260) / pris / r.farkoster.length,
            });
        }
    if (!g.v.speidere.length)
        for (const by of g.rykter) {
            const pris = g.speidpris();
            // Først når de byene han kjenner, er i gang
            const klar = g.byer.every((b) => med.has(b.id)) ? 1 : 0.2;
            ut.push({ slag: 'speid', by, pris, verdi: ((170 + g.byer.length * 10) * klar) / pris });
        }
    const liker = g.v.ambisjon && ambisjon(g.v.ambisjon.id).liker;
    if (liker) for (const t of ut) t.verdi *= liker[t.slag] ?? 1;
    return ut.sort((a, b) => b.verdi - a.verdi);
}

/** Gjør det rådgiveren foreslår. */
export function utfor(g: Verden, t: Tiltak): boolean {
    if (t.slag === 'bygg' || t.slag === 'kontor') return g.bygg(t.by, t.plass, t.bygg);
    if (t.slag === 'utvid') return g.utvid(t.by, t.plass);
    if (t.slag === 'vei') return !!g.koble(t.vei, t.a, t.b);
    if (t.slag === 'skip') return g.kjopFarkost(t.rute);
    if (t.slag === 'speid') return g.speid(t.by);
    if (t.slag === 'verk') return g.byggVerk(t.by, t.verk);
    return g.voks(t.by);
}

export type Raadet = { tekst: string; ved?: string[] };
/** Det viktigste på havet nå, når det er krig eller sjørøvere der. */
function sjoraad(g: Verden): Raadet | null {
    const { krig } = g.v.sjo!;
    const vi = egne(g);
    const sterkest = Math.max(0, ...vi.map(styrke));
    if (krig) {
        const [k] = kongens(g);
        if (!vi.length) return { tekst: 'Du trenger kampskip. Trykk på Til sjøs og kjøp et.' };
        if (stengt(g, 'lubeck'))
            return {
                tekst:
                    k && sterkest > styrke(k) * 0.9
                        ? 'Kongen stenger Lübeck! Dra flåten din rett mot skipene hans.'
                        : 'Kongen stenger Lübeck! Skaff flere skip før du møter ham.',
            };
        if (!k || iHavn(k))
            return stengt(g, KONGENS)
                ? { tekst: 'Hold København stengt. Snart må kongen gi seg.' }
                : { tekst: 'Kongen er svak nå. Dra flåten til København og steng havna!' };
        if (sterkest > styrke(k) * 1.05)
            return { tekst: 'Flåten din er sterkest. Dra den mot kongens skip!' };
        return {
            tekst: 'Kongen er sterkere enn deg. Samle skipene i én flåte, og skaff flere.',
        };
    }
    const w = g.betalt ? null : VERDENSFARVANN.find((x) => g.s.rovere.skip[x.id] > 0);
    if (!w || vi.some((f) => f.maal.slag === 'rovere')) return null;
    if (sterkest > kraft(roverflaate(g, w.id)) * 0.85)
        return { tekst: `Det er sjørøvere ved ${w.navn}. Dra flåten din dit!` };
    return { tekst: `Det er sjørøvere ved ${w.navn}. Trykk på Til sjøs og skaff kampskip.` };
}
/** Et råd i klartekst. Det beste eleven har råd til nå, eller det som er verdt å spare til. */
export function raad(g: Verden, alle?: Tiltak[]): Raadet {
    if (!g.fri) {
        const r = oppstartsraad(g);
        return typeof r === 'string' ? { tekst: r } : { tekst: r[0], ved: r.slice(1) as string[] };
    }
    const navn = (by: string) => g.kart.by(by).navn;
    alle ??= tiltak(g);
    const sjo = sjoraad(g);
    if (sjo) return sjo;
    const n = g.ambisjonNaa;
    const beste = alle.find((t) => t.pris <= g.s.mark && t.verdi > 0.35) ?? alle[0];
    if (!beste) return { tekst: n ? n.a.raad : 'Se deg om i byene. Kanskje noen trenger noe?' };
    if (beste.pris > g.s.mark) {
        const hva =
            beste.slag === 'bygg'
                ? `${BYGG[beste.bygg].navn.toLowerCase()} i ${navn(beste.by)}`
                : beste.slag === 'vei'
                  ? `en vei til ${navn(beste.ny)}`
                  : beste.slag === 'speid'
                    ? `et skip til ${navn(beste.by)}`
                    : null;
        return {
            tekst: hva
                ? `Spar til ${beste.pris} mark, så kan du ta ${hva}.`
                : (n?.a.raad ?? 'Spar litt til.'),
        };
    }
    switch (beste.slag) {
        case 'bygg': {
            const v = VARENAVN[beste.vare];
            return {
                tekst: `Det er bruk for mer ${v}. ${navn(beste.by)} har plass til ${BYGG[beste.bygg].navn.toLowerCase()}.`,
                ved: [beste.by],
            };
        }
        case 'kontor':
            return {
                tekst:
                    beste.bygg === 'kontor'
                        ? `Nå kan du bygge kontor i ${navn(beste.by)} og slippe tollen.`
                        : `Du har råd til ${beste.bygg === 'katedral' ? 'en katedral' : beste.bygg === 'boder' ? 'boder' : 'et rådhus'} i ${navn(beste.by)}.`,
                ved: [beste.by],
            };
        case 'verk':
            return {
                tekst: `${navn(beste.by)} er klar for noe stort: ${iSetning(verkdef(beste.by, beste.verk).trinn[g.verktrinn(beste.by, beste.verk)].navn)} til ${iSetning(verkdef(beste.by, beste.verk).navn)}. Se etter det på bykartet.`,
                ved: [beste.by],
            };
        case 'utvid':
            return {
                tekst: `${BYGG[beste.bygg].navn} i ${navn(beste.by)} arbeider hele tida. Bygg det ut!`,
                ved: [beste.by],
            };
        case 'vei':
            return {
                tekst: beste.snar
                    ? `Varene må reise en lang omvei. Dra en vei rett fra ${navn(beste.a)} til ${navn(beste.ny)}!`
                    : `Dra en vei fra ${navn(beste.a)} til ${navn(beste.ny)}, så får dere handle med hverandre.`,
                ved: [beste.a, beste.ny],
            };
        case 'skip':
            return {
                tekst: `Det er fullt mellom ${navn(beste.a)} og ${navn(beste.b)}. Kjøp en farkost til.`,
                ved: [beste.a, beste.b],
            };
        case 'speid':
            return {
                tekst: 'Folk snakker om en by lenger ute. Trykk på et spørsmålstegn.',
                ved: [beste.by],
            };
        case 'voks':
            return {
                tekst: `Folk i ${navn(beste.by)} har det godt. Nå kan byen vokse!`,
                ved: [beste.by],
            };
    }
}
