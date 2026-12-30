// Den som er flink til å dyrke, får blomster i fotsporene sine. Alle rundt ser dem.

import * as T from 'three';
import { FLAGG } from '../nett/pakker';
import { kan } from '../regler/evner';
import { bakke } from '../regler/kart';
import { klem } from '../regler/tall';
import type { Spill } from '../spill';
import { Mange, stoff } from './bygg';
import { blomst } from './vekster';

const FARGER = ['#ff9fb8', '#ffd45e', '#ffffff', '#c79bff', '#ff8f6b', '#9fd4ff'].map(
        (c) => new T.Color(c)
    ),
    LIV = 11;
type Spire = { x: number; y: number; z: number; r: number; s: number; f: number; tid: number };

export class Blomsterspor {
    private m: Mange;
    private s: Spill;
    private l: Spire[] = [];
    private sist = new Map<number, { x: number; z: number; side: number }>();
    constructor(s: Spill) {
        this.s = s;
        this.m = new Mange(s.ute, blomst(), 90, stoff({ side: T.DoubleSide }), false);
    }
    private gaar(id: number, x: number, z: number, y: number) {
        let q = this.sist.get(id);
        if (!q) this.sist.set(id, (q = { x, z, side: 1 }));
        const d = Math.hypot(x - q.x, z - q.z);
        if (d < 0.75) return;
        const g = bakke(x, z),
            r = Math.atan2(x - q.x, z - q.z);
        Object.assign(q, { x, z, side: -q.side });
        // Bare i gresset, ikke på golv, i trær eller når noen flytter seg langt på en gang.
        if (d > 4 || Math.abs(y - g) > 0.5) return;
        const X = x + Math.cos(r) * 0.32 * q.side,
            Z = z - Math.sin(r) * 0.32 * q.side;
        if (this.l.length > 88) this.l.shift();
        this.l.push({
            x: X,
            y: bakke(X, Z),
            z: Z,
            r: Math.random() * 6.3,
            s: 1 + Math.random() * 0.6,
            f: Math.floor(Math.random() * FARGER.length),
            tid: 0,
        });
    }
    tegn(dt: number) {
        const s = this.s,
            j = s.jeg;
        if (!s.hule) {
            if (
                s.kropp.modus === 'gaa' &&
                (kan(s.sp, 'blomsterspor') || s.funn.dyr.ri.evne('lyser'))
            )
                this.gaar(-1, j.x, j.z, j.y);
            for (const a of s.nett?.andre.liste.values() ?? [])
                if (a.flagg & FLAGG.blomster && Math.hypot(a.f.x - j.x, a.f.z - j.z) < 45)
                    this.gaar(a.id, a.f.x, a.f.z, a.f.y);
        }
        this.m.tom();
        for (const p of this.l) {
            p.tid += dt;
            // Den spretter opp, og trekker seg stille tilbake.
            const opp = klem(p.tid / 0.35, 0, 1),
                str = p.s * (opp + Math.sin(opp * 3.14) * 0.35) * klem((LIV - p.tid) / 1.4, 0, 1);
            this.m.legg(p.x, p.y, p.z, p.r, str, 0, 0, FARGER[p.f]);
        }
        this.m.ferdig();
        this.l = this.l.filter((p) => p.tid < LIV);
    }
}
