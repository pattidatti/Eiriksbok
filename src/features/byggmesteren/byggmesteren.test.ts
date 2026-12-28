// Balansen i Byggmesteren. Robotene bygger slik en elev gjør: de peker omtrent riktig, og grepet
// fester. Dumt skal rase, klokt skal stå, også når eleven bommer litt.

import { describe, expect, it, vi } from 'vitest';
import { BRETT, type Brett } from './brett';
import { brukt, endre, fest, nesteId, paaForbudt, rettOpp, rundBue, TYKKELSER } from './bygg';
import { dom } from './dom';
import { lagSim, steg, type Sim } from './sim';
import type { Del, Punkt } from './typer';

vi.setConfig({ testTimeout: 60_000 });

const [ELVA, HALLEN, KIRKA] = BRETT;

interface Grep {
    fra: [number, number];
    til: [number, number];
    bue?: number;
    t: number;
}
interface Plan {
    grep: Grep[];
    vegg?: number;
}

/** Fast «tilfeldighet», så bommen er lik hver gang. */
const slump = (froe: number) => () => {
    froe = (froe * 1103515245 + 12345) % 2147483648;
    return froe / 1073741824 - 1;
};

/** Bygger med de samme funksjonene som skjermen bruker. `bom` er hvor mange meter hånda bommer. */
const bygg = (brett: Brett, plan: Plan, bom = 0, froe = 1): Del[] => {
    const r = slump(froe);
    const pek = ([x, y]: [number, number]): Punkt => ({ x: x + bom * r(), y: y + bom * r() });
    let deler = brett.vegger;
    if (plan.vegg) deler = endre(deler, { ...deler[0], t: plan.vegg }, true);
    for (const g of plan.grep) {
        const a = fest(pek(g.fra), brett, deler);
        const b = fest(pek(g.til), brett, deler);
        const ny = rettOpp({ id: nesteId(deler), a, b, bue: 0, t: g.t });
        deler = endre(deler, { ...ny, bue: rundBue(ny, (g.bue ?? 0) + bom * r()) }, brett.speil);
    }
    return deler;
};

const prov = (brett: Brett, deler: Del[]): Sim => {
    const s = lagSim({ ...brett, deler });
    while (!s.ferdig) steg(s);
    return s;
};

/** Skyver endene litt etter at de har festet seg, så flatene ikke lenger passer helt. */
const ristet = (deler: Del[], m: number, froe: number) => {
    const r = slump(froe);
    return deler.map((d) =>
        d.fast
            ? d
            : {
                  ...d,
                  a: { x: d.a.x + m * r(), y: d.a.y + (d.a.y > 0 ? m * r() : 0) },
                  b: { x: d.b.x + m * r(), y: d.b.y + (d.b.y > 0 ? m * r() : 0) },
              }
    );
};

const spill = (brett: Brett, plan: Plan, bom = 0, froe = 1, rist = 0) => {
    const deler = ristet(bygg(brett, plan, bom, froe), rist, froe);
    const s = prov(brett, deler);
    const d = dom(s, brett);
    const stein = brukt(deler);
    if (process.env.VIS) {
        process.stderr.write(
            `${brett.navn} ${JSON.stringify(plan)} bom ${bom}/${froe}: ${d.klart ? 'STÅR' : 'raser'} ` +
                `stein ${stein.toFixed(1)}/${brett.stein} t ${s.tid.toFixed(1)} «${d.tekst}»\n`
        );
    }
    return { ...d, stein, deler, s };
};

