// Navnene: alle som gjør noe, heter noe, alle steder i byen kan finnes og velges, og ingen navn på kartet
// ligger oppå hverandre.

import * as T from 'three';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { SKILTTEGN, skiltadresse } from './drakt/skilttegn';
import { bystedene, iByen, sjekkFramme, velgSted } from './finnfram';
import { STEDNAVN } from './kart/byplan';
import {
    bokstavene,
    dekket,
    landeplass,
    ledig,
    spre,
    stedsplass,
    type Boks,
} from './kart/navneplass';
import {
    ANDRE_NAVN,
    BARNA,
    BYSTEDER,
    FASTE_NAVN,
    HJELPERE,
    YRKE,
    enSom,
    hvemEr,
    hvemStaar,
} from './regler/byfolk';
import { GARDER } from './regler/gardene';
import { BYRADIUS, LAND, STED } from './regler/kart';
import { forbiMuren } from './regler/pilvei';
import { By } from './scene/by';
import { GRUNN, grunnen, holdInne, ledigLinje, type Boks as Lappboks } from './scene/navnelapper';
import { ROLLER } from './scene/roller';
import { formene } from './scene/skilt';
import type { Spill } from './spill';

vi.mock('./lyd', () => ({ lyd: () => {} }));
// Byen bygges på ordentlig, men uten bildene som trenger en nettleser.
vi.mock('./scene/tegninger', async (hent) => ({
    ...(await hent<object>()),
    bladark: () => new T.Texture(),
    stoyark: () => new T.Texture(),
}));

describe('navnene på folk', () => {
    it('gir alle som har et sted i byen, et navn og noe de gjør', () => {
        for (const q of BYSTEDER) {
            expect(hvemEr(q.rolle)?.navn, q.rolle).toBeTruthy();
            expect(hvemEr(q.rolle)?.rolle, q.rolle).toBeTruthy();
            // De samme rollene finnes i landsbyene. Der heter de noe annet.
            if (q.rolle in ROLLER) expect(YRKE[q.rolle], q.rolle).toBeTruthy();
        }
    });
    it('gir de fjorten som går rundt i byen, hvert sitt navn', () => {
        for (const hode of ['kort', 'fletter', 'skjegg'])
            expect(
                new Set(Array.from({ length: 14 }, (_, i) => enSom(hode, i * 7 + 2).navn)).size
            ).toBe(14);
    });
    it('lar ingen hete det samme som en av dem i byen', () => {
        const faste = [
            ...FASTE_NAVN,
            ...BARNA,
            ...Object.values(HJELPERE).map((q) => q.navn),
            // De på øya og på Utkikken.
            ...['Tora', 'Ask', 'Runa', 'Nils', 'Sverre', 'Vilja', 'Falk'],
        ];
        expect(new Set(faste).size).toBe(faste.length);
        expect(ANDRE_NAVN.filter((n) => faste.includes(n))).toEqual([]);
        expect(new Set(ANDRE_NAVN).size).toBe(ANDRE_NAVN.length);
    });
    it('gir samme person samme navn hver gang', () => {
        expect(enSom('kort', 41, 'Vert')).toEqual(enSom('kort', 41, 'Vert'));
        for (let n = 0; n < 60; n++) expect(ANDRE_NAVN).toContain(enSom('hale', n * 13.7).navn);
    });
});

