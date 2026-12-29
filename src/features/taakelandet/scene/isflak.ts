// Under isbjørnen fryser vannet til flak som knirker, flyter litt og smelter igjen bak dere. Alle rundt ser dem.

import * as T from 'three';
import { lyd } from '../lyd';
import { bakke, vannflate } from '../regler/kart';
import { lesDyr } from '../regler/ridedyr';
import { klem } from '../regler/tall';
import type { Spill } from '../spill';
import { Mange, ny, stoff } from './bygg';

const LIV = 4.5,
    MAKS = 60,
    LYS = [new T.Color('#ffffff'), new T.Color('#e2f4ff'), new T.Color('#cdeaff')];
/** Et kantete flak med lys overflate og blå kant. */
const flak = () => {
    const b = ny();
    b.ror(1, 0.82, 0.24, 7, '#9fd6f2', 0, -0.1, 0);
    b.ror(0.93, 0.97, 0.05, 7, '#f4fbff', 0, 0.04, 0);
    return b.geo(0.1);
};
type Flak = { x: number; y: number; z: number; r: number; s: number; f: number; tid: number };
export class Isflak {
    private m: Mange | null = null;
    private s: Spill;
    private l: Flak[] = [];
    private sist = new Map<number, { x: number; z: number; side: number }>();
    constructor(s: Spill) {
        this.s = s;
    }
    private gaar(id: number, x: number, z: number, y: number) {
        const v = vannflate(x, z);
        if (v < bakke(x, z) + 0.15 || Math.abs(y - v) > 0.6) return;
        let q = this.sist.get(id);
        if (!q) this.sist.set(id, (q = { x: x - 9, z, side: 1 }));
        if (Math.hypot(x - q.x, z - q.z) < 0.95) return;
        const r = Math.atan2(x - q.x, z - q.z);
        Object.assign(q, { x, z, side: -q.side });
        if (this.l.length >= MAKS) this.l.shift();
        // Først ett stort flak under dyret, og små på hver side.
        const ut = 0.35 * q.side + (Math.random() - 0.5) * 0.5;
        this.l.push({
            x: x + Math.sin(r) * 0.7 + Math.cos(r) * ut,
            y: v,
            z: z + Math.cos(r) * 0.7 - Math.sin(r) * ut,
            r: Math.random() * 6.3,
            s: 1.05 + Math.random() * 0.55,
            f: Math.floor(Math.random() * LYS.length),
            tid: 0,
        });
        if (id < 0 && q.side > 0) lyd('frys', 0.18);
    }
    tegn(dt: number) {
        const { s } = this,
            j = s.jeg;
        if (!s.hule) {
            if (s.funn.dyr.ri.evne('fryser')) this.gaar(-1, j.x, j.z, j.y);
            for (const a of s.nett?.andre.liste.values() ?? [])
                if (lesDyr(a.flagg)?.id === 'isbjorn' && Math.hypot(a.f.x - j.x, a.f.z - j.z) < 70)
                    this.gaar(a.id, a.f.x, a.f.z, a.f.y);
        }
        if (!this.l.length && !this.m) return;
        // Formen lages først når noen trenger den.
        this.m ??= new Mange(s.ute, flak(), MAKS, stoff({}), false);
        this.m.tom();
        for (const p of this.l) {
            p.tid += dt;
            const str = p.s * klem(p.tid / 0.12, 0.3, 1) * klem((LIV - p.tid) / 1.6, 0, 1);
            this.m.legg(
                p.x,
                p.y - 0.03 + 0.03 * Math.sin(s.naa * 2 + p.r),
                p.z,
                p.r,
                str,
                0,
                0,
                LYS[p.f]
            );
        }
        this.m.ferdig();
        this.l = this.l.filter((p) => p.tid < LIV);
    }
}
