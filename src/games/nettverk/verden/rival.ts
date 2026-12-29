// De andre handelshusene. De kjøper seg inn i byene, seiler med egne skip og selger til de samme folkene som eleven,
// så prisen faller der de er. De tenker selv: noen er grådige, noen forsiktige, og de husker hvordan de blir behandlet.
// Alt de eier, står i tilstanden. Husene og menneskene er diktet.
import { type Byggslag, type SildVare, SILDVARER, TALL } from '../sild';
import { VERDENSBYER } from './data';
import { STORBYER } from './storby';
import type { Rivalhus, RivalSt } from './tilstand';
import { kast, stokk } from './tilfeldig';
import type { Verden } from './verden';

export interface Husdef {
    id: string;
    navn: string;
    leder: string;
    /** Slik er de, sagt på én linje. */
    lynne: string;
    hjem: string;
    farge: string;
    /** Varene huset helst selger. */
    varer: SildVare[];
    /** Hvor gjerne de åpner nye hus, og hvor gjerne de går etter det eleven selger mest av. */
    vekst: number;
    grisk: number;
    /** Hvor de står når de kommer. */
    forhold: number;
    /** Det de sier når de kommer til byen. */
    hilsen: string;
}
export const HUSENE: Husdef[] = [
    {
        id: 'brask',
        navn: 'Huset Brask',
        leder: 'Kunigunde Brask',
        lynne: 'Snakker pent og glemmer aldri noe',
        hjem: 'kobenhavn',
        farge: '#2f6f92',
        varer: ['korn', 'ol', 'klede'],
        vekst: 1,
        grisk: 0.6,
        forhold: 5,
        hilsen: 'Vi blir nok gode naboer. Så lenge du ikke står i veien.',
    },
    {
        id: 'sturmer',
        navn: 'Huset Sturmer',
        leder: 'Albrecht Sturmer',
        lynne: 'Vil ha alt, og helst i går',
        hjem: 'danzig',
        farge: '#7b3fa0',
        varer: ['korn', 'saltsild', 'tommer', 'jern'],
        vekst: 1.5,
        grisk: 1,
        forhold: -10,
        hilsen: 'Denne byen er stor nok for én av oss. Gjett hvem.',
    },
    {
        id: 'vanaken',
        navn: 'Huset van Aken',
        leder: 'Marguerite van Aken',
        lynne: 'Rik, rolig og nesten umulig å lure',
        hjem: 'brugge',
        farge: '#a8720a',
        varer: ['klede', 'vin', 'pels'],
        vekst: 0.8,
        grisk: 0.4,
        forhold: 10,
        hilsen: 'Jeg har hørt om deg. Det meste var hyggelig.',
    },
    {
        id: 'rode',
        navn: 'Huset Rode',
        leder: 'Konrad Rode',
        lynne: 'Forsiktig, ærlig og litt sur',
        hjem: 'visby',
        farge: '#1d6a5a',
        varer: ['voks', 'pels', 'redskap', 'salt'],
        vekst: 0.6,
        grisk: 0.2,
        forhold: 15,
        hilsen: 'Jeg vil ha ro og orden. Gjør du som du sier, går dette fint.',
    },
    {
        id: 'halding',
        navn: 'Huset Halding',
        leder: 'Torkel Halding',
        lynne: 'Dristig sjømann som elsker et veddemål',
        hjem: 'bergen',
        farge: '#b0442a',
        varer: ['torrfisk', 'saltsild', 'tommer'],
        vekst: 1.2,
        grisk: 0.5,
        forhold: 0,
        hilsen: 'La oss se hvem som seiler fortest! Taperen spanderer øl.',
    },
    {
        id: 'bellacqua',
        navn: 'Huset Bellacqua',
        leder: 'Orsola Bellacqua',
        lynne: 'Smiler alltid og teller pengene to ganger',
        hjem: 'venezia',
        farge: '#c2185b',
        varer: ['krydder', 'silke', 'glass', 'papir', 'olje'],
        vekst: 1.1,
        grisk: 0.7,
        forhold: 0,
        hilsen: 'Så dette er kjøpmannen fra kulda! Velkommen til vårt hav.',
    },
];
const etterId = new Map(HUSENE.map((h) => [h.id, h]));
export const huset = (id: string) => etterId.get(id)!;