const PLANER: { brett: Brett; dumt: [string, Plan, RegExp][]; klokt: [string, Plan][] }[] = [
    {
        brett: ELVA,
        dumt: [
            ['rett bjelke', { grep: [{ fra: [-4.5, 0], til: [4.5, 0], t: 0.6 }] }, /strekk/],
            ['tykk, rett bjelke', { grep: [{ fra: [-4.5, 0], til: [4.5, 0], t: 0.8 }] }, /strekk/],
            [
                'høy og tynn bue',
                { grep: [{ fra: [-4.5, 0], til: [4.5, 0], bue: 4, t: 0.4 }] },
                /Oksen/,
            ],
            ['halv bru', { grep: [{ fra: [-4.5, 0], til: [0, 1.5], t: 0.6 }] }, /løst/],
        ],
        klokt: [
            ['bue', { grep: [{ fra: [-4.5, 0], til: [4.5, 0], bue: 2, t: 0.6 }] }],
            ['lav bue', { grep: [{ fra: [-4.5, 0], til: [4.5, 0], bue: 1.2, t: 0.6 }] }],
            [
                'spissbue i to deler',
                {
                    grep: [
                        { fra: [-4.5, 0], til: [0, 2.5], bue: 0.4, t: 0.6 },
                        { fra: [0, 2.5], til: [4.5, 0], bue: 0.4, t: 0.6 },
                    ],
                },
            ],
        ],
    },
    {
        brett: HALLEN,
        dumt: [
            ['rett bjelke', { grep: [{ fra: [-3.4, 5], til: [3.4, 5], t: 0.6 }] }, /strekk/],
            ['lav bue', { grep: [{ fra: [-3.4, 5], til: [3.4, 5], bue: 1.5, t: 0.6 }] }, /utover/],
            ['høy bue', { grep: [{ fra: [-3.4, 5], til: [3.4, 5], bue: 3, t: 0.6 }] }, /utover/],
            [
                'lave pilarer',
                {
                    grep: [
                        { fra: [-3.4, 5], til: [3.4, 5], bue: 2, t: 0.6 },
                        { fra: [4.3, 0], til: [4.3, 2], t: 0.8 },
                    ],
                },
                /utover/,
            ],
        ],
        klokt: [
            [
                'strebepilarer',
                {
                    grep: [
                        { fra: [-3.4, 5], til: [3.4, 5], bue: 2.5, t: 0.4 },
                        { fra: [4.4, 0], til: [4.4, 4.5], t: 1.2 },
                    ],
                },
            ],
            [
                'skråstøtter',
                {
                    grep: [
                        { fra: [-3.4, 5], til: [3.4, 5], bue: 2.5, t: 0.6 },
                        { fra: [7, 0], til: [3.8, 4.5], bue: 0.4, t: 0.6 },
                    ],
                },
            ],
            [
                'tykke murer',
                { vegg: 1.6, grep: [{ fra: [-3.4, 5], til: [3.4, 5], bue: 2.5, t: 0.4 }] },
            ],
        ],
    },
    {
        brett: KIRKA,
        dumt: [
            ['rett bjelke', { grep: [{ fra: [-4.9, 10], til: [4.9, 10], t: 0.6 }] }, /strekk/],
            ['bare bue', { grep: [{ fra: [-4.9, 10], til: [4.9, 10], bue: 4, t: 0.4 }] }, /utover/],
            [
                'litt tykkere vegger',
                { vegg: 1.2, grep: [{ fra: [-4.9, 10], til: [4.9, 10], bue: 4, t: 0.4 }] },
                /utover/,
            ],
            [
                'pilarer som er for lave',
                {
                    grep: [
                        { fra: [-4.9, 10], til: [4.9, 10], bue: 4, t: 0.4 },
                        { fra: [5.9, 0], til: [5.9, 6], t: 1.2 },
                    ],
                },
                /utover/,
            ],
        ],
        klokt: [
            [
                'pilar og strebebue',
                {
                    grep: [
                        { fra: [-4.9, 10], til: [4.9, 10], bue: 5, t: 0.4 },
                        { fra: [8.5, 0], til: [8.5, 3], t: 1.2 },
                        { fra: [8.5, 3], til: [5.3, 9.5], bue: 0.4, t: 0.6 },
                    ],
                },
            ],
            [
                'strebebue rett i bakken',
                {
                    grep: [
                        { fra: [-4.9, 10], til: [4.9, 10], bue: 4, t: 0.4 },
                        { fra: [9, 0], til: [5.3, 9], bue: 0.7, t: 0.6 },
                    ],
                },
            ],
        ],
    },
];

for (const { brett, dumt, klokt } of PLANER) {
    describe(brett.navn, () => {
        for (const [navn, plan, grunn] of dumt) {
            it(`dumt raser: ${navn}`, () => {
                const r = spill(brett, plan);
                expect(r.klart).toBe(false);
                expect(r.s.ras).not.toBeNull();
                expect(r.tekst).toMatch(grunn);
                expect(r.sted).toBeDefined();
                // Det skal være fysikken som stopper eleven, ikke steinmengden.
                expect(r.stein).toBeLessThanOrEqual(brett.stein);
            });
        }
        for (const [navn, plan] of klokt) {
            it(`klokt står: ${navn}`, () => {
                const r = spill(brett, plan);
                expect(r.tekst).toBe(brett.klart);
                expect(r.stein).toBeLessThanOrEqual(brett.stein);
                expect(r.deler.some((d) => paaForbudt(d, brett))).toBe(false);
            });
            it(`tåler at hånda bommer: ${navn}`, () => {
                const froe = [1, 2, 3, 4, 5, 6, 7, 8];
                const staar = froe.filter((f) => spill(brett, plan, 0.2, f).klart);
                expect(staar).toEqual(froe);
            });
            it(`tåler skjeve fester: ${navn}`, () => {
                const froe = [1, 2, 3, 4, 5, 6, 7, 8];
                expect(froe.filter((f) => spill(brett, plan, 0, f, 0.05).klart)).toEqual(froe);
            });
        }
    });
}

