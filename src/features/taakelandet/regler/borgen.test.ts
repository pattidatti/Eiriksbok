import { describe, expect, it } from 'vitest';
import { Hoyder, TRINN } from './flater';
import { bakke } from './kart';
import {
    KLOSS,
    RUTE,
    STEG,
    erTrapp,
    formene,
    grunnmurer,
    opptatt,
    pakkOpp,
    plass,
    x0,
    z0,
    type Kloss,
} from './klosser';
import { naboene, type Nabo } from './naboer';

const KROPP = 0.35,
    HODE = 1.7,
    [stua, borgen] = naboene();
const verden = (n: Nabo) => {
    const l = pakkOpp(n.klosser),
        h = new Hoyder();
    h.sett('teig:prove', formene(n, l));
    const golv = (x: number, z: number, y: number) =>
        Math.max(bakke(x, z), h.stotte(x, z, y + TRINN) ?? -1e9);
    return { l, h, golv };
};
/** Går rett fram i små steg, slik kroppen gjør, og stopper der den blir stoppet. */
const gaa = (
    v: ReturnType<typeof verden>,
    p: { x: number; y: number; z: number },
    til: { x: number; z: number },
    ser?: (p: { x: number; y: number; z: number }) => void
) => {
    for (let n = 0; n < 900; n++) {
        const dx = til.x - p.x,
            dz = til.z - p.z,
            d = Math.hypot(dx, dz);
        if (d < 0.12) return true;
        const q = { x: p.x + (dx / d) * 0.1, z: p.z + (dz / d) * 0.1 };
        v.h.skyvUt(q, KROPP, p.y);
        if (Math.hypot(q.x - p.x, q.z - p.z) < 0.004) return false;
        p.x = q.x;
        p.z = q.z;
        p.y = v.golv(p.x, p.z, p.y);
        ser?.(p);
    }
    return false;
};
/** Det du ser av en vegg: bunn, topp, og om det er en åpning i den. */
type Synlig = {
    navn: string;
    x: number;
    z: number;
    r: number;
    y0: number;
    y1: number;
    dor: boolean;
};
const synlige = (n: Nabo, l: Kloss[]): Synlig[] => [
    ...l
        .filter((k) => KLOSS[k.t].sort === 'kant')
        .map((k) => {
            const p = plass(n, k);
            return {
                ...p,
                navn: `${k.t} ${k.i},${k.j},${k.r}`,
                y0: p.y,
                y1: p.y + KLOSS[k.t].hoy * STEG,
                dor: k.t.includes('dor'),
            };
        }),
    ...grunnmurer(n, l).map((g) => ({
        ...g,
        navn: 'grunnmur',
        y0: g.y - g.ned,
        y1: g.y,
        dor: false,
    })),
];

