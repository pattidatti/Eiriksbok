// Robotene som spiller hele reisen gjennom Hansaen. Brukes av scripts/nettverk-sim.mts.
import { type Rng } from './felles';
import { person } from './folk';
import { BYER } from './sildDeler';
import { type Byggslag, type Sild, SILDVARER, type Veislag } from './sild';

export interface SildRobot {
    navn: string;
    /** Sekunder mellom hvert grep. */
    takt: number;
    gjor: (g: Sild, rng: Rng) => void;
}

type Grep =
    | ['utvid', string, Byggslag]
    | [Byggslag, string]
    | [Veislag, string, string]
    | ['farkost', string, string]
    | ['vakt', string, string];
/** Én lang plan. Den går videre til neste kapittel uten å rive noe. */
const PLANER: Grep[][] = [
    [
        ['hogst', 'lubeck'],
        ['saltverk', 'luneburg'],
        ['land', 'lubeck', 'luneburg'],
        ['fiske', 'skanor'],
        ['bokker', 'lubeck'],
        ['salteri', 'skanor'],
        ['sjo', 'lubeck', 'skanor'],
        ['farkost', 'lubeck', 'luneburg'],
        ['lager', 'skanor'],
        ['land', 'hamburg', 'lubeck'],
        ['fiske', 'skanor'],
        ['utvid', 'luneburg', 'saltverk'],
        ['utvid', 'lubeck', 'hogst'],
        ['raadhus', 'lubeck'],
        ['farkost', 'hamburg', 'lubeck'],
        ['farkost', 'lubeck', 'skanor'],
        ['farkost', 'lubeck', 'luneburg'],
        ['utvid', 'skanor', 'lager'],
        ['utvid', 'luneburg', 'saltverk'],
        ['utvid', 'skanor', 'salteri'],
        ['farkost', 'hamburg', 'lubeck'],
        ['lager', 'hamburg'],
        ['utvid', 'lubeck', 'hogst'],
        ['utvid', 'skanor', 'fiske'],
        ['farkost', 'lubeck', 'skanor'],
    ],
    [
        ['korngard', 'danzig'],
        ['sjo', 'danzig', 'stockholm'],
        ['sjo', 'danzig', 'lubeck'],
        ['lager', 'danzig'],
        ['gruve', 'stockholm'],
        ['lager', 'stockholm'],
        ['korngard', 'danzig'],
        ['farkost', 'danzig', 'stockholm'],
        ['bryggeri', 'lubeck'],
        ['utvid', 'danzig', 'korngard'],
        ['farkost', 'danzig', 'lubeck'],
        ['smie', 'visby'],
        ['sjo', 'lubeck', 'visby'],
        ['sjo', 'stockholm', 'visby'],
        ['sjo', 'danzig', 'visby'],
        ['utvid', 'stockholm', 'gruve'],
        ['utvid', 'stockholm', 'lager'],
        ['utvid', 'danzig', 'lager'],
        ['utvid', 'visby', 'smie'],
        ['hogst', 'visby'],
        ['farkost', 'lubeck', 'visby'],
        ['farkost', 'danzig', 'visby'],
        ['utvid', 'stockholm', 'gruve'],
    ],
    [
        ['torrfisk', 'bergen'],
        ['korngard', 'hamburg'],
        ['sjo', 'bergen', 'hamburg'],
        ['sauegard', 'london'],
        ['veveri', 'brugge'],
        ['sjo', 'brugge', 'london'],
        ['sjo', 'bergen', 'brugge'],
        ['land', 'brugge', 'hamburg'],
        ['utvid', 'hamburg', 'korngard'],
        ['kontor', 'brugge'],
        ['kontor', 'bergen'],
        ['kontor', 'london'],
        ['farkost', 'brugge', 'london'],
        ['farkost', 'brugge', 'hamburg'],
        ['utvid', 'london', 'sauegard'],
        ['utvid', 'brugge', 'veveri'],
        ['farkost', 'bergen', 'hamburg'],
        ['farkost', 'bergen', 'brugge'],
        ['farkost', 'brugge', 'hamburg'],
        ['utvid', 'brugge', 'veveri'],
        ['utvid', 'london', 'sauegard'],
    ],
    [
        ['land', 'lubeck', 'stralsund'],
        ['land', 'danzig', 'stralsund'],
        ['verft', 'stralsund'],
        ['hogst', 'stralsund'],
        ['sauegard', 'london'],
        ['veveri', 'brugge'],
        ['farkost', 'lubeck', 'stralsund'],
        ['farkost', 'danzig', 'stralsund'],
        ['farkost', 'brugge', 'hamburg'],
        ['utvid', 'lubeck', 'bokker'],
        ['farkost', 'brugge', 'london'],
        ['farkost', 'danzig', 'stralsund'],
        ['bokker', 'hamburg'],
        ['utvid', 'skanor', 'fiske'],
        ['utvid', 'danzig', 'korngard'],
        ['utvid', 'lubeck', 'bokker'],
        ['utvid', 'lubeck', 'bryggeri'],
        ['salteri', 'skanor'],
        ['farkost', 'lubeck', 'skanor'],
        ['farkost', 'lubeck', 'visby'],
        ['farkost', 'bergen', 'hamburg'],
        ['bryggeri', 'hamburg'],
        ['utvid', 'hamburg', 'korngard'],
        ['farkost', 'danzig', 'lubeck'],
        ['utvid', 'bergen', 'torrfisk'],
        ['utvid', 'lubeck', 'bryggeri'],
        ['farkost', 'lubeck', 'stralsund'],
        ['farkost', 'danzig', 'stockholm'],
    ],
    [
        ['pelshandel', 'novgorod'],
        ['sjo', 'lubeck', 'novgorod'],
        ['sjo', 'novgorod', 'visby'],
        ['vakt', 'lubeck', 'novgorod'],
        ['voksbod', 'novgorod'],
        ['farkost', 'lubeck', 'novgorod'],
        ['vakt', 'danzig', 'visby'],
        ['kontor', 'novgorod'],
        ['farkost', 'lubeck', 'novgorod'],
        ['vakt', 'lubeck', 'visby'],
        ['farkost', 'brugge', 'hamburg'],
        ['farkost', 'brugge', 'london'],
        ['farkost', 'hamburg', 'lubeck'],
        ['utvid', 'novgorod', 'pelshandel'],
        ['vakt', 'novgorod', 'visby'],
        ['farkost', 'lubeck', 'novgorod'],
        ['utvid', 'novgorod', 'voksbod'],
        ['utvid', 'luneburg', 'saltverk'],
        ['utvid', 'novgorod', 'pelshandel'],
        ['farkost', 'hamburg', 'lubeck'],
    ],
];