export const RTALL = {
    /** Året det første huset kommer, årene mellom dem, og årene det er stille etter at ett har gitt opp. */
    kommer: [6, 9, 6],
    samtidig: 3,
    maksHus: 5,
    /** Farten til skipene deres, i kartenheter i sekundet. */
    fart: 26,
    /** Varer de selger hver gang et skip er framme, for hvert trinn huset har. */
    selger: 1.6,
    /** Sekunder mellom hver gang et hus uten skip selger noe. */
    uten: 16,
    /** Sekundene en krig om prisen og en avtale varer. */
    krig: TALL.aar,
    avtale: TALL.aar * 3,
};

export const nyeRivaler = () => ({
    hus: [] as RivalSt[],
    ute: [] as string[],
    tatt: 0,
    neste: RTALL.kommer[0],
});

/** Rekkefølgen husene kommer i. Den er ulik fra verden til verden. */
const koen = (g: Verden) => {
    let n = 60000;
    return stokk(
        HUSENE.map((h) => h.id),
        () => kast(g.v.fro, n++)
    );
};
const pris = (g: Verden, n: number) => Math.round((n * g.dyrere) / 10) * 10;

export const rival = (g: Verden, id: string) => g.v.rivaler!.hus.find((r) => r.id === id);
/** Huset som står på tomta. */
export function husPaa(g: Verden, by: string, plass: number) {
    for (const r of g.v.rivaler!.hus) {
        const h = r.hus.find((x) => x.by === by && x.plass === plass);
        if (h) return { r, h };
    }
    return null;
}
/** Er det noen som selger denne varen i byen i tillegg til eleven? */
export const selgerHer = (g: Verden, by: string, vare: SildVare) =>
    g.v.rivaler!.hus.find((r) => r.hus.some((h) => h.by === by && h.vare === vare && !h.ro));

// --- Husene vokser ----------------------------------------------------------------------

