// Slekta til eleven. Den som leder handelshuset, blir eldre, gifter seg, får barn og gir en dag nøklene videre.
// Hver av dem er god til noe, så huset endrer seg med den som styrer. Alle menneskene er diktet.
import type { Person, Slekt, Virkning } from './tilstand';
import { kast } from './tilfeldig';
import type { Verden } from './verden';

export interface Trekk {
    id: string;
    navn: string;
    /** Det et barn må lære for å bli slik, som en knapp. */
    laerer: string;
    evne: string;
    virkning: Virkning;
}
export const TREKK: Trekk[] = [
    {
        id: 'dristig',
        navn: 'Dristig',
        laerer: 'Dra til sjøs',
        evne: 'Skipene seiler 10 % fortere',
        virkning: { skipfart: 1.1 },
    },
    {
        id: 'sparsom',
        navn: 'Sparsom',
        laerer: 'Føre regnskapet',
        evne: 'Det blir 8 % billigere å bygge',
        virkning: { bygg: 0.92 },
    },
    {
        id: 'sjarmerende',
        navn: 'Sjarmerende',
        laerer: 'Stå på torget og selge',
        evne: 'Folk kjøper 8 % oftere',
        virkning: { salg: 1.08 },
    },
    {
        id: 'handlekraftig',
        navn: 'Handlekraftig',
        laerer: 'Lede arbeiderne',
        evne: 'Alle bygg arbeider 8 % fortere',
        virkning: { arbeid: { alt: 1.08 } },
    },
    {
        id: 'lur',
        navn: 'Lur',
        laerer: 'Prute med skipsbyggerne',
        evne: 'Skip og vogner koster 15 % mindre',
        virkning: { farkost: 0.85 },
    },
    {
        id: 'spraakflink',
        navn: 'Språkflink',
        laerer: 'Lære fire språk',
        evne: 'Fremmede byer tar 20 % mindre i toll',
        virkning: { toll: 0.8 },
    },
    {
        id: 'palitelig',
        navn: 'Pålitelig',
        laerer: 'Levere brev og varer',
        evne: 'Du får 25 % mer for bestillinger',
        virkning: { bestilling: 1.25 },
    },
    {
        id: 'nysgjerrig',
        navn: 'Nysgjerrig',
        laerer: 'Tegne kart',
        evne: 'Nye veier koster 20 % mindre',
        virkning: { vei: 0.8 },
    },
];
const trekkEtterId = new Map(TREKK.map((t) => [t.id, t]));
export const trekk = (id: string) => trekkEtterId.get(id)!;

const ETTERNAVN = [
    'Falk',
    'Brandt',
    'Lindeman',
    'Kron',
    'Steen',
    'Holm',
    'Vinter',
    'Dreyer',
    'Ask',
];
const KVINNER = [
    'Anna',
    'Elsa',
    'Katrin',
    'Margit',
    'Ida',
    'Berta',
    'Cille',
    'Sofie',
    'Agnes',
    'Mette',
    'Birgit',
    'Helene',
];
const MENN = [
    'Johan',
    'Peter',
    'Nils',
    'Arend',
    'Dirk',
    'Herman',
    'Jakob',
    'Lars',
    'Markus',
    'Tord',
    'Simon',
    'Arne',
];

/** Alderen lederen har når spillet begynner, og når det kan bli bryllup. */
const UNG = 28;
export const VOKSEN = 16;
const MAKS_BARN = 4;

export const alder = (g: Verden, p: Person) => g.aar - p.fodt;
/** Navnet på portrettet i folkTegn.ts: tallet, kjønnet og hvor gammel personen er. */
export const ansiktet = (g: Verden, p: Person) =>
    `s-${p.fro}-${p.k ? 'k' : 'm'}-${alder(g, p) < 13 ? 'b' : alder(g, p) > 49 ? 'g' : 'v'}`;

/** Et nytt menneske, med et navn ingen i familien har fra før. */
export function nyPerson(
    g: Verden,
    alderen: number,
    kvinne = g.tall() < 0.5,
    tatt: string[] = []
): Person {
    const s = g.v.slekt;
    const brukt = new Set([
        ...tatt,
        ...(s ? [s.leder, s.make, ...s.barn, ...s.tidligere.slice(-3)] : []).map((p) => p?.navn),
    ]);
    const navn = (kvinne ? KVINNER : MENN).filter((n) => !brukt.has(n));
    return {
        navn: navn[Math.floor(g.tall() * navn.length)],
        k: kvinne,
        fodt: g.aar - alderen,
        fro: Math.floor(g.tall() * 10000),
    };
}
export const etTrekk = (g: Verden, ikke: (string | undefined)[] = []) => {
    const l = TREKK.filter((t) => !ikke.includes(t.id));
    return l[Math.floor(g.tall() * l.length)].id;
};
export function nySlekt(g: Verden): Slekt {
    // I en gammel lagring har lederen allerede styrt en stund
    const styrt = Math.min(g.aar, 10);
    const leder = nyPerson(g, UNG + styrt);
    leder.lynne = etTrekk(g);
    return {
        etternavn: ETTERNAVN[Math.floor(kast(g.v.fro, 61000) * ETTERNAVN.length)],
        leder,
        fra: g.aar - styrt,
        make: null,
        barn: [],
        tidligere: [],
        fri: g.aar + 2,
    };
}