describe('lappene på skjermen', () => {
    const lapp = (x: number, y: number): Lappboks => [x, y, 40, 30];
    it('legger seg over en lapp som alt står der', () => {
        expect(ledigLinje(lapp(100, 100), [], 0)).toBe(0);
        expect(ledigLinje(lapp(110, 100), [lapp(100, 100)], 0)).toBe(1);
        expect(ledigLinje(lapp(300, 100), [lapp(100, 100)], 0)).toBe(0);
    });
    it('holder hele navnet i bildet, og glir jevnt ut med stedet', () => {
        expect(holdInne(200, 40, 400)).toBe(200);
        expect(holdInne(395, 40, 400)).toBe(354);
        expect(holdInne(2, 40, 400)).toBe(46);
        for (let x = -60; x < 460; x++)
            expect(Math.abs(holdInne(x + 1, 40, 400) - holdInne(x, 40, 400))).toBeLessThanOrEqual(
                1
            );
    });
    it('gir opp når det er fullt, og spretter ikke ned igjen med en gang', () => {
        const fullt = [0, 1, 2].map((n) => lapp(100, 100 - n * 33));
        expect(ledigLinje(lapp(100, 100), fullt, 0)).toBe(-1);
        // Så vidt ledig nede er ikke nok når lappen alt står en linje opp.
        expect(ledigLinje(lapp(100, 100), [lapp(100, 134)], 0)).toBe(0);
        expect(ledigLinje(lapp(100, 100), [lapp(100, 134)], 1)).toBe(1);
    });
});

describe('stedene i byen', () => {
    let by: By;
    beforeAll(() => {
        by = new By(new T.Object3D());
    });
    it('har et navn på alle som står ved et arbeid', () => {
        for (const a of by.arbeid)
            expect(hvemStaar(a.hvem ?? a.rolle ?? '')?.navn, a.slag).toBeTruthy();
    });
    it('har skilt, tegning og en som jobber der, og alt er samme sted', () => {
        for (const q of BYSTEDER) {
            const her = by.brukssted(q.id),
                skilt = by.skilt.find((k) => k.id === q.id),
                folk = by.arbeid.find((a) => (a.hvem ?? a.rolle) === q.rolle);
            expect(her, q.id).toBeTruthy();
            expect(skilt, q.id).toBeTruthy();
            expect(folk, q.id).toBeTruthy();
            expect(Math.hypot(her!.x - skilt!.x, her!.z - skilt!.z), q.id).toBeLessThan(8);
            expect(Math.hypot(her!.x - folk!.x, her!.z - folk!.z), q.id).toBeLessThan(9);
            // Skiltet vender mot torget.
            const inn = Math.atan2(-skilt!.x, -skilt!.z);
            expect(Math.cos(inn - skilt!.r), q.id).toBeGreaterThan(0.9);
            expect(SKILTTEGN[q.skilt].flatMap(([v]) => formene(v)).length).toBeGreaterThan(0);
            expect(skiltadresse(`skilt:${q.id}`)).toContain('svg');
        }
    });
    it('kan velges, og pila er ferdig når du er framme', () => {
        const s = {
            by,
            jeg: { x: 0, z: 0 },
            samfunn: { merke: null },
            tavle: { si: () => {}, endret: () => {} },
        } as unknown as Spill;
        expect(iByen(s)).toBe(true);
        expect(bystedene(s).map((q) => q.id)).toEqual(BYSTEDER.map((q) => q.id));
        for (const q of bystedene(s)) {
            expect(velgSted(s, q.id), q.id).toBe(true);
            expect(s.samfunn.merke).toMatchObject({ id: q.id, navn: q.navn, x: q.x, z: q.z });
            sjekkFramme(s);
            expect(s.samfunn.merke).not.toBeNull();
            Object.assign(s.jeg, { x: q.x + 2, z: q.z });
            sjekkFramme(s);
            expect(s.samfunn.merke).toBeNull();
            Object.assign(s.jeg, { x: 0, z: 0 });
        }
        // Velger du det samme to ganger, er pila borte.
        velgSted(s, 'smie');
        expect(velgSted(s, 'smie')).toBe(false);
        expect(s.samfunn.merke).toBeNull();
    });
    it('har plass til alle navnene på kartet, også på en smal telefon', () => {
        for (const [bredde, st, R] of [
            [370, 14, 14],
            [700, 14, 14],
            [1080, 16, 18],
        ]) {
            const m = 66 / bredde,
                l = spre(
                    by.skilt.map((k) => ({
                        id: k.id,
                        x: k.x / m,
                        y: k.z / m,
                        b: Math.max(
                            R,
                            BYSTEDER.find((q) => q.id === k.id)!.navn.length * st * 0.24
                        ),
                        h: R + st / 2 + 1,
                    })),
                    [-1e6, -1e6, 1e6, 1e6]
                );
            expect(m).toBeLessThan(STEDNAVN);
            l.forEach((p, i) =>
                l.slice(i + 1).forEach((q) => {
                    const oppaa =
                        Math.abs(p.x - q.x) < p.b + q.b && Math.abs(p.y - q.y) < p.h + q.h;
                    expect(oppaa, `${p.id} og ${q.id} på ${bredde}`).toBe(false);
                })
            );
            // Ingen havner langt fra der de hører til.
            l.forEach((p) => {
                const k = by.skilt.find((q) => q.id === p.id)!;
                expect(Math.hypot(p.x - k.x / m, p.y - k.z / m), p.id).toBeLessThan(75);
            });
        }
    });
});