/** Tomta et nytt hus får: helst ved torget eller havna, og aldri den siste ledige. */
function plassTil(g: Verden, by: string): number {
    const b = g.s.byer[by];
    if (!b || !STORBYER[by] || g.innland(by)) return -1;
    const { tomter } = STORBYER[by];
    const ledige = b.tomter.flatMap((t, i) => (t || tomter[i].del === 'markene' ? [] : [i]));
    if (ledige.length < 2) return -1;
    const verdi = (i: number) =>
        tomter[i].del === 'torget' ? 3 : tomter[i].del === 'kirken' ? 2 : tomter[i].vann ? 0 : 1;
    return ledige.sort((a, c) => verdi(c) - verdi(a))[0];
}
/** Varen huset vil selge i byen. Den griske går etter det eleven tjener best på. */
function vareTil(g: Verden, def: Husdef, by: string): SildVare | null {
    const marked = g.bydata(by).marked;
    const poeng = marked.map((m) => {
        const mine = g.s.byer[by].solgt[m.vare] ?? 0;
        return {
            vare: m.vare,
            n:
                (def.varer.includes(m.vare) ? 1.5 : 0.2) +
                def.grisk * Math.min(1.5, mine / 60) +
                m.pris / 60,
        };
    });
    return poeng.sort((a, b) => b.n - a.n)[0]?.vare ?? null;
}
/** Byene huset kan åpne i, den beste først. */
function muligeByer(g: Verden, def: Husdef, r?: RivalSt) {
    return g.byer
        .filter(
            (b) =>
                !r?.hus.some((h) => h.by === b.id) &&
                plassTil(g, b.id) >= 0 &&
                (b.id === def.hjem ||
                    [def.hjem, ...(r?.hus.map((h) => h.by) ?? [])].some((x) => g.kart.har(x, b.id)))
        )
        .map((b) => {
            const p = g.kart.by(b.id);
            const fra = (r?.hus.length ? r.hus.map((h) => h.by) : [def.hjem]).map((x) => {
                const q = g.kart.by(x);
                return Math.hypot(q.x - p.x, q.y - p.y);
            });
            const andre = g.v.rivaler!.hus.filter((x) => x.hus.some((h) => h.by === b.id)).length;
            return { by: b.id, n: b.nivaa * 260 - Math.min(...fra) - andre * 700 };
        })
        .sort((a, b) => b.n - a.n)
        .map((x) => x.by);
}
function aapne(g: Verden, r: RivalSt, by: string) {
    const plass = plassTil(g, by);
    const vare = plass < 0 ? null : vareTil(g, huset(r.id), by);
    if (!vare) return false;
    g.s.byer[by].tomter[plass] = {
        slag: 'rivalhus' as Byggslag,
        trinn: 1,
        del: null,
        mangler: [],
        stille: 0,
    };
    r.hus.push({ by, plass, vare, trinn: 1 });
    seilas(g, r);
    g.si('rival-hus', { by, tekst: r.id });
    return true;
}
/** Skipene går mellom husene, og hjem til byen der familien bor. */
function seilas(g: Verden, r: RivalSt) {
    const def = huset(r.id);
    const kjent = [def.hjem];
    const gamle = r.skip;
    r.skip = [];
    for (const h of r.hus) {
        if (kjent.includes(h.by)) continue;
        // Et hus kan ha stengt på veien dit. Da må det klare seg uten skip en stund
        const [fra] = kjent
            .filter((a) => g.kart.har(a, h.by))
            .map((a) => ({ a, l: g.vei('sjo', a, h.by).lengde }))
            .sort((x, y) => x.l - y.l);
        if (!fra) continue;
        kjent.push(h.by);
        r.skip.push(
            gamle.find((s) => s.a === fra.a && s.b === h.by) ?? { a: fra.a, b: h.by, d: 0 }
        );
    }
}
/** Huset stenger, og tomta blir ledig. */
export function steng(g: Verden, r: RivalSt, h: Rivalhus) {
    g.s.byer[h.by].tomter[h.plass] = null;
    r.hus = r.hus.filter((x) => x !== h);
    seilas(g, r);
    if (r.hus.length) return;
    const { hus, ute } = g.v.rivaler!;
    g.v.rivaler!.hus = hus.filter((x) => x !== r);
    ute.push(r.id);
    g.v.rivaler!.neste = Math.max(g.v.rivaler!.neste, g.aar + RTALL.kommer[2]);
    g.si('rival-ute', { tekst: r.id });
    g.skriv(`${huset(r.id).navn} ga opp handelen.`);
}

/** Er det tid for at et nytt hus kommer, og hvor? */
export function nyttHus(g: Verden): { hus: string; by: string } | null {
    const { hus, ute, neste } = g.v.rivaler!;
    if (hus.length >= RTALL.samtidig || g.aar < neste) return null;
    // Har alle vært her, prøver den som ga opp først, en gang til
    const id = koen(g).find((x) => !hus.some((r) => r.id === x) && !ute.includes(x)) ?? ute[0];
    if (!id) return null;
    const [by] = muligeByer(g, huset(id));
    return by ? { hus: id, by } : null;
}
/** Eleven har møtt dem, og nå flytter de inn. */
export function flyttInn(g: Verden, id: string, by: string, forhold: number) {
    const r: RivalSt = {
        id,
        mark: 500 * g.dyrere,
        forhold: huset(id).forhold + forhold,
        neste: g.s.tid + TALL.aar,
        hus: [],
        skip: [],
    };
    const alle = g.v.rivaler!;
    alle.hus.push(r);
    alle.ute = alle.ute.filter((x) => x !== id);
    alle.neste = g.aar + RTALL.kommer[1];
    if (aapne(g, r, by)) return;
    // Ble det fullt i mellomtida, tar de en annen by, eller kommer igjen senere
    const [annen] = muligeByer(g, huset(id), r);
    if (!annen || !aapne(g, r, annen)) alle.hus = alle.hus.filter((x) => x !== r);
}

// --- Tida går -----------------------------------------------------------------------------