describe('murene i Bjørkestua og Ravneborg', () => {
    for (const n of [stua, borgen])
        it(`${n.navn}: ingen går gjennom en vegg de ser`, () => {
            const v = verden(n),
                feil: string[] = [];
            let prover = 0;
            for (const m of synlige(n, v.l)) {
                const c = Math.cos(m.r),
                    s = Math.sin(m.r);
                for (const side of [1, -1])
                    for (const u of [-1.3, -0.95, -0.4, 0, 0.4, 0.95, 1.3])
                        for (const fra of [m.y0 - 3, m.y0, m.y0 + 1]) {
                            if (m.dor && Math.abs(u) < 0.9) continue;
                            const x = m.x + c * u + s * side * 1.2,
                                z = m.z - s * u + c * side * 1.2,
                                p = { x, y: v.golv(x, z, fra), z };
                            // Inni grunnmuren kommer ingen, så der begynner vi ikke.
                            if (v.h.inni(x, p.y + 0.3, z)) continue;
                            v.h.skyvUt(p, KROPP, p.y);
                            const b = (q: { x: number; z: number }) =>
                                    (q.x - m.x) * s + (q.z - m.z) * c,
                                a = (q: { x: number; z: number }) =>
                                    (q.x - m.x) * c - (q.z - m.z) * s;
                            if (b(p) * side < 0.3) continue;
                            prover++;
                            let for_ = b(p);
                            gaa(v, p, { x: x - s * side * 2.4, z: z - c * side * 2.4 }, (q) => {
                                const naa = b(q);
                                // Føttene og hodet må ha gått gjennom det du ser, ikke over eller under.
                                if (
                                    naa * for_ <= 0 &&
                                    Math.abs(a(q)) < 1.45 &&
                                    q.y < m.y1 - TRINN &&
                                    q.y + HODE > m.y0 + 0.2 &&
                                    !(m.dor && Math.abs(a(q)) < 0.75)
                                )
                                    feil.push(`${m.navn} fra ${q.y.toFixed(1)}`);
                                for_ = naa;
                            });
                        }
            }
            expect([...new Set(feil)]).toEqual([]);
            expect(prover).toBeGreaterThan(500);
        });
    it('ingen går inn i en trapp fra siden', () => {
        const v = verden(borgen);
        for (const k of v.l.filter((q) => erTrapp(q.t)))
            for (const side of [1, -1]) {
                const p = plass(borgen, k),
                    // Midt på den øverste halvdelen, der trappa er høyere enn et steg.
                    x = p.x + Math.sin(p.r) * 0.8 + Math.cos(p.r) * side * 2.4,
                    z = p.z + Math.cos(p.r) * 0.8 - Math.sin(p.r) * side * 2.4,
                    q = { x, y: v.golv(x, z, p.y), z };
                if (Math.abs(q.y - p.y) > 0.5) continue;
                gaa(v, q, { x: p.x + Math.sin(p.r) * 0.8, z: p.z + Math.cos(p.r) * 0.8 });
                expect(Math.hypot(q.x - p.x, q.z - p.z)).toBeGreaterThan(1.5);
            }
    });
    it('ingen klosser står oppå hverandre', () => {
        for (const n of [stua, borgen]) {
            const l = pakkOpp(n.klosser);
            l.forEach((k, i) => expect(opptatt(l.slice(0, i), k), JSON.stringify(k)).toBe(false));
        }
    });
});
describe('veiene i Ravneborg', () => {
    const v = verden(borgen),
        P = (i: number, j: number) => ({ x: x0(borgen) + i * RUTE, z: z0(borgen) + j * RUTE }),
        /** Går fra punkt til punkt, og svarer med hvor høyt over borggården du havner. */
        tur = (...l: [number, number][]) => {
            const p = { ...P(...l[0]), y: 0 };
            p.y = v.golv(p.x, p.z, 33.5);
            for (const q of l.slice(1)) expect(gaa(v, p, P(...q)), `til ${q}`).toBe(true);
            return p.y - BUNN;
        },
        BUNN = 33.5,
        INN: [number, number][] = [
            [5.5, 14],
            [5.5, 10],
        ];
    it('borggården er flat', () => {
        for (let i = 0.2; i < 12; i++)
            for (let j = 0.2; j < 12; j++) {
                const { x, z } = P(i, j);
                expect(bakke(x, z)).toBeCloseTo(33.3, 1);
            }
    });
    it('gjennom begge portene og inn i hovedtårnet', () => {
        expect(tur(...INN, [5.5, 5.4])).toBeCloseTo(0);
        expect(tur([6.5, 14], [6.5, 5.4])).toBeCloseTo(0);
    });
    it('opp trappa fra borggården, rundt hele muren, og til topps i tårnet', () => {
        const opp: [number, number][] = [...INN, [3, 8.8], [2.6, 6.4], [1.5, 6.5], [1.5, 8.5]];
        expect(tur(...opp, [0.5, 8.5])).toBeCloseTo(3);
        expect(tur(...opp, [1.5, 10.6])).toBeCloseTo(6);
        // Rundt: vest, nord, øst, sør og gjennom porthuset.
        expect(
            tur(
                ...opp,
                [0.5, 8.5],
                [0.5, 1.5],
                [1.5, 0.5],
                [10.5, 0.5],
                [11.5, 1.5],
                [11.5, 10.5],
                [10.5, 11.5],
                [1.5, 11.5],
                [0.5, 10.5],
                [0.5, 8.5]
            )
        ).toBeCloseTo(3);
    });
    it('opp begge trappene i hovedtårnet', () => {
        const forste: [number, number][] = [...INN, [5.5, 5.4], [7, 5.4], [7, 2.5], [4.5, 2.5]];
        expect(tur(...forste)).toBeCloseTo(3);
        expect(tur(...forste, [4.5, 3.5], [7.5, 3.4], [7.5, 5.5])).toBeCloseTo(6);
    });
    it('inn i rommene nederst i alle fire tårnene', () => {
        for (const [i, j, k] of [
            [2.8, 1.5, 1.4],
            [9.2, 1.5, 10.6],
            [2.8, 10.5, 1.4],
            [9.2, 10.5, 10.6],
        ])
            expect(tur([i, j], [k, j])).toBeCloseTo(0);
    });
});
