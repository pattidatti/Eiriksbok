import { describe, expect, it } from 'vitest';
import {
    AVSATT,
    AVSTIGNING,
    BENKER,
    BOL,
    BORGHILD,
    DRONN,
    FLETTER,
    FLETTESLAG,
    FURUA,
    HANDA,
    HAUGEN,
    KLOE,
    ORE,
    OREHULL,
    PYNT,
    REISESTART,
    ROM,
    ROMTEKST,
    ROPER,
    RYKK,
    SIER,
    SOVER,
    TOTTER,
    TRINN,
    TROMME,
    TVIST,
    VEDEN,
    VOKSET,
    flata,
    iGang,
    kanBegynne,
    reisehoyde,
    reisemaal,
    reisevei,
    rist,
    rykket,
    tilKanten,
    utfor,
    videre,
} from './haug';
import { lagHule, beboere, inne } from './hule';
import { synligOppskrift } from './oppdragsting';
import { HULER, AAPNINGER, TROLLRYGGEN, huletall } from './huler';
import { bakke } from './kart';
import { type Kryp, nyttKryp, stegKryp, tvistenRoper, ungeneRommer } from './kryp';
import { OPPSKRIFTER, TING } from './ting';

const avstand = (a: { x: number; z: number }, b: { x: number; z: number }) =>
    Math.hypot(a.x - b.x, a.z - b.z);
