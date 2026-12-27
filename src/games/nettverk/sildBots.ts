// Robotene som prøver «Sild og salt». Brukes av scripts/nettverk-sim.mts.
import { type Rng } from './felles';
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
    | ['farkost', string, string];
const SILDPLAN: Grep[] = [
    ['hogst', 'lubeck'],
    ['saltverk', 'luneburg'],
    ['land', 'lubeck', 'luneburg'],
    ['fiske', 'skanor'],
    ['bokker', 'lubeck'],
    ['salteri', 'skanor'],
    ['sjo', 'lubeck', 'skanor'],
    ['farkost', 'lubeck', 'luneburg'],
    ['lager', 'skanor'],
    ['land', 'lubeck', 'hamburg'],
    ['fiske', 'skanor'],
    ['utvid', 'luneburg', 'saltverk'],
    ['utvid', 'lubeck', 'hogst'],
    ['raadhus', 'lubeck'],
    ['farkost', 'lubeck', 'hamburg'],
    ['farkost', 'lubeck', 'skanor'],
    ['farkost', 'lubeck', 'luneburg'],
    ['utvid', 'skanor', 'lager'],
    ['utvid', 'luneburg', 'saltverk'],
    ['utvid', 'skanor', 'salteri'],
    ['farkost', 'lubeck', 'hamburg'],
    ['lager', 'hamburg'],
    ['utvid', 'lubeck', 'hogst'],
    ['utvid', 'skanor', 'fiske'],
    ['farkost', 'lubeck', 'skanor'],
];

const OSTERPLAN: Grep[] = [
    ['korngard', 'danzig'],
    ['sjo', 'danzig', 'stockholm'],
    ['lager', 'danzig'],
    ['gruve', 'stockholm'],
    ['lager', 'stockholm'],
    ['sjo', 'lubeck', 'stockholm'],
    ['korngard', 'danzig'],
    ['hogst', 'lubeck'],
    ['smie', 'lubeck'],
    ['sjo', 'danzig', 'lubeck'],
    ['farkost', 'danzig', 'stockholm'],
    ['farkost', 'danzig', 'stockholm'],
    ['raadhus', 'danzig'],
    ['utvid', 'danzig', 'korngard'],
    ['utvid', 'stockholm', 'lager'],
    ['utvid', 'danzig', 'lager'],
    ['utvid', 'stockholm', 'gruve'],
    ['utvid', 'lubeck', 'smie'],
    ['sjo', 'visby', 'lubeck'],
    ['farkost', 'lubeck', 'stockholm'],
    ['utvid', 'danzig', 'korngard'],
    ['farkost', 'danzig', 'lubeck'],
    ['utvid', 'lubeck', 'hogst'],
];

const NORDPLAN: Grep[] = [
    ['korngard', 'hamburg'],
    ['torrfisk', 'bergen'],
    ['sjo', 'hamburg', 'bergen'],
    ['lager', 'hamburg'],
    ['sauegard', 'london'],
    ['veveri', 'brugge'],
    ['sjo', 'london', 'brugge'],
    ['sjo', 'bergen', 'brugge'],
    ['farkost', 'hamburg', 'bergen'],
    ['korngard', 'hamburg'],
    ['kontor', 'brugge'],
    ['kontor', 'bergen'],
    ['kontor', 'london'],
    ['lager', 'bergen'],
    ['farkost', 'bergen', 'brugge'],
    ['utvid', 'london', 'sauegard'],
    ['utvid', 'brugge', 'veveri'],
    ['utvid', 'hamburg', 'korngard'],
    ['utvid', 'hamburg', 'lager'],
    ['farkost', 'london', 'brugge'],
    ['farkost', 'hamburg', 'bergen'],
    ['utvid', 'london', 'sauegard'],
    ['utvid', 'brugge', 'veveri'],
    ['farkost', 'bergen', 'brugge'],
];

const KONGEPLAN: Grep[] = [
    ['korngard', 'danzig'],
    ['hogst', 'lubeck'],
    ['bokker', 'lubeck'],
    ['land', 'danzig', 'stralsund'],
    ['land', 'lubeck', 'stralsund'],
    ['bryggeri', 'lubeck'],
    ['sjo', 'kampen', 'lubeck'],
    ['farkost', 'kampen', 'lubeck'],
    ['farkost', 'lubeck', 'stralsund'],
    ['lager', 'danzig'],
    ['sauegard', 'kampen'],
    ['veveri', 'kampen'],
    ['verft', 'lubeck'],
    ['farkost', 'danzig', 'stralsund'],
    ['farkost', 'lubeck', 'stralsund'],
    ['farkost', 'kampen', 'lubeck'],
    ['korngard', 'danzig'],
    ['lager', 'stralsund'],
    ['farkost', 'danzig', 'stralsund'],
    ['utvid', 'lubeck', 'hogst'],
    ['utvid', 'danzig', 'lager'],
    ['sjo', 'danzig', 'stralsund'],
    ['sjo', 'lubeck', 'skanor'],
    ['sjo', 'danzig', 'skanor'],
    ['utvid', 'lubeck', 'bryggeri'],
    ['utvid', 'kampen', 'veveri'],
    ['utvid', 'kampen', 'sauegard'],
    ['farkost', 'lubeck', 'skanor'],
    ['utvid', 'danzig', 'korngard'],
];

