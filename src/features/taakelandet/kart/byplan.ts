// Byen sett ovenfra. Når du zoomer inn på kartet, blir den lille byen til en plantegning med torget, gatene,
// husene og muren, så du ser hvor stedene ligger.

import { BYRADIUS } from '../regler/kart';
import { TORGET, type By } from '../scene/by';

/** Meter per piksel: herfra begynner planen å synes, og her er den helt framme. */
export const PLAN = { fra: 1.15, til: 0.6 };
/** Så nær må du være før hvert sted i byen får sitt eget bilde, og før de får navn. */
export const STEDENE = 0.5,
    STEDNAVN = 0.27;
/** Husene rundt torget ligger innenfor dette. Bolighusene står utenfor ringgata. */
const STORT = 43;
type Omriss = [x: number, z: number][];
const firkant = (x: number, z: number, hl: number, hb: number, r: number): Omriss => {
    const c = Math.cos(r),
        n = Math.sin(r);
    return [
        [-hl, -hb],
        [hl, -hb],
        [hl, hb],
        [-hl, hb],
    ].map(([a, b]) => [x + a * c + b * n, z - a * n + b * c]);
};
const bane = (l: Omriss[]) => {
    const p = new Path2D();
    for (const o of l) {
        o.forEach(([x, z], i) => (i ? p.lineTo(x, z) : p.moveTo(x, z)));
        p.closePath();
    }
    return p;
};
const sirkel = (p: Path2D, x: number, z: number, r: number) => {
    p.moveTo(x + r, z);
    p.arc(x, z, r, 0, 7);
};
/** Veggene i byen, delt i store hus, vanlige hus og tårnene i muren. */
export const byhus = (vegger: By['vegger']) => {
    const hus = vegger.filter(
        (v) => Math.min(v.hl, v.hb) > 1.2 && Math.hypot(v.x, v.z) < BYRADIUS - 3.5
    );
    return {
        store: hus.filter((v) => Math.hypot(v.x, v.z) < STORT),
        vanlige: hus.filter((v) => Math.hypot(v.x, v.z) >= STORT),
        taarn: vegger.filter((v) => Math.hypot(v.x, v.z) >= BYRADIUS - 3.5 && v.hl === v.hb),
    };
};
type Lag = { p: Path2D; fyll?: string; strek?: string; w?: number };
export class Byplan {
    private by: By;
    private lag: Lag[] | null = null;
    constructor(by: By) {
        this.by = by;
    }
    private lagTegning(): Lag[] {
        const { by } = this,
            { store, vanlige, taarn } = byhus(by.vegger),
            grunn = new Path2D(),
            gater = new Path2D(),
            mur = new Path2D(),
            torg = new Path2D(),
            krone = new Path2D(),
            vann = new Path2D(),
            runde = new Path2D(),
            // Halve åpningen i hver port, målt som vinkel.
            aapen = 4.6 / BYRADIUS,
            porter = [...by.portene].sort((a, b) => a - b),
            // Vinklene i landet går fra sør mot øst. På lerretet går de fra øst mot sør.
            snu = (a: number) => Math.PI / 2 - a;
        sirkel(grunn, 0, 0, BYRADIUS);
        sirkel(torg, 0, 0, TORGET.radius);
        gater.moveTo(43.4, 0);
        gater.arc(0, 0, 43.4, 0, 7);
        for (const a of porter) {
            gater.moveTo(Math.sin(a) * 30, Math.cos(a) * 30);
            gater.lineTo(Math.sin(a) * (BYRADIUS + 4), Math.cos(a) * (BYRADIUS + 4));
        }
        porter.forEach((a, i) => {
            const til = porter[i + 1] ?? porter[0] + Math.PI * 2,
                fra = snu(a + aapen),
                r = BYRADIUS;
            mur.moveTo(Math.cos(fra) * r, Math.sin(fra) * r);
            mur.arc(0, 0, r, fra, snu(til - aapen), true);
        });
        for (const v of taarn) sirkel(runde, v.x, v.z, v.hl);
        sirkel(krone, 0, 0, 5.4);
        sirkel(vann, by.fontene[0], by.fontene[2], 2.4);
        const haller = by.haller.map((f) => firkant(f.x, f.z, f.hl, f.hb, f.r));
        return [
            { p: grunn, fyll: '#cbc68b' },
            { p: gater, strek: '#d9c08e', w: 6.4 },
            { p: torg, fyll: '#d9c08e' },
            { p: mur, strek: '#2f2019', w: 4.6 },
            { p: mur, strek: '#a99a86', w: 3.4 },
            { p: runde, fyll: '#a99a86', strek: '#2f2019', w: 0.5 },
            {
                p: bane(vanlige.map((v) => firkant(v.x, v.z, v.hl, v.hb, v.r))),
                fyll: '#c99f76',
                strek: '#4a3426',
                w: 0.35,
            },
            {
                p: bane(store.map((v) => firkant(v.x, v.z, v.hl, v.hb, v.r))),
                fyll: '#b9714e',
                strek: '#2f2019',
                w: 0.45,
            },
            { p: bane(haller), fyll: '#e4c069', strek: '#2f2019', w: 0.3 },
            { p: krone, fyll: '#7f9a56', strek: '#3d4a26', w: 0.4 },
            { p: vann, fyll: '#8fb9c0', strek: '#2f5b69', w: 0.4 },
        ];
    }
    /** Alt måles i meter. `m` er meter per piksel, og (x, y) er der midten av byen er på skjermen. */
    tegn(g: CanvasRenderingContext2D, x: number, y: number, m: number) {
        const syn = Math.max(0, Math.min(1, (PLAN.fra - m) / (PLAN.fra - PLAN.til)));
        if (!syn) return;
        this.lag ??= this.lagTegning();
        g.save();
        g.globalAlpha = syn;
        g.transform(1 / m, 0, 0, 1 / m, x, y);
        g.lineJoin = 'round';
        for (const l of this.lag) {
            if (l.fyll) {
                g.fillStyle = l.fyll;
                g.fill(l.p);
            }
            if (!l.strek) continue;
            g.strokeStyle = l.strek;
            g.lineWidth = Math.max(l.w!, 0.7 * m);
            g.stroke(l.p);
        }
        g.restore();
    }
}