/** Gjør neste ting på lista når det er råd til den. */
function folg(g: Sild, plan: Grep[]) {
    const brukt = new Map<string, number>();
    for (const p of plan) {
        const k = p.join('|');
        // Byen er ikke på kartet ennå, så da venter planen
        if (p.slice(1).some((x) => x in BYER && !(x in g.s.byer))) return;
        const nr = (brukt.get(k) ?? 0) + 1;
        brukt.set(k, nr);
        if (p.length === 2) {
            if (g.antall(p[1], p[0]) >= nr || !g.kanBygge(p[1]).includes(p[0])) continue;
            const tomt = g.s.byer[p[1]].tomter.indexOf(null);
            if (tomt < 0) continue;
            g.bygg(p[1], tomt, p[0]);
            return;
        }
        const [hva, a, b] = p;
        if (hva === 'utvid') {
            const i = g.s.byer[a].tomter.findIndex((t) => t?.slag === b && t.trinn < 3);
            // Hver gang grepet står på lista, betyr ett trinn til
            const trinn = g.s.byer[a].tomter.reduce(
                (n, t) => n + (t?.slag === b ? t.trinn - 1 : 0),
                0
            );
            if (i < 0 || trinn >= nr) continue;
            g.utvid(a, i);
            return;
        }
        if (hva === 'vakt') {
            const r = g.finnRute('sjo', a, b);
            if (!r || r.vakt || !g.farlig(r).length) continue;
            g.kjopVakt(r.id);
            return;
        }
        if (hva === 'farkost') {
            const r = g.finnRute('land', a, b) ?? g.finnRute('sjo', a, b);
            if (!r || r.farkoster.length > nr) continue;
            g.kjopFarkost(r.id);
            return;
        }
        if (g.finnRute(hva, a, b)) continue;
        g.koble(hva, a, b);
        return;
    }
}

/** Planen for kapitlene til og med det eleven er i. */
const planen = (g: Sild, endre: (p: Grep) => Grep | null = (p) => p) =>
    folg(
        g,
        PLANER.slice(0, g.s.kap + 1)
            .flat()
            .map(endre)
            .filter((p) => p !== null)
    );