/** Når året er omme: noen fødes, og en gammel leder kan falle fra. */
export function slektsaar(g: Verden) {
    const s = g.v.slekt!;
    if (s.make && s.barn.length < MAKS_BARN) {
        const mor = s.make.k ? s.make : s.leder;
        const siste = Math.max(-99, ...s.barn.map((b) => b.fodt));
        if (alder(g, mor) < 44 && g.aar - siste > 1 && g.tall() < (s.barn.length ? 0.3 : 0.6)) {
            const barn = nyPerson(g, 0);
            s.barn.push(barn);
            g.skriv(`${barn.navn} ${s.etternavn} ble født.`);
            g.si('fodt', { tekst: barn.navn });
        }
    }
    const gammel = alder(g, s.leder);
    if (gammel > 54 && g.tall() < (gammel - 52) * 0.028) s.slutt ??= 'dod';
}

/** Kan lederen gi nøklene videre nå, fordi hen vil det selv? */
export const kanGiSeg = (g: Verden) => {
    const s = g.v.slekt!;
    return (
        !s.slutt && alder(g, s.leder) >= 45 && s.barn.some((b) => alder(g, b) >= VOKSEN) && !g.kort
    );
};
export function giSeg(g: Verden): boolean {
    if (!kanGiSeg(g)) return false;
    g.v.slekt!.slutt = 'gir';
    // Det skal skje nå, ikke når den neste nyheten passer
    g.v.neste = g.s.tid;
    return true;
}
/** De tre som kan ta over: barna først, så den lederen er gift med, og så slektninger fra andre byer. */
export function arvinger(g: Verden): Person[] {
    const s = g.v.slekt!;
    const ut = s.barn.filter((b) => alder(g, b) >= VOKSEN).slice(0, 3);
    if (ut.length < 3 && s.make && alder(g, s.make) < 55) ut.push(s.make);
    while (ut.length < 3)
        ut.push(
            nyPerson(
                g,
                19 + Math.floor(g.tall() * 10),
                undefined,
                ut.map((p) => p.navn)
            )
        );
    for (const p of ut)
        p.lynne ??= etTrekk(
            g,
            ut.map((x) => x.lynne)
        );
    return ut.map((p) => ({ ...p }));
}
/** Hvem er dette for lederen? */
export function forhold(s: Slekt, p: Person) {
    if (s.barn.some((b) => b.navn === p.navn)) return p.k ? 'datter' : 'sønn';
    if (s.make?.navn === p.navn) return p.k ? 'kone' : 'mann';
    return p.k ? 'niese' : 'nevø';
}
/** Byene huset kjenner, og byggene det eier. */
export const huset = (g: Verden) => ({
    byer: g.byer.length,
    bygg: g.byer.reduce((n, b) => n + b.tomter.filter((t) => t && t.slag !== 'rivalhus').length, 0),
});
export function taOver(g: Verden, p: Person) {
    const s = g.v.slekt!;
    const make = s.make?.navn === p.navn;
    const { navn, k, fro, lynne } = s.leder;
    s.tidligere.push({
        navn,
        k,
        fro,
        lynne,
        fodt: s.leder.fodt,
        fra: s.fra,
        til: g.aar,
        ...huset(g),
    });
    s.leder = { ...p };
    s.fra = g.aar;
    // Tar enken eller enkemannen over, er barna fortsatt arvinger
    if (!make) s.barn = [];
    s.make = null;
    s.fri = g.aar + (make ? 99 : 2);
    delete s.slutt;
    g.omdomme(-4);
    g.regnPaaNytt();
}
export function giftSeg(g: Verden, p: Person) {
    g.v.slekt!.make = { ...p };
    g.regnPaaNytt();
}
/** Det slekta gjør med reglene: det lederen er god til, og det ektefellen er god til hvis eleven valgte det. */
export const slektsvirkning = (s: Slekt): Virkning[] =>
    [s.leder, s.make].flatMap((p) => (p?.lynne ? [trekk(p.lynne).virkning] : []));
