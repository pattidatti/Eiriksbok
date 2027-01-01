// Det du ser av trolldommen: tau og tak i fjellet, is på vannet og lyn.

import * as T from 'three';
import type { Tak } from '../takene';
import { Mange, ny, stoff } from './bygg';

const GULL = new T.Color('#ffcf4a'),
    BLASS = new T.Color('#a89060');

/** En runestein: ei smal helle på høykant, med lysende tegn på begge sider. */
export const runesteinform = (h = 2.4) => {
    const b = ny();
    b.fas(0.12)
        .boks(0.95, h * 0.72, 0.4, '#8f8a96', 0, h * 0.34, 0, 0, 0, 0.03)
        .boks(0.72, h * 0.36, 0.36, '#9a95a2', -0.05, h * 0.78, 0, 0, 0, -0.1)
        .fas(0);
    b.boks(1.5, 0.3, 0.9, '#6f7a58', 0, 0.02, 0, 0, 0.3);
    b.kule(0.3, '#7d7884', 0.62, 0.1, 0.32, 0.4, 0.2);
    b.kule(0.24, '#87828f', -0.66, 0.08, -0.24, 0.1, 0.7);
    for (const s of [1, -1])
        for (const [x, y, l, r] of [
            [0, 0.3, 0.42, 0],
            [0.1, 0.4, 0.24, 0.8],
            [-0.02, 0.6, 0.34, 0.5],
            [-0.02, 0.6, 0.34, -0.5],
            [-0.06, 0.84, 0.3, 0],
            [0.05, 0.88, 0.2, -0.9],
        ])
            b.boks(0.075, l, 0.03, '*#8fe0ff', x, h * y, 0.2 * s, 0, 0, r * s);
    return b.geo();
};
/** Tauet fra taupila, og de lysende takene fra Berggrep. */
export class Takdeler {
    private tau: Mange;
    private tak: Mange;
    private krok: Mange;
    constructor(til: T.Object3D) {
        const b = ny();
        // Et tau med en knute å holde i.
        b.ror(0.05, 0.05, 1, 5, '#d8b06a', 0, 0.5, 0);
        b.ror(0.1, 0.1, 0.13, 6, '#b98a48', 0, 0.5, 0);
        this.tau = new Mange(til, b.geo(), 400, stoff());
        const s = ny();
        // En kantete stein som stikker ut av fjellet, med en lys stripe.
        s.ror(0.19, 0.13, 0.26, 6, '#fff0c0', 0, 0, 0.1, Math.PI / 2);
        s.ror(0.24, 0.24, 0.08, 6, '#c98f2a', 0, 0, -0.02, Math.PI / 2);
        this.tak = new Mange(
            til,
            s.geo(),
            500,
            stoff({ emissive: '#ffb020', emissiveIntensity: 0.55 })
        );
        const k = ny();
        k.ror(0.05, 0.05, 0.9, 5, '#8a5a30', 0, 0, 0, Math.PI / 2 - 0.5);
        k.ror(0.14, 0.02, 0.3, 4, '#c8d0d8', 0, -0.2, 0.44, Math.PI / 2 - 0.5);
        this.krok = new Mange(til, k.geo(), 14, stoff());
    }
    tegn(l: Tak[], naa: number) {
        for (const m of [this.tau, this.tak, this.krok]) m.tom();
        for (const t of l) {
            // De vokser ut nedenfra, og trekker seg inn igjen når tida er ute.
            const opp = Math.min(1, (naa - t.fra) / 0.5),
                inn = Math.min(1, (t.til - naa) / 1.2),
                n = Math.max(1, Math.floor(t.p.length * opp));
            if (t.slag === 'tau') {
                const fra = t.p.length - n;
                for (let i = fra; i < t.p.length - 1; i++) {
                    const a = t.p[i],
                        b = t.p[i + 1],
                        h = Math.hypot(b.x - a.x, b.z - a.z),
                        l2 = Math.hypot(h, b.y - a.y);
                    this.tau.legg(
                        a.x + a.nx * 0.3,
                        a.y + 0.12,
                        a.z + a.nz * 0.3,
                        Math.atan2(-a.nx, -a.nz),
                        [inn, l2, inn],
                        Math.atan2(h, b.y - a.y)
                    );
                }
                const e = t.p[t.p.length - 1];
                this.krok.legg(
                    e.x + e.nx * 0.1,
                    e.y + 0.25,
                    e.z + e.nz * 0.1,
                    Math.atan2(-e.nx, -e.nz),
                    inn
                );
                continue;
            }
            const skritt = Math.max(1, Math.round(0.6 / 0.4));
            for (let i = 0; i < n; i += skritt) {
                const a = t.p[i],
                    side = (i % 2 ? 0.34 : -0.34) + Math.sin(i * 2.3 + t.id) * 0.12,
                    lys = 0.5 + 0.5 * Math.sin(naa * 3 + i * 0.6);
                this.tak.legg(
                    a.x + a.nx * 0.16 + a.nz * side,
                    a.y + 0.3,
                    a.z + a.nz * 0.16 - a.nx * side,
                    Math.atan2(a.nx, a.nz),
                    inn * Math.min(1, (opp * t.p.length - i) * 0.5 + 0.2),
                    0,
                    i * 1.1,
                    BLASS.clone().lerp(GULL, lys)
                );
            }
        }
        for (const m of [this.tau, this.tak, this.krok]) m.ferdig();
    }
    rydd() {
        for (const m of [this.tau, this.tak, this.krok]) m.m.removeFromParent();
    }
}

