// Torget skal ha god plass. Kommer det noe nytt som står i veien, blir en av disse rød.

import * as T from 'three';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { BYSTEDER } from './regler/byfolk';
import { bakke } from './regler/kart';
import { By, TORGET } from './scene/by';
import { HALLHOYDE } from './scene/torgdeler';

vi.mock('./lyd', () => ({ lyd: () => {} }));
// Byen bygges på ordentlig, men uten bildene som trenger en nettleser.
vi.mock('./scene/tegninger', async (hent) => ({
    ...(await hent<object>()),
    bladark: () => new T.Texture(),
    stoyark: () => new T.Texture(),
}));

/** Så mange meter skal være fri foran det du bruker, og mellom to ting du bruker. */
const FORAN = 8,
    MELLOM = 12;
let by: By, H: number;
beforeAll(() => {
    by = new By(new T.Object3D());
    H = bakke(0, 0);
});
/** Vegger i hodehøyde eller lavere som er nærmere enn `r`. */
const iVeien = (x: number, z: number, r: number) =>
    by.former.vegger.filter((v) => {
        if ((v.y0 ?? H) > H + 2.2 || v.y1! < H + 0.3) return false;
        const dx = x - v.x,
            dz = z - v.z,
            c = Math.cos(v.r),
            s = Math.sin(v.r);
        if (v.rund) return Math.hypot(dx, dz) < v.hl + r;
        return Math.abs(dx * c - dz * s) < v.hl + r && Math.abs(dx * s + dz * c) < v.hb + r;
    });
const steder = () =>
    BYSTEDER.filter((q) => q.id !== 'vakt').map((q) => ({ id: q.id, ...by.brukssted(q.id)! }));

describe('plassen på torget', () => {
    it('er fri foran alt du bruker', () => {
        for (const { id, x, z } of steder()) {
            const d = Math.hypot(x, z);
            for (let k = 0; k <= FORAN; k += 0.5)
                expect(iVeien(x - (x / d) * k, z - (z / d) * k, 1.2), `${id} ${k} m`).toEqual([]);
        }
    });
    it('er stor nok mellom to ting du bruker', () => {
        const l = steder();
        l.forEach((p, i) =>
            l
                .slice(i + 1)
                .forEach((q) =>
                    expect(Math.hypot(p.x - q.x, p.z - q.z), `${p.id} og ${q.id}`).toBeGreaterThan(
                        MELLOM
                    )
                )
        );
    });
    it('har bare treet og veiskiltet i midten', () => {
        const { x, z } = by.veiviser;
        for (const v of by.former.vegger) {
            const d = Math.hypot(v.x, v.z);
            if (d < 1 || Math.hypot(v.x - x, v.z - z) < 0.5) continue;
            expect(
                d - Math.max(v.hl, v.hb),
                `${v.x.toFixed(1)}, ${v.z.toFixed(1)}`
            ).toBeGreaterThan(22);
        }
    });
    it('har åpne veier inn fra alle portene', () => {
        for (const p of by.portene)
            for (let d = 6; d < 58; d += 0.5)
                expect(iVeien(Math.sin(p) * d, Math.cos(p) * d, 2.4), `${p} ${d}`).toEqual([]);
    });
    it('har høyt nok under taket i hallene til at kameraet får plass', () => {
        expect(HALLHOYDE).toBeGreaterThanOrEqual(4);
        expect(by.haller).toHaveLength(4);
        for (const h of by.haller) expect(Math.hypot(h.x, h.z)).toBeGreaterThan(TORGET.radius);
    });
});