/** Et skip er framme. Folk kjøper av dem i stedet for av eleven, og da faller prisen. */
function framme(g: Verden, r: RivalSt, by: string) {
    const h = r.hus.find((x) => x.by === by);
    if (!h || h.ro) return;
    const krig = !!h.krig;
    const marked = g.bydata(by).marked;
    const i = marked.findIndex((m) => m.vare === h.vare);
    if (i < 0) return;
    const n = RTALL.selger * h.trinn * (krig ? 2 : 1);
    const p = g.v.priser[by];
    if (p) p[i] = Math.max(krig ? 0.45 : 0.62, p[i] - (0.88 * marked[i].tid * n) / 60 / 1.6);
    // De vokser i takt med resten av verden, men litt saktere enn en flink elev
    r.mark += n * marked[i].pris * (krig ? -0.9 : 0.75) * (1 + (g.dyrere - 1) * 0.6);
    // Er kista full, bruker familien resten på seg selv
    r.mark = Math.min(r.mark, 2000 * g.dyrere);
}
/** Huset tenker seg om et par ganger i året. */
function trekk(g: Verden, r: RivalSt) {
    const def = huset(r.id);
    // Tomt for penger: det minste huset stenger
    if (r.mark < -150 * g.dyrere && r.hus.length) {
        const h = [...r.hus].sort((a, b) => a.trinn - b.trinn)[0];
        r.mark += 260 * g.dyrere;
        return steng(g, r, h);
    }
    // Gammelt nag blir borte med årene, og gammelt vennskap også
    r.forhold += r.forhold > def.forhold ? -1 : r.forhold < def.forhold ? 2 : 0;
    const nyPris = pris(g, 300 + r.hus.length * 110);
    if (r.hus.length < RTALL.maksHus && r.mark > nyPris && g.tall() < def.vekst * 0.6) {
        const [by] = muligeByer(g, def, r);
        if (by && aapne(g, r, by)) {
            r.mark -= nyPris;
            return;
        }
    }
    const h = r.hus.filter((x) => x.trinn < 3).sort((a, b) => a.trinn - b.trinn)[0];
    if (h && r.mark > pris(g, 260 * h.trinn) && g.tall() < 0.6) {
        r.mark -= pris(g, 260 * h.trinn);
        h.trinn++;
        const t = g.s.byer[h.by].tomter[h.plass];
        if (t) t.trinn = h.trinn;
        return;
    }
    // Den griske bytter til det eleven selger mest av
    if (g.tall() < def.grisk * 0.4) {
        const x = r.hus[Math.floor(g.tall() * r.hus.length)];
        const vare = x && !x.ro && !x.krig && vareTil(g, def, x.by);
        if (vare) x.vare = vare;
    }
}
export function rivalene(g: Verden, dt: number) {
    for (const r of [...g.v.rivaler!.hus]) {
        for (const s of r.skip) {
            // De venter i havn til isen går, slik eleven må
            if (g.stengt && (VERDENSBYER[s.a].is || VERDENSBYER[s.b].is)) continue;
            const { lengde } = g.vei('sjo', s.a, s.b);
            const foer = s.d;
            s.d += dt * RTALL.fart;
            if (foer < lengde && s.d >= lengde) framme(g, r, s.b);
            if (s.d >= lengde * 2) {
                s.d -= lengde * 2;
                framme(g, r, s.a);
            }
        }
        for (const h of [...r.hus]) {
            // Et hus ingen skip går til, selger det familien lager i byen
            if (
                Math.floor(g.s.tid / RTALL.uten) !== Math.floor((g.s.tid - dt) / RTALL.uten) &&
                !r.skip.some((s) => s.a === h.by || s.b === h.by)
            )
                framme(g, r, h.by);
            if (h.ro && g.s.tid > h.ro) delete h.ro;
            if (h.krig && g.s.tid > h.krig) {
                delete h.krig;
                // Små hus gir lettere opp
                const gir = g.tall() < [0, 0.8, 0.55, 0.35][h.trinn] || r.mark < 0;
                if (gir) {
                    g.v.rivaler!.tatt++;
                    g.skriv(
                        `${huset(r.id).navn} ga opp i ${g.kart.by(h.by).navn} etter en krig om prisene.`
                    );
                    steng(g, r, h);
                }
                g.si(gir ? 'krig-vunnet' : 'krig-tapt', { by: h.by, tekst: r.id });
            }
        }
        // Den som nettopp ga opp, åpner ikke noe nytt
        if (!r.hus.length || g.s.tid < r.neste) continue;
        r.neste = g.s.tid + TALL.aar * (0.35 + g.tall() * 0.35);
        trekk(g, r);
    }
}