describe('navnene på kartet', () => {
    /** Omtrent så brede er bokstavene i skrifta på kartet. */
    const bredde = (t: string, st: number) => t.length * st * 0.46;
    const legg = (m: number, bred: number, hoy: number, midt: { x: number; z: number }) => {
        const X = (x: number) => (x - midt.x) / m + bred / 2,
            Y = (z: number) => (z - midt.z) / m + hoy / 2,
            steder = [
                ...STED.map((q) => ({ ...q, s: q.i ? 0.95 : 1.25, pri: q.i ? 3 : 1 })),
                ...GARDER.map((q) => ({ ...q, s: 0.85, pri: 4 })),
            ]
                .map((q) => ({ navn: q.navn, x: X(q.x), y: Y(q.z), s: q.s, pri: q.pri }))
                .filter((q) => q.x > -60 && q.x < bred + 60 && q.y > -60 && q.y < hoy + 60),
            tegninger = steder.map((q): Boks => [
                q.x - 20 * q.s,
                q.y - 38 * q.s,
                q.x + 20 * q.s,
                q.y + 2,
            ]),
            st = Math.max(17, Math.min(50, 205 / m ** 0.86)),
            land: Boks[] = [],
            navn: { navn: string; boks: Boks }[] = [];
        for (const [l, x, z, vri, bue] of [
            ['dal', -250, -780, 0.05, 0.34],
            ['fjell', 250, -2780, 0.03, 0.42],
            ['kyst', 120, 2620, -0.05, -0.4],
        ] as const) {
            const br = bokstavene(
                    [...LAND[l].navn].map((c) => bredde(c, st)),
                    st,
                    vri,
                    bue
                ).map((q): Boks => [
                    X(x) + q.x - q.b / 2,
                    Y(z) + q.y - st * 0.42,
                    X(x) + q.x + q.b / 2,
                    Y(z) + q.y + st * 0.42,
                ]),
                opptatt = steder.map((q): Boks => [
                    q.x - Math.max(20, q.navn.length * 4.2),
                    q.y - 38 * q.s,
                    q.x + Math.max(20, q.navn.length * 4.2),
                    q.y + 24,
                ]),
                [dx, dy] = landeplass(br, opptatt, st);
            land.push(...br.map(([a, b, c, d]): Boks => [a + dx, b + dy, c + dx, d + dy]));
        }
        for (const [i, q] of [...steder.entries()].sort((a, b) => a[1].pri - b[1].pri)) {
            const h = q.pri <= 1 ? 20 : 17,
                andre = [
                    ...land,
                    ...tegninger.filter((_, k) => k !== i),
                    ...navn.map((n) => n.boks),
                ],
                boks = stedsplass(
                    { x: q.x, y: q.y, b: bredde(q.navn, h) / 2, h, st: h, s: q.s, pri: q.pri },
                    andre,
                    bred
                );
            if (!boks) continue;
            expect(ledig(andre, boks), `${q.navn} på ${m}`).toBe(true);
            navn.push({ navn: q.navn, boks });
        }
        return { navn, land, tegninger };
    };
    it('ligger ikke oppå hverandre på noe nivå, verken på Chromebook eller telefon', () => {
        for (const [b, h] of [
            [1330, 740],
            [370, 700],
        ])
            for (const m of [1.6, 2.4, 3.2, 4.2, 5, 6.5, 8.5, 12, 18, 26]) {
                const { navn, land } = legg(m, b, h, { x: 0, z: -200 });
                for (const q of navn) expect(dekket(land, q.boks), `${q.navn} på ${m}`).toBe(0);
            }
    });
    it('viser både Eikeli og Dalen, hver for seg', () => {
        for (const m of [3.2, 5, 8.5]) {
            const { navn, land, tegninger } = legg(m, 1330, 740, { x: 0, z: -200 });
            expect(navn.map((q) => q.navn)).toContain('Eikeli');
            for (const b of land) expect(dekket(tegninger, b)).toBe(0);
        }
    });
});

