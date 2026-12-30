// Et merke som følger noen som går. Hvor de er, regnes bare ut noen ganger i sekundet. Imellom gjetter vi ut fra
// farten, så merket glir jevnt og ikke hopper etter.

import { klem } from './tall';

type Punkt = { x: number; y: number; z: number };
/** Lenger enn dette mellom to ganger er et nytt sted, og ikke en som går. */
const SPRANG = 6,
    /** Så lenge gjetter vi, i sekunder. Kommer det ikke noe nytt, stopper merket. */
    GJETT = 0.5;

export class Folger {
    private nokkel = '';
    private tid = -1e9;
    private naa = -1e9;
    private maalt: Punkt = { x: 0, y: 0, z: 0 };
    private fart: Punkt = { x: 0, y: 0, z: 0 };
    private vist: Punkt = { x: 0, y: 0, z: 0 };
    /** `p` ble målt da klokka var `tid`. Svarer med hvor merket skal stå når den er `naa`. */
    ved(nokkel: string, tid: number, p: Punkt, naa: number): Punkt {
        const { maalt: m, fart: f, vist: v } = this,
            dt = naa - this.naa;
        if (
            nokkel !== this.nokkel ||
            dt < 0 ||
            dt > 1 ||
            Math.hypot(p.x - m.x, p.z - m.z) > SPRANG
        ) {
            Object.assign(v, { x: p.x, y: p.y, z: p.z });
            Object.assign(m, v);
            f.x = f.y = f.z = 0;
        } else if (tid !== this.tid) {
            const t = Math.max(0.05, tid - this.tid);
            for (const k of ['x', 'y', 'z'] as const) {
                f[k] = (p[k] - m[k]) / t;
                m[k] = p[k];
            }
        }
        this.nokkel = nokkel;
        this.tid = tid;
        this.naa = naa;
        const t = klem(naa - tid, 0, GJETT),
            u = 1 - Math.exp(-9 * Math.max(0, dt));
        for (const k of ['x', 'y', 'z'] as const) {
            // Merket flytter seg med farten, og retter opp resten mykt.
            v[k] += f[k] * klem(dt, 0, 0.1);
            v[k] += (m[k] + f[k] * t - v[k]) * u;
        }
        return { x: v.x, y: v.y, z: v.z };
    }
}