/** Gjør neste ting på lista når det er råd til den. */
function folg(g: Sild, plan: Grep[]) {
    const brukt = new Map<string, number>();
    for (const p of plan) {
        const k = p.join('|');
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

const uten = (f: (p: Grep) => boolean) => SILDPLAN.filter((p) => !f(p));

/** Robotene som ikke tenker. De er like i alle delene. */
const FELLES: SildRobot[] = [
    {
        navn: 'tilfeldig',
        takt: 5,
        gjor: (g, rng) => {
            const v = <T>(a: T[]) => a[Math.floor(rng() * a.length)];
            const by = v(g.byer);
            if (rng() < 0.6) {
                const t = by.tomter.indexOf(null);
                if (t >= 0) g.bygg(by.id, t, v(g.kanBygge(by.id)));
            } else {
                const til = v(g.byer).id;
                const x = g.veivalg(by.id, til);
                if (x.length) g.koble(v(x).slag, by.id, til);
                else if (g.s.ruter.length) g.kjopFarkost(v(g.s.ruter).id);
            }
        },
    },
    { navn: 'passiv', takt: 5, gjor: () => {} },
];

export const SILD_ROBOTER: SildRobot[] = [
    { navn: 'planlegger', takt: 2, gjor: (g) => folg(g, SILDPLAN) },
    { navn: 'treg', takt: 14, gjor: (g) => folg(g, SILDPLAN) },
    // Glemmer Hamburg, og ser at Lübeck alene ikke spiser nok
    {
        navn: 'bareLubeck',
        takt: 4,
        gjor: (g) =>
            folg(
                g,
                uten((p) => p.includes('hamburg'))
            ),
    },
    // Salter i Lübeck i stedet for ved fisket, så silda råtner på veien
    {
        navn: 'fraktSild',
        takt: 4,
        gjor: (g) =>
            folg(
                g,
                SILDPLAN.map((p) => (p[0] === 'salteri' ? ['salteri', 'lubeck'] : p) as Grep)
            ),
    },
    ...FELLES,
];

/** Sparer korn i Stockholm fra høsten av, når oppdraget ber om det. */
function osterMed(g: Sild) {
    if (g.s.oppdrag >= 2 && !g.s.byer.stockholm.spar && g.dag > 0.6) g.spar('stockholm');
    if (g.s.oppdrag >= 3 && g.s.byer.stockholm.spar) g.spar('stockholm');
    folg(g, OSTERPLAN);
}

export const OSTER_ROBOTER: SildRobot[] = [
    { navn: 'planlegger', takt: 2, gjor: osterMed },
    { navn: 'treg', takt: 14, gjor: osterMed },
    // Glemmer at havet stenger
    { navn: 'sparerIkke', takt: 4, gjor: (g) => folg(g, OSTERPLAN) },
    ...FELLES,
];

export const NORD_ROBOTER: SildRobot[] = [
    { navn: 'planlegger', takt: 2, gjor: (g) => folg(g, NORDPLAN) },
    { navn: 'treg', takt: 14, gjor: (g) => folg(g, NORDPLAN) },
    // Betaler toll i stedet for å bygge kontorer
    {
        navn: 'utenKontor',
        takt: 4,
        gjor: (g) =>
            folg(
                g,
                NORDPLAN.filter((p) => p[0] !== 'kontor')
            ),
    },
    ...FELLES,
];

export const KONGE_ROBOTER: SildRobot[] = [
    { navn: 'planlegger', takt: 2, gjor: (g) => folg(g, KONGEPLAN) },
    { navn: 'treg', takt: 14, gjor: (g) => folg(g, KONGEPLAN) },
    // Bygger flåten, men glemmer at den må ha mat
    {
        navn: 'utenMat',
        takt: 4,
        gjor: (g) => {
            folg(g, KONGEPLAN);
            if (g.s.oppdrag < 2) return;
            for (const r of g.s.ruter)
                if ((r.a === 'stralsund' || r.b === 'stralsund') && !r.stopp.includes('korn'))
                    g.veksle(r.id, 'korn');
        },
    },
    ...FELLES,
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
            if (t && !g.del.byer[b.id].bygg.includes(t.slag)) return `${t.slag} i ${b.id}`;
    return null;
}
