// Byggeskolen: hvert brett klares ved å gjøre det hånda viser, og den som overser poenget, klarer
// det ikke. Beskjedene skal være korte nok til å leses på et øyeblikk.

import { describe, expect, it, vi } from 'vitest';
import { ALLE } from './alle';
import type { Brett } from './brett';
import { brukt, endre, fest, heltOver, nesteId, paaForbudt, rettOpp, rundBue } from './bygg';
import { dom } from './dom';
import { avstand, loddrett, paaStreken } from './geometri';
import { bygg, prov, spill, type Plan } from './robot';
import { skyv, steg, lagSim } from './sim';
import { SKOLEN } from './skolen';
import { midtpunkt } from './tegn';
import type { Del, Punkt } from './typer';

vi.setConfig({ testTimeout: 60_000 });

const finn = (id: string) => ALLE.find((b) => b.id === id)!;

/** Gjør draget slik fingeren gjør det: på midten av buen bøyer det, ellers blir det en ny del. */
const dra = (brett: Brett, deler: Del[], { fra, til }: { fra: Punkt; til: Punkt }) => {
    const bue = deler.find((d) => !d.laast && !loddrett(d) && avstand(midtpunkt(d), fra) < 0.5);
    if (bue) {
        const { p, normal } = paaStreken({ ...bue, bue: 0 }, 0.5);
        const h = (til.x - p.x) * normal.x + (til.y - p.y) * normal.y - bue.t / 2;
        return endre(deler, { ...bue, bue: rundBue(bue, h) }, brett.speil);
    }
    const a = fest(fra, brett, deler);
    const b = fest(til, brett, deler);
    const ny = rettOpp({ id: nesteId(deler), a, b, bue: 0, t: brett.t ?? 0.6 });
    return endre(deler, brett.speil ? heltOver(ny) : ny, brett.speil);
};

/** Følger hånda til det ikke er flere steg. Gir dommen for hvert forsøk. */
const foelgHaanda = (brett: Brett, bom = 0) => {
    let deler = brett.start;
    const dommer: boolean[] = [];
    for (let n = 0; n < 10; n++) {
        const naa = brett.steg.find((g) => !g.gjort(deler, dommer.length))!;
        if (naa.vis === 'knapp') {
            dommer.push(dom(prov(brett, deler), brett).klart);
            if (dommer[dommer.length - 1]) break;
        } else {
            const { fra, til } = naa.vis!;
            const foer = deler;
            deler = dra(brett, deler, { fra, til: { x: til.x + bom, y: til.y - bom } });
            expect(deler, naa.tekst).not.toBe(foer);
            expect(naa.gjort(deler, dommer.length), naa.tekst).toBe(true);
        }
    }
    return { deler, dommer };
};

describe('hånda viser veien', () => {
    for (const brett of SKOLEN.filter((b) => b.steg.length)) {
        const feilFoerst = brett.steg.filter((g) => g.vis === 'knapp').length > 1;
        it(`${brett.navn}: ${feilFoerst ? 'raser først, så står det' : 'står'}`, () => {
            for (const bom of [0, 0.2]) {
                const { deler, dommer } = foelgHaanda(brett, bom);
                expect(dommer).toEqual(feilFoerst ? [false, true] : [true]);
                expect(brukt(deler)).toBeLessThanOrEqual(brett.stein);
                expect(deler.some((d) => paaForbudt(d, brett))).toBe(false);
            }
        });
    }
});

