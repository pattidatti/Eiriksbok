// Robotene som prøver «Sild og salt». Brukes av scripts/nettverk-sim.mts.
import { type Rng } from './felles';
import { BYGG, type Byggslag, type Sild, SILDVARER, type Veislag } from './sild';

export interface SildRobot {
    navn: string;
    /** Sekunder mellom hvert grep. */
    takt: number;
    gjor: (g: Sild, rng: Rng) => void;
}

type Grep = [Byggslag, string] | [Veislag, string, string] | ['farkost', string, string];
const PLAN: Grep[] = [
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
    ['saltverk', 'luneburg'],
    ['hogst', 'lubeck'],
    ['farkost', 'lubeck', 'hamburg'],
    ['farkost', 'lubeck', 'skanor'],
    ['bokker', 'lubeck'],
    ['farkost', 'lubeck', 'hamburg'],
    ['lager', 'lubeck'],
    ['lager', 'hamburg'],
    ['farkost', 'lubeck', 'hamburg'],
    ['farkost', 'lubeck', 'luneburg'],
    ['farkost', 'lubeck', 'luneburg'],
    ['farkost', 'lubeck', 'skanor'],
];

/** Gjør neste ting på lista når det er råd til den. */
function folg(g: Sild, plan: Grep[]) {
    const brukt = new Map<string, number>();
    for (const p of plan) {
        const k = p.join('|');
        const nr = (brukt.get(k) ?? 0) + 1;
        brukt.set(k, nr);
        if (p.length === 2) {
            if (g.antall(p[1], p[0]) >= nr) continue;
            const tomt = g.s.byer[p[1]].tomter.indexOf(null);
            if (tomt < 0) continue;
            g.bygg(p[1], tomt, p[0]);
            return;
        }
        const [hva, a, b] = p;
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

const uten = (f: (p: Grep) => boolean) => PLAN.filter((p) => !f(p));

export const SILD_ROBOTER: SildRobot[] = [
    { navn: 'planlegger', takt: 2, gjor: (g) => folg(g, PLAN) },
    { navn: 'treg', takt: 14, gjor: (g) => folg(g, PLAN) },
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
                PLAN.map((p) => (p[0] === 'salteri' ? ['salteri', 'lubeck'] : p) as Grep)
            ),
    },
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

/** Feil i regnskapet: varer eller penger som ikke kan stemme. */
export function sildFeil(g: Sild): string | null {
    if (!Number.isFinite(g.s.mark) || g.s.mark < 0) return `mark ${g.s.mark}`;
    for (const b of g.byer)
        for (const v of SILDVARER)
            if (!(b.lager[v] >= 0) || b.lager[v] > g.plass(b.id))
                return `${b.id} har ${b.lager[v]} ${v}`;
    for (const b of g.byer)
        for (const t of b.tomter)
            if (t && !BYGG[t.slag].byer.includes(b.id)) return `${t.slag} i ${b.id}`;
    return null;
}