describe('hvilke navn som synes', () => {
    const jobb = { langt: 21 },
        sted = { slag: 'sted' as const, langt: 58 };
    it('viser målet, det du står ved, og de som har noe til deg', () => {
        expect(grunnen(jobb, 40, false, true, 0)).toBe(GRUNN.maal);
        expect(grunnen(jobb, 3, false, false, 1)).toBe(GRUNN.naer);
        expect(grunnen(jobb, 25, true, false, 1)).toBe(GRUNN.merke);
    });
    it('lar resten være borte', () => {
        expect(grunnen(jobb, 16, false, false, 0)).toBe(-1);
        expect(grunnen(sted, 30, false, false, 0.5)).toBe(-1);
        // Bare det ene stedet du ser rett på.
        expect(grunnen(sted, 30, false, false, 0.05)).toBe(GRUNN.ser);
        // En som bare går forbi, har navn når du er helt nær.
        expect(grunnen({ langt: 4.6 }, 4, false, false, 0)).toBe(GRUNN.naer);
        expect(grunnen({ langt: 4.6 }, 7, false, false, 0)).toBe(-1);
    });
});
describe('pila rundt muren', () => {
    const porter = [-1, 1.92, -2.98, 0.09],
        gaa = (x: number, z: number, m: { x: number; z: number }) => {
            const p = { x, z };
            let kryss = 0,
                skritt = 0;
            for (; skritt < 4000; skritt++) {
                const q = forbiMuren(p, m, porter) ?? m,
                    l = Math.hypot(q.x - p.x, q.z - p.z);
                if (Math.hypot(m.x - p.x, m.z - p.z) < 1) break;
                p.x += (q.x - p.x) / Math.max(1, l * 2);
                p.z += (q.z - p.z) / Math.max(1, l * 2);
                const a = Math.atan2(p.x, p.z);
                // I muren, og ikke i en port.
                if (
                    Math.abs(Math.hypot(p.x, p.z) - BYRADIUS) < 1 &&
                    !porter.some((v) => Math.abs(Math.sin((a - v) / 2)) * 2 * BYRADIUS < 4.5)
                )
                    kryss++;
            }
            return { skritt, kryss };
        };
    it('leder deg inn, ut og forbi uten å gå gjennom muren', () => {
        const smia = { x: 26, z: 3 },
            ute = { x: 150, z: 60 };
        for (let i = 0; i < 24; i++)
            for (const r of [64, 90, 300]) {
                const v = (i / 24) * Math.PI * 2,
                    [x, z] = [Math.sin(v) * r, Math.cos(v) * r];
                for (const [a, b] of [
                    [{ x, z }, smia],
                    [smia, { x, z }],
                    ...(r < 200 ? [[{ x, z }, ute]] : []),
                ]) {
                    const q = gaa(a.x, a.z, b);
                    expect(q.skritt, `${i} ${r}`).toBeLessThan(3900);
                    expect(q.kryss, `${i} ${r}`).toBe(0);
                }
            }
    });
});
