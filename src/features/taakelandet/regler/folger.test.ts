import { describe, expect, it } from 'vitest';
import { filmsyn } from '../scene/kamera';
import { forGammelt } from '../styring';
import { Folger } from './folger';

describe('merket som følger noen', () => {
    it('glir jevnt med en som går, også når stedet bare måles tre ganger i sekundet', () => {
        const f = new Folger(),
            dt = 1 / 60,
            FART = 2;
        let maalt = -1,
            x = 0,
            sist = 0;
        for (let i = 0; i < 300; i++) {
            const naa = i * dt;
            if (maalt < 0 || naa - maalt >= 0.35) {
                maalt = naa;
                x = FART * naa;
            }
            const p = f.ved('a', maalt, { x, y: 0, z: 0 }, naa);
            if (i > 60) {
                expect(p.x - sist).toBeGreaterThan(FART * dt * 0.7);
                expect(p.x - sist).toBeLessThan(FART * dt * 1.3);
                expect(Math.abs(p.x - FART * naa)).toBeLessThan(0.15);
            }
            sist = p.x;
        }
    });
    it('stopper når den stopper, og flytter seg rett til et nytt mål', () => {
        const f = new Folger();
        f.ved('a', 0, { x: 0, y: 0, z: 0 }, 0);
        f.ved('a', 0.35, { x: 1, y: 0, z: 0 }, 0.35);
        let p = { x: 0, y: 0, z: 0 };
        for (let i = 0; i < 120; i++) {
            const naa = 0.4 + i / 60;
            p = f.ved(
                'a',
                0.35 + Math.floor((naa - 0.35) / 0.35) * 0.35,
                { x: 1, y: 0, z: 0 },
                naa
            );
        }
        expect(p.x).toBeCloseTo(1, 2);
        expect(f.ved('b', 2.5, { x: 40, y: 1, z: 3 }, 2.5)).toEqual({ x: 40, y: 1, z: 3 });
    });
});

describe('trykk som ligger i kø', () => {
    it('kaster de gamle, men ikke et vanlig trykk eller et trykk på en treg maskin', () => {
        expect(forGammelt(1000, 1020, 16)).toBe(false);
        expect(forGammelt(1000, 2500, 16)).toBe(true);
        expect(forGammelt(1000, 1600, 500)).toBe(false);
        // En klokke som ikke er vår.
        expect(forGammelt(5, 90_000_000, 16)).toBe(false);
    });
});

describe('utsnittet i filmscenene', () => {
    const ser = (a: number, vid: number, side: number) => {
        const { syn, unna } = filmsyn(a, vid, side);
        return Math.tan((syn * Math.PI) / 360) * a * unna;
    };
    it('er som før på en Chromebook, og får med sidene på en Fold', () => {
        expect(filmsyn(1366 / 768, 54, 0.85)).toEqual({ syn: 54, unna: 1, mangler: 0 });
        for (const a of [932 / 874, 874 / 932]) expect(ser(a, 58, 0.85)).toBeCloseTo(0.85, 2);
        expect(ser(412 / 994, 76, 0.45)).toBeCloseTo(0.45, 1);
        // Her får ikke alt plass. Da vet scenen det, og ser på det viktigste.
        expect(filmsyn(412 / 994, 76, 0.85).mangler).toBeGreaterThan(0.2);
    });
});
