// Glosoa og draugen gjør hver sin ting du må finne svaret på. Her passer vi på at svaret virker.

import { describe, expect, it } from 'vitest';
import { pakkKryp, pakkUt } from '../nett/pakker';
import {
    HAUG,
    STORM,
    nyttKryp,
    skad,
    stegKryp,
    stormlop,
    type Kryp,
    type Mal,
    type Treff,
} from './kryp';
import { Stoffer } from './stoffer';
import { lagTilfeldig } from './tall';

const DT = 1 / 30,
    elev = (x: number, z: number): Mal => ({ id: 0, x, z, r: 0.35, ute: false, skjult: false }),
    kjor = (
        k: Kryp,
        m: Mal,
        sek: number,
        hver: (h: Treff[]) => boolean | void = () => {},
        vegg = 1e9
    ) => {
        const o = {
                stoffer: new Stoffer(() => false),
                mal: [m],
                r: lagTilfeldig(4),
                kolliderer: (p: { x: number; z: number }) => void (p.z = Math.max(p.z, -vegg)),
                lengst: 42,
            },
            alle: Treff[] = [];
        for (let t = 0; t < sek; t += DT) {
            const h: Treff[] = [];
            stegKryp(k, DT, o, h);
            alle.push(...h);
            if (hver(h)) break;
        }
        return alle;
    };
const satser = (k: Kryp) => k.t === 'varsel' && stormlop(k);

describe('glosoa', () => {
    it('treffer den som blir stående', () => {
        const h = kjor(nyttKryp('gloso', 0, 9), elev(0, 0), 5, (q) =>
            q.some((v) => v.slag === 'treff')
        );
        expect(h.some((v) => v.slag === 'treff')).toBe(true);
    });
    it('løper forbi den som går ett skritt til siden, og er andpusten etterpå', () => {
        const k = Object.assign(nyttKryp('gloso', 0, 9), { ladd: 0 }),
            m = elev(0, 0);
        const h = kjor(k, m, 8, () => {
            // Først når hun har låst retningen, går eleven til siden i vanlig fart.
            if ((satser(k) && k.tid < STORM.laast) || k.t === 'slag') m.x += 5 * DT;
            return k.t === 'pust';
        });
        expect(h.some((v) => v.slag === 'treff')).toBe(false);
        expect(k.t).toBe('pust');
        expect(k.tid).toBeGreaterThan(1.5);
        expect(k.z).toBeLessThan(0);
    });
    it('blir svimmel når hun løper i en vegg', () => {
        const k = nyttKryp('gloso', 0, 6),
            m = elev(0, 0);
        const h = kjor(
            k,
            m,
            8,
            (q) => {
                if (k.t === 'slag') m.x = 6;
                return q.some((v) => v.slag === 'svimmel');
            },
            3
        );
        expect(h.some((v) => v.slag === 'svimmel')).toBe(true);
        expect(k.t).toBe('nede');
        expect(k.tid).toBeGreaterThan(2);
    });
});

describe('draugen', () => {
    const slaatt = () => {
        const k = nyttKryp('draug', 0, 2),
            h: Treff[] = [];
        k.t = 'jag';
        skad(k, 999, 0, 0, 4, h);
        return { k, h };
    };
    it('faller i en haug, og reiser seg igjen når ingen gjør noe', () => {
        const { k, h } = slaatt();
        expect(h.map((v) => v.slag)).toEqual(['smuldrer']);
        expect(k.t).toBe('nede');
        const etter = kjor(k, elev(0, 0), HAUG.ligger + 0.2);
        expect(etter.some((v) => v.slag === 'reiser')).toBe(true);
        expect(k.liv).toBe(Math.round(k.maks * HAUG.reist));
    });
    it('er borte for godt når du knuser haugen', () => {
        const { k } = slaatt(),
            h: Treff[] = [];
        skad(k, k.liv, 0, 0, 4, h);
        expect(k.t).toBe('dod');
        expect(h.map((v) => v.slag)).toEqual(['dod']);
    });
    it('reiser seg ikke når han brenner, og ikke mer enn to ganger', () => {
        const k = nyttKryp('draug', 0, 2);
        k.brenner = 2;
        skad(k, 999, 0, 0, 4, []);
        expect(k.t).toBe('dod');
        const q = nyttKryp('draug', 0, 2);
        for (let n = 0; n < HAUG.ganger; n++) {
            q.t = 'jag';
            skad(q, 999, 0, 0, 4, []);
            expect(q.t).toBe('nede');
            kjor(q, elev(0, 0), HAUG.ligger + 0.1);
        }
        q.t = 'jag';
        skad(q, 999, 0, 0, 4, []);
        expect(q.t).toBe('dod');
    });
});

describe('over nettet', () => {
    it('kommer de fram som seg selv, og som en ulv eller en tusse på en eldre nettside', () => {
        for (const [dyr, gammel] of [
            ['gloso', 0],
            ['draug', 1],
            ['tusse', 1],
            ['ulv', 0],
        ] as const) {
            const d = pakkKryp(nyttKryp(dyr, 3, 4)),
                k = nyttKryp('ulv', 0, 0);
            pakkUt(d, k);
            expect(k.dyr).toBe(dyr);
            expect(d[1]).toBe(gammel);
        }
    });
});