/** Isflakene fra Frostpust. De ligger så stille at du kan gå på dem. */
export class Isdeler {
    private m: Mange;
    constructor(til: T.Object3D) {
        const b = ny();
        b.ror(1, 0.86, 0.3, 9, '#9fd6f2', 0, -0.14, 0);
        b.ror(0.95, 0.98, 0.05, 9, '#f4fbff', 0, 0.02, 0);
        this.m = new Mange(
            til,
            b.geo(0.1),
            80,
            stoff({ emissive: '#4a9ac8', emissiveIntensity: 0.2 })
        );
    }
    tegn(
        l: { x: number; y: number; z: number; r: number; fra: number; til: number }[],
        naa: number
    ) {
        this.m.tom();
        for (const q of l) {
            const s = q.r * Math.min(1, (naa - q.fra) / 0.3, (q.til - naa) / 2);
            if (s > 0.02) this.m.legg(q.x, q.y, q.z, q.x * 7 + q.z, [s, 1, s]);
        }
        this.m.ferdig();
    }
}

type Strek = { a: T.Vector3; b: T.Vector3; til: number };
/** Lynet: takkete streker av lys som er borte på et øyeblikk. */
export class Lynstreker {
    private m: Mange;
    private l: Strek[] = [];
    constructor(til: T.Object3D) {
        this.m = new Mange(
            til,
            new T.CylinderGeometry(0.06, 0.06, 1, 5, 1).translate(0, 0.5, 0),
            160,
            new T.MeshBasicMaterial({ color: '#fff7c8', transparent: true, opacity: 0.95 }),
            false
        );
        this.m.m.renderOrder = 7;
    }
    slaa(a: T.Vector3, b: T.Vector3, naa: number) {
        const n = Math.max(3, Math.round(a.distanceTo(b) / 0.9));
        let fra = a.clone();
        for (let i = 1; i <= n; i++) {
            const til = a.clone().lerp(b, i / n);
            if (i < n)
                til.add(
                    new T.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5)
                );
            this.l.push({ a: fra, b: til, til: naa + 0.22 + i * 0.01 });
            fra = til;
        }
    }
    tegn(naa: number) {
        if (!this.l.length && !this.m.m.count) return;
        this.l = this.l.filter((q) => q.til > naa);
        this.m.tom();
        for (const { a, b, til } of this.l) {
            const dx = b.x - a.x,
                dy = b.y - a.y,
                dz = b.z - a.z,
                h = Math.hypot(dx, dz),
                s = Math.min(1.6, (til - naa) * 9);
            this.m.legg(
                a.x,
                a.y,
                a.z,
                Math.atan2(dx, dz),
                [s, Math.hypot(h, dy), s],
                Math.atan2(h, dy)
            );
        }
        this.m.ferdig();
    }
}