describe('den som overser poenget, klarer det ikke', () => {
    const DUMT: [string, string, Plan, RegExp][] = [
        ['soyla', 'ingen søyle', { grep: [] }, /Ingenting holdt/],
        ['soyla', 'skjev søyle', { grep: [{ fra: [1.5, 0], til: [0, 3], t: 0.8 }] }, /./],
        ['bjelken', 'tykkere bjelke', { grep: [{ fra: [-3, 3], til: [3, 3], t: 1.2 }] }, /strekk/],
        ['buen', 'rett bjelke', { grep: [] }, /strekk/],
        ['hoy', 'samme flate bue', { grep: [] }, /ingenting holdt/],
        ['veggen', 'ingen pilar', { grep: [] }, /ingenting holdt/],
        ['veggen', 'lav pilar', { grep: [{ fra: [3.9, 0], til: [3.9, 1.5], t: 1.2 }] }, /for lavt/],
        [
            'tyngden',
            'litt stein på toppen',
            { grep: [{ fra: [3.6, 4], til: [3.6, 5], t: 1.2 }] },
            /tungt nok/,
        ],
        ['strebebuen', 'ingen strebebue', { grep: [] }, /ingenting holdt/],
        [
            'strebebuen',
            'fester for lavt',
            { grep: [{ fra: [7.3, 3], til: [4.3, 4.5], t: 0.6 }] },
            /for lavt/,
        ],
        [
            'naa',
            'bjelke på to søyler',
            {
                grep: [
                    { fra: [3, 0], til: [3, 3], t: 0.8 },
                    { fra: [3, 3], til: [0, 3], t: 0.6 },
                ],
            },
            /strekk/,
        ],
        [
            'naa',
            'bue på tynne vegger',
            {
                grep: [
                    { fra: [3, 0], til: [3, 3], t: 0.8 },
                    { fra: [3, 3], til: [0, 3], bue: 2, t: 0.6 },
                ],
            },
            /ingenting holdt/,
        ],
    ];
    for (const [id, navn, plan, grunn] of DUMT) {
        it(`${id}: ${navn}`, () => {
            const r = spill(finn(id), plan);
            expect(r.klart).toBe(false);
            expect(r.tekst).toMatch(grunn);
        });
    }
});

describe('Nå du!', () => {
    const naa = finn('naa');
    it('har ingen hånd', () => expect(naa.steg).toEqual([]));
    it.each<[string, Plan]>([
        [
            'bue og pilarer',
            {
                grep: [
                    { fra: [3, 0], til: [3, 2.5], t: 0.8 },
                    { fra: [3, 2.5], til: [0, 2.5], bue: 2.5, t: 0.6 },
                    { fra: [4, 0], til: [4, 2.2], t: 1.2 },
                ],
            },
        ],
        ['bue rett fra bakken', { grep: [{ fra: [4, 0], til: [0, 0], bue: 5, t: 0.6 }] }],
        [
            'bue på tykke vegger',
            {
                grep: [
                    { fra: [3.5, 0], til: [3.5, 2.5], t: 2 },
                    { fra: [3.5, 2.5], til: [0, 2.5], bue: 2.5, t: 0.6 },
                ],
            },
        ],
    ])('kan løses på flere måter: %s', (_, plan) => {
        const r = spill(naa, plan);
        expect(r.tekst).toBe(naa.funn);
        expect(r.stein).toBeLessThanOrEqual(naa.stein);
        expect(r.deler.some((d) => paaForbudt(d, naa))).toBe(false);
    });
});

describe('det eleven får se', () => {
    it('en høy bue skyver mindre enn en flat', () => {
        const brett = finn('strebebuen');
        const maks = (bue: number) => {
            const s = lagSim({
                bakke: brett.bakke,
                deler: [{ id: 1, a: { x: -4, y: 0 }, b: { x: 4, y: 0 }, bue, t: 0.6 }],
            });
            while (!s.ferdig) steg(s);
            return Math.max(...skyv(s).map((v) => Math.abs(v.kraft)));
        };
        expect(maks(1)).toBeGreaterThan(1.7 * maks(3));
    });

    it('beskjedene er korte', () => {
        for (const b of ALLE) {
            for (const t of [b.maal, ...b.steg.map((g) => g.tekst)]) {
                expect(t.length, t).toBeLessThanOrEqual(34);
            }
            expect(b.funn.length, b.funn).toBeLessThanOrEqual(80);
        }
    });

    it('svaret kommer kort tid etter at bygget står', () => {
        for (const brett of SKOLEN.filter((b) => b.steg.length)) {
            const s = prov(brett, foelgHaanda(brett).deler);
            expect(s.tid, brett.navn).toBeLessThan(brett.laster ? 4.5 : 4.3);
            // Og det blir stående.
            for (let i = 0; i < 1500; i++) steg(s);
            expect(s.ras, brett.navn).toBeNull();
        }
    });

    it('det som hører til brettet, kan ikke fjernes eller koste stein', () => {
        for (const b of ALLE) expect(brukt(bygg(b, { grep: [] })), b.navn).toBe(0);
    });
});