describe('regelen bak brettene', () => {
    it('uten sidestøtte raser alle buer i Hallen, uansett høyde', () => {
        for (const bue of [1, 2, 3, 4, 5]) {
            for (const t of [0.4, 0.6, 0.8]) {
                const r = spill(HALLEN, { grep: [{ fra: [-3.4, 5], til: [3.4, 5], bue, t }] });
                expect(r.klart, `${bue}/${t}`).toBe(false);
            }
        }
    });

    it('i Kirka er det ikke stein nok til å løse det med tykke vegger', () => {
        for (const vegg of [1.2, 1.6, 2, 2.4]) {
            for (const bue of [2, 3, 4, 5, 6, 7, 8]) {
                const r = spill(KIRKA, {
                    vegg,
                    grep: [{ fra: [-4.9, 10], til: [4.9, 10], bue, t: 0.4 }],
                });
                expect(r.klart && r.stein <= KIRKA.stein, `${vegg}/${bue}`).toBe(false);
            }
        }
    });

    it('en kort bjelke holder, en lang sprekker', () => {
        const brett = (halv: number): Brett => ({
            ...ELVA,
            laster: [],
            bakke: ELVA.bakke.map((p) =>
                p.map((q) => ({ ...q, x: q.x - Math.sign(q.x) * (4 - halv) }))
            ),
        });
        const bjelke = (halv: number) =>
            prov(brett(halv), [
                { id: 1, a: { x: -halv - 0.4, y: 0 }, b: { x: halv + 0.4, y: 0 }, bue: 0, t: 0.6 },
            ]).ras;
        expect(bjelke(1)).toBeNull();
        expect(bjelke(3)).not.toBeNull();
    });
});

describe('simuleringen', () => {
    it('gir nøyaktig samme resultat hver gang', () => {
        for (const plan of [PLANER[1].dumt[1][1], PLANER[2].klokt[0][1]]) {
            const brett = plan === PLANER[1].dumt[1][1] ? HALLEN : KIRKA;
            const spor = () =>
                JSON.stringify(spill(brett, plan).s.klosser.map((k) => [k.x, k.y, k.v]));
            expect(spor()).toBe(spor());
        }
    });

    it('ingen steiner sprenger ut i lufta når det raser', () => {
        const s = lagSim({ ...KIRKA, deler: bygg(KIRKA, PLANER[2].dumt[3][1]) });
        let fart = 0;
        while (!s.ferdig) {
            steg(s);
            fart = Math.max(fart, s.uroe);
            for (const k of s.klosser) expect(k.y - k.y0).toBeLessThan(0.6);
        }
        // Fritt fall fra toppen av kirka gir omtrent 17 m/s.
        expect(fart).toBeLessThan(22);
    });

    it('vekten kommer ned i bakken når alt er i ro', () => {
        const s = prov(HALLEN, bygg(HALLEN, PLANER[1].klokt[0][1]));
        const vekt = s.klosser.reduce((v, k) => v + (k.del < 0 ? 0 : k.masse * 9.81), 0);
        const baaret = s.fuger
            .filter((f) => f.slag === 'ende' && s.klosser[f.b].del < 0)
            .reduce((v, f) => v + f.fjaerer.reduce((k, j) => k + j.kraft, 0), 0);
        expect(baaret / vekt).toBeGreaterThan(0.97);
        expect(baaret / vekt).toBeLessThan(1.03);
    });
});

describe('grepene', () => {
    it('en vegg som blir tykkere, tar med seg pilaren og buen utenfor', () => {
        let deler = bygg(HALLEN, {
            grep: [
                { fra: [4.4, 0], til: [4.4, 3], t: 0.8 },
                { fra: [7, 0], til: [3.8, 4.5], t: 0.6 },
            ],
        });
        deler = endre(deler, { ...deler[0], t: TYKKELSER[4] }, true);
        const pilar = deler[2];
        expect(Math.abs(pilar.a.x)).toBeCloseTo(3 + 1.6 + 0.4);
        const stotte = deler[4];
        expect(Math.max(...[stotte.a, stotte.b].map((p) => p.y))).toBeCloseTo(4.5, 1);
        expect(Math.min(Math.abs(stotte.a.x), Math.abs(stotte.b.x))).toBeCloseTo(4.6);
        // Den andre siden er lik.
        expect(deler[3].a.x).toBeCloseTo(-pilar.a.x);
    });

    it('det er ikke lov å bygge i elva eller midt i rommet', () => {
        const del = (a: Punkt, b: Punkt): Del => ({ id: 9, a, b, bue: 0, t: 0.6 });
        expect(paaForbudt(del({ x: 0, y: -3 }, { x: 0, y: 1 }), ELVA)).toBe(true);
        expect(paaForbudt(del({ x: 0, y: 0 }, { x: 0, y: 5 }), HALLEN)).toBe(true);
        expect(paaForbudt(del({ x: -3.4, y: 5 }, { x: 3.4, y: 5 }), HALLEN)).toBe(false);
    });
});