// --- Det eleven kan gjøre -----------------------------------------------------------------

export const kjoperpris = (g: Verden, r: RivalSt, h: Rivalhus) =>
    pris(g, (160 + 200 * h.trinn) * (r.forhold < 0 ? 1.3 : r.forhold > 30 ? 0.85 : 1));
export const krigspris = (g: Verden, h: Rivalhus) => pris(g, 80 + 70 * h.trinn);
export const avtalepris = (g: Verden, r: RivalSt) =>
    pris(g, r.forhold > 30 ? 40 : r.forhold < 0 ? 180 : 110);
export const gavepris = (g: Verden) => pris(g, 60);

/** Kjøper huset deres, så tomta blir ledig. */
export function kjopUt(g: Verden, by: string, plass: number): boolean {
    const x = husPaa(g, by, plass);
    if (!x) return false;
    const n = kjoperpris(g, x.r, x.h);
    if (g.s.mark < n) return false;
    g.s.mark -= n;
    x.r.mark += n * 0.5;
    x.r.forhold -= 6;
    g.v.rivaler!.tatt++;
    g.omdomme(2);
    g.skriv(`Du kjøpte ut ${huset(x.r.id).navn} av ${g.kart.by(by).navn}.`);
    steng(g, x.r, x.h);
    g.si('kjopt-ut', { by, tekst: x.r.id, tall: plass });
    return true;
}
/** Begge selger billig i et år. Den som har minst å gå på, gir opp. */
export function startKrig(g: Verden, by: string, plass: number): boolean {
    const x = husPaa(g, by, plass);
    if (!x || x.h.krig || g.s.mark < krigspris(g, x.h)) return false;
    g.s.mark -= krigspris(g, x.h);
    x.h.krig = g.s.tid + RTALL.krig;
    delete x.h.ro;
    x.r.forhold -= 25;
    g.si('priskrig', { by, tekst: x.r.id });
    return true;
}
/** De lar være å selge i byen i tre år. */
export function avtale(g: Verden, by: string, plass: number): boolean {
    const x = husPaa(g, by, plass);
    if (!x || x.h.ro || x.h.krig || !vilAvtale(x.r) || g.s.mark < avtalepris(g, x.r)) return false;
    g.s.mark -= avtalepris(g, x.r);
    x.h.ro = g.s.tid + RTALL.avtale;
    x.r.forhold += 8;
    g.si('avtale', { by, tekst: x.r.id });
    return true;
}
export const vilAvtale = (r: RivalSt) => r.forhold > -25;
export function gave(g: Verden, id: string): boolean {
    const r = rival(g, id);
    if (!r || r.forhold >= 60 || g.s.mark < gavepris(g)) return false;
    g.s.mark -= gavepris(g);
    r.forhold = Math.min(60, r.forhold + 14);
    g.si('gave', { tekst: id });
    return true;
}
/** Hvordan de ser på eleven, i ett ord. */
/** Går det godt (1) eller dårlig (-1) mellom dem? */
export const smil = (n: number) => (n >= 12 ? 1 : n > -12 ? 0 : -1);
export const forholdet = (n: number) =>
    n >= 40 ? 'Venn' : n >= 12 ? 'Vennlig' : n > -12 ? 'På vakt' : n > -40 ? 'Sint' : 'Uvenn';

/** Alt som kan være galt med rivalene, til robotene. */
export function rivalfeil(g: Verden): string[] {
    const ut: string[] = [];
    for (const b of g.byer)
        b.tomter.forEach((t, i) => {
            if ((t?.slag === ('rivalhus' as Byggslag)) !== !!husPaa(g, b.id, i))
                ut.push(`tomt ${i} i ${b.id}: huset til rivalen stemmer ikke`);
        });
    for (const r of g.v.rivaler!.hus) {
        if (!r.hus.length) ut.push(`${r.id} har ingen hus`);
        if (!Number.isFinite(r.mark) || !Number.isFinite(r.forhold)) ut.push(`${r.id}: tall`);
        for (const h of r.hus) if (!SILDVARER.includes(h.vare)) ut.push(`${r.id}: vare`);
    }
    return ut;
}