describe('ryggen til trollungen', () => {
    it('har alt du skal bruke, på steder du kan gå', () => {
        const alt = [
            ...FLETTER,
            ...BOL,
            ...TOTTER,
            ...VOKSET,
            ...BENKER,
            VEDEN,
            AVSTIGNING,
            OREHULL,
            HANDA,
            AVSATT,
        ];
        for (const p of alt) expect(tilKanten(p.x, p.z), JSON.stringify(p)).toBeLessThan(0);
    });
    it('har ingenting i veien for det du skal bruke', () => {
        for (const p of [...TOTTER, ...BOL, ...VOKSET])
            for (const q of PYNT)
                expect(avstand(p, q), `${q.slag} ${p.x},${p.z}`).toBeGreaterThan(q.r + 0.5);
    });
    it('gir hånda plass, så du rekker å løpe unna alle bolene', () => {
        for (const p of BOL) {
            const unna = Array.from({ length: 24 }, (_, i) => ({
                x: p.x + Math.sin(i / 3.82) * (KLOE.r + 1),
                z: p.z + Math.cos(i / 3.82) * (KLOE.r + 1),
            })).filter((q) => tilKanten(q.x, q.z) < -0.5);
            expect(unna.length).toBeGreaterThan(5);
        }
        // Du løper rundt seks meter i sekundet.
        expect(KLOE.tid * 6).toBeGreaterThan(KLOE.r + 4);
    });
    it('gir nok hår og voks til alt du må lage', () => {
        const trengs = (t: string) =>
            ['kloepinne', 'oerepropp'].reduce(
                (a, id) =>
                    a +
                    (OPPSKRIFTER.find((o) => o.id === id)!.inn.find(([q]) => q === t)?.[1] ?? 0),
                0
            );
        expect(FLETTER.length).toBeGreaterThanOrEqual(trengs('trollhaar'));
        expect(VOKSET.length).toBeGreaterThanOrEqual(trengs('oerevoks'));
        expect(FLETTESLAG).toBeLessThan(5);
    });
    it('viser oppskriftene først når du trenger dem', () => {
        for (const id of ['gripekrok', 'kloepinne', 'oerepropp', 'tauHaar']) {
            expect(
                OPPSKRIFTER.some((o) => o.id === id),
                id
            ).toBe(true);
            expect(synligOppskrift({ gjort: {} }, id)).toBe(false);
        }
        expect(synligOppskrift({ gjort: { haug: TRINN.opp } }, 'gripekrok')).toBe(true);
        expect(synligOppskrift({ gjort: { haug: TRINN.ferdig } }, 'kloepinne')).toBe(true);
        expect(synligOppskrift({ gjort: {} }, 'tau')).toBe(true);
        expect(TING.gripekrok).toBeTruthy();
    });
});
describe('turen gjennom landet', () => {
    it('går bare framover, og aldri nede i bakken', () => {
        let sist = REISESTART - 1;
        for (let i = 1; i <= 6; i++) {
            expect(reisemaal(i)).toBeGreaterThan(sist);
            sist = reisemaal(i);
        }
        for (let z = REISESTART; z <= reisemaal(6); z += 6) {
            const over = reisehoyde(z) - bakke(reisevei(z), z);
            expect(over, `z ${z}`).toBeGreaterThan(12);
            expect(Math.abs(reisehoyde(z + 1) - reisehoyde(z)), `z ${z}`).toBeLessThan(1.8);
        }
    });
    it('nyser likt for alle, og sender dem ved kanten utfor', () => {
        const a = rykket(1000);
        expect(rykket(1000)).toEqual(a);
        expect(a.om).toBeLessThanOrEqual(RYKK.hvert);
        expect(rykket(1000 + RYKK.hvert).side).toBe(-a.side);
        const ute = nyttKryp('tusse', 14.6, -24),
            midt = nyttKryp('tusse', 0, -24);
        rist([ute, midt], 1);
        expect(utfor(ute.x + 0.5, ute.z, ute.vx, ute.vz)).toBe(true);
        expect(utfor(midt.x, midt.z, midt.vx, midt.vz)).toBe(false);
    });
});
describe('Øretvisten', () => {
    it('bor i rommet innerst', () => {
        const h = lagHule(huletall(TROLLRYGGEN, 3)),
            l = beboere(h).filter((k) => k.tvist);
        expect(l).toHaveLength(1);
        expect(avstand(l[0], ORE)).toBeLessThan(ORE.r);
        expect(l[0].liv).toBe(TVIST.liv);
        for (const k of beboere(h)) expect(inne(h, k.x, k.z), k.dyr).toBeLessThan(0);
    });
    it('kaller på lusa to ganger, og de går ned med ham', () => {
        const k = Object.assign(nyttKryp('kjempe', TROMME.x, TROMME.z, 1), {
            tvist: true,
            liv: 400,
            maks: 640,
        });
        const l: Kryp[] = [k];
        l.push(...tvistenRoper(l));
        expect(l).toHaveLength(4);
        expect(tvistenRoper(l)).toHaveLength(0);
        k.liv = 100;
        expect(tvistenRoper(l)).toHaveLength(3);
        k.t = 'dod';
        ungeneRommer(l);
        expect(l.every((q) => q.t === 'dod')).toBe(true);
    });
});
describe('historien', () => {
    it('begynner når tyven er fakket', () => {
        expect(kanBegynne({ gjort: { iland: 1, krims: 5 } })).toBe(false);
        const s = { gjort: { iland: 1, krims: 6 } as Record<string, number> };
        expect(kanBegynne(s)).toBe(true);
        expect(videre(s, TRINN.opp)).toBe(true);
        expect(videre(s, TRINN.opp)).toBe(false);
        expect(iGang(s)).toBe(true);
        videre(s, TRINN.ferdig);
        expect(iGang(s)).toBe(false);
    });
    it('sier aldri mer enn ti ord om gangen', () => {
        const alt: string[] = [];
        const samle = (v: unknown): void => {
            if (typeof v === 'string') alt.push(v);
            else if (Array.isArray(v)) (v[0] === 'borghild' ? [v[1]] : v).forEach(samle);
        };
        for (const v of [
            ...Object.values(SIER),
            ...Object.values(ROPER),
            ...Object.values(ROMTEKST),
        ])
            samle(v);
        expect(alt.length).toBeGreaterThan(25);
        for (const s of alt) expect(s.split(' ').length, s).toBeLessThanOrEqual(10);
    });
    it('ligger der det er plass', () => {
        expect(AAPNINGER.some((h) => h.id === 'haug')).toBe(false);
        for (const p of [HAUGEN, SOVER, FURUA, BORGHILD])
            for (const h of HULER)
                if (h.id !== 'haug') expect(avstand(p, h), h.id).toBeGreaterThan(40);
        for (let v = 0; v < 6.28; v += 0.5)
            expect(
                Math.abs(
                    bakke(HAUGEN.x + Math.sin(v) * 20, HAUGEN.z + Math.cos(v) * 20) -
                        bakke(HAUGEN.x, HAUGEN.z)
                )
            ).toBeLessThan(2);
        expect(ROM.ore).toBe(6);
        expect(flata(0, 0)).toBeLessThan(3);
        expect(DRONN).toBeGreaterThan(10);
        expect(stegKryp).toBeTypeOf('function');
    });
});