/** Sparer korn i Stockholm fra høsten av, når oppdraget ber om det. */
function sparing(g: Sild) {
    if (g.del.id !== 'oster') return;
    const { spar } = g.s.byer.stockholm;
    if (g.s.oppdrag === 2 && !spar && g.dag > 0.6) g.spar('stockholm');
    if (g.s.oppdrag >= 3 && spar) g.spar('stockholm');
}
/** Lar byene vokse når det er godt med penger. */
function voksing(g: Sild) {
    for (const b of g.byer)
        if (b.id === 'lubeck' || g.s.mark > g.vokspris(b.id) * 1.5) g.voks(b.id);
}
const spill = (g: Sild) => {
    voksing(g);
    sparing(g);
    planen(g);
};

/** `kap` er kapittelet roboten skal bli hengende i. Uten den skal den fullføre hele reisen. */
export const REISE_ROBOTER: (SildRobot & { kap?: number })[] = [
    { navn: 'planlegger', takt: 2, gjor: spill },
    { navn: 'treg', takt: 14, gjor: spill },
    // Hjelper alle som skriver. Skal ikke bruke lengre tid enn den som lar brevene ligge
    {
        navn: 'hjelpsom',
        takt: 2,
        gjor: (g) => {
            const b = g.s.folk.brev;
            if (b?.valg) {
                if (!g.velg(0)) g.velg(1);
            } else if (b) g.lov();
            spill(g);
        },
    },
    // Salter i Lübeck i stedet for ved fisket, så silda råtner på veien
    {
        navn: 'fraktSild',
        takt: 4,
        kap: 0,
        gjor: (g) => planen(g, (p) => (p[0] === 'salteri' ? ['salteri', 'lubeck'] : p) as Grep),
    },
    // Glemmer at lagrene i nord må være store før havet fryser
    {
        navn: 'utenLager',
        takt: 4,
        kap: 1,
        gjor: (g) => {
            voksing(g);
            planen(g, (p) => (p[0] === 'lager' && p[1] === 'stockholm' ? null : p));
        },
    },
    // Betaler toll i stedet for å bygge kontorer
    {
        navn: 'utenKontor',
        takt: 4,
        kap: 2,
        gjor: (g) => {
            voksing(g);
            sparing(g);
            planen(g, (p) => (p[0] === 'kontor' ? null : p));
        },
    },
    // Bygger flåten, men glemmer at den må ha mat
    {
        navn: 'utenMat',
        takt: 4,
        kap: 3,
        gjor: (g) => {
            spill(g);
            if (g.del.id !== 'konge' || g.s.oppdrag < 2) return;
            for (const r of g.s.ruter)
                if ((r.a === 'stralsund' || r.b === 'stralsund') && !r.stopp.includes('korn'))
                    g.veksle(r.id, 'korn');
        },
    },
    // Seiler til Novgorod uten vaktskip og lar sjørøverne være
    {
        navn: 'utenVakt',
        takt: 4,
        kap: 4,
        gjor: (g) => {
            voksing(g);
            sparing(g);
            planen(g, (p) => (p[0] === 'vakt' ? null : p));
        },
    },
    {
        navn: 'tilfeldig',
        takt: 5,
        kap: 1,
        gjor: (g, rng) => {
            const v = <T>(a: T[]) => a[Math.floor(rng() * a.length)];
            const by = v(g.byer);
            if (rng() < 0.6) {
                const t = by.tomter.indexOf(null);
                const valg = g.kanBygge(by.id);
                if (t >= 0 && valg.length) g.bygg(by.id, t, v(valg));
            } else {
                const til = v(g.byer).id;
                const x = g.veivalg(by.id, til);
                if (x.length) g.koble(v(x).slag, by.id, til);
                else if (g.s.ruter.length) g.kjopFarkost(v(g.s.ruter).id);
            }
        },
    },
    { navn: 'passiv', takt: 5, kap: 0, gjor: () => {} },
];

/** Feil i regnskapet: varer eller penger som ikke kan stemme. */
export function sildFeil(g: Sild): string | null {
    if (!Number.isFinite(g.s.mark) || g.s.mark < 0) return `mark ${g.s.mark}`;
    for (const b of g.byer)
        for (const v of SILDVARER)
            if (!(b.lager[v] >= 0) || b.lager[v] > g.plass(b.id))
                return `${b.id} har ${b.lager[v]} ${v}`;
    for (const b of g.byer)
        for (const t of b.tomter)
            if (t && !BYER[b.id].bygg.some(([x]) => x === t.slag)) return `${t.slag} i ${b.id}`;
    for (const b of g.s.folk.best)
        if (b.naa >= b.maal || !BYER[person(b.hvem).by].marked.some((m) => m.vare === b.vare))
            return `bestillingen til ${b.hvem}`;
    return null;
}
