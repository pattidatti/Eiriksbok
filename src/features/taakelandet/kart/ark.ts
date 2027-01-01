// Tegner arket: papiret, fargene, kysten, landskapet, elva og veiene. Alt her står stille, så det tegnes
// bare på nytt når du flytter på kartet eller ser noe nytt.

import { KARTRUTE, KNX, KNZ, type Kartet } from '../kartet';
import { KANT, linjene } from '../regler/kart';
import type { By } from '../scene/by';
import { Byplan } from './byplan';
import { MASKE } from './grunnlag';
import { PYNTMAAL, pynt, tegnNatur, type Pynt } from './symboler';

export type Syn = { x: number; z: number; m: number };
export type Flate = { g: CanvasRenderingContext2D; b: number; h: number; px: number };
/** Arket er litt større enn landet, med en strek rundt. */
export const RAND = 760;
/** Fra meter til piksler på skjermen. */
export const paaArket = (v: Syn, b: number, h: number) =>
    [(x: number) => (x - v.x) / v.m + b / 2, (z: number) => (z - v.z) / v.m + h / 2] as const;

/** Det gamle kartmakere tegnet i havet der de ikke visste mer. */
const HAVET: [Pynt, number, number][] = [
    ['orm', -3150, -3420],
    ['skute', 3900, -3560],
    ['hval', 3500, 3150],
    ['orm', -2900, 3350],
];
/** Piksler mellom de små tegningene. */
const TETT = 37;
const NATURSKALA = (m: number) => Math.max(0.68, Math.min(1.5, 0.94 * (5 / m) ** 0.3));
/** Så synlig er en tegning på dette nivået når du ser på kartet herfra. */
const synlig = (niva: number, m: number) => {
    const k = Math.min(4, Math.log2((TETT * m) / MASKE));
    return niva >= k ? 1 : Math.max(0, 1 - (k - niva));
};
type Punkt = [number, number];
const vei = (l: Punkt[], med: (x: number, z: number) => boolean, p = new Path2D()) => {
    let paa = false;
    for (const [x, z] of l) {
        const v = med(x, z);
        if (v) p[paa ? 'lineTo' : 'moveTo'](x, z);
        paa = v;
    }
    return p;
};
const samlet = (l: Punkt[][], med: (x: number, z: number) => boolean = () => true) => {
    const p = new Path2D();
    for (const q of l) vei(q, med, p);
    return p;
};
const punktene = (l: { x: number[]; z: number[] }): Punkt[] =>
    l.x.map((x, i): Punkt => [x, l.z[i]]).filter((_, i) => i % 2 === 0 || i === l.x.length - 1);
export class Ark {
    private K: Kartet;
    private grunnversjon = -1;
    private sett = -1;
    private blyant = { kyst: new Path2D(), rippel: new Path2D(), elv: new Path2D() };
    private blekk = {
        kyst: new Path2D(),
        rippel: new Path2D(),
        elv: new Path2D(),
        veier: [] as Path2D[],
    };
    private linjer = linjene();
    private elva = punktene(this.linjer.elva);
    private veier = this.linjer.veier.map(punktene);
    private byen: Byplan | null;
    constructor(K: Kartet, by?: By) {
        this.K = K;
        this.byen = by ? new Byplan(by) : null;
    }
    private stier() {
        const { K } = this,
            { kyst, rippel, versjon } = K.grunn,
            har = (x: number, z: number) => K.harSett(x, z);
        if (this.grunnversjon !== versjon) {
            this.blyant = { kyst: samlet(kyst), rippel: samlet(rippel), elv: samlet([this.elva]) };
            this.sett = -1;
        }
        this.grunnversjon = versjon;
        if (this.sett === K.versjon) return;
        this.sett = K.versjon;
        this.blekk = {
            kyst: samlet(kyst, har),
            rippel: samlet(rippel, har),
            elv: samlet([this.elva], har),
            veier: this.veier.map((l) => samlet([l], har)),
        };
    }
    /** Et `tomt` ark har bare papir, farger og kyst. `opptatt` er steder som må ha luft rundt seg: x, y og radius på skjermen. */
    tegn({ g, b, h, px }: Flate, v: Syn, opptatt: [number, number, number][], tomt = false) {
        const { K } = this,
            [X, Y] = paaArket(v, b, h);
        this.stier();
        const monster = K.grunn.flis && g.createPattern(K.grunn.flis, 'repeat');
        // Papiret følger med når du drar i kartet.
        monster?.setTransform(new DOMMatrix([1 / 1.5, 0, 0, 1 / 1.5, X(0) % 300, Y(0) % 300]));
        g.setTransform(px, 0, 0, px, 0, 0);
        g.globalAlpha = 1;
        g.fillStyle = monster ?? '#d9c294';
        g.fillRect(0, 0, b, h);
        /* det du har sett, i vannfarger */
        g.globalCompositeOperation = 'multiply';
        g.imageSmoothingEnabled = true;
        // Vannfargene er bløte fra før. Den fineste utjevningen koster flere ganger så mye og synes ikke.
        g.imageSmoothingQuality = 'low';
        g.drawImage(
            K.bilde,
            X(KANT.x0),
            Y(KANT.z0),
            (KNX * KARTRUTE) / v.m,
            (KNZ * KARTRUTE) / v.m
        );
        g.globalCompositeOperation = 'source-over';
        g.imageSmoothingQuality = 'high';
        this.bretter(g, X, Y, b, h);
        /* streker i landet: her måles alt i meter */
        g.save();
        g.transform(1 / v.m, 0, 0, 1 / v.m, X(0), Y(0));
        g.lineCap = g.lineJoin = 'round';
        const strek = (p: Path2D, f: string, w: number, a = 1, hull: number[] = []) => {
            g.globalAlpha = a;
            g.strokeStyle = f;
            g.lineWidth = w * v.m;
            g.setLineDash(hull.map((q) => q * v.m));
            g.stroke(p);
        };
        strek(this.blyant.rippel, '#6a5744', 0.7, 0.26);
        strek(this.blyant.kyst, '#6a5744', 1.2, 0.62);
        strek(this.blyant.elv, '#6a5744', 1, 0.4);
        strek(this.blekk.rippel, '#3f6e7c', 0.9, 0.5);
        strek(this.blekk.elv, '#2f5b69', Math.max(3.6, 15 / v.m), 0.85);
        strek(this.blekk.elv, '#8fb9c0', Math.max(2, 11 / v.m), 1);
        strek(this.blekk.kyst, '#2f2019', 1.8, 0.92);
        g.restore();
        g.setLineDash([]);
        for (const [p, x, z] of HAVET) {
            const k = Math.max(1, Math.min(2, 11 / v.m)),
                [B, H] = PYNTMAAL;
            g.globalAlpha = K.harSett(x, z) ? 0.9 : 0.6;
            g.drawImage(pynt(p), X(x) - (B / 2) * k, Y(z) - (H / 2) * k, B * k, H * k);
        }
        if (!tomt) this.landskap(g, X, Y, v.m, b, h, opptatt);
        g.save();
        g.transform(1 / v.m, 0, 0, 1 / v.m, X(0), Y(0));
        for (const p of this.blekk.veier) {
            strek(p, '#e6d2a0', Math.max(4.4, 9 / v.m), 0.7);
            strek(p, '#7d2c1f', Math.max(1.7, 3 / v.m), 0.9, [6.5, 5]);
        }
        g.restore();
        g.setLineDash([]);
        g.globalAlpha = 1;
        this.byen?.tegn(g, X(0), Y(0), v.m);
        this.kant(g, X, Y);
    }
    /** Arket har ligget brettet i sekken. */
    private bretter(
        g: CanvasRenderingContext2D,
        X: (x: number) => number,
        Y: (z: number) => number,
        b: number,
        h: number
    ) {
        const bredde = KANT.x1 - KANT.x0 + RAND * 2;
        for (let i = 1; i < 4; i++) {
            const x = X(KANT.x0 - RAND + (bredde * i) / 4);
            if (x < -20 || x > b + 20) continue;
            const q = g.createLinearGradient(x - 14, 0, x + 14, 0);
            q.addColorStop(0, '#5a341a00');
            q.addColorStop(0.48, '#5a341a24');
            q.addColorStop(0.52, '#fff2cc4d');
            q.addColorStop(1, '#fff2cc00');
            g.fillStyle = q;
            g.fillRect(x - 14, 0, 28, h);
        }
        const y = Y((KANT.z0 + KANT.z1) / 2);
        if (y < -20 || y > h + 20) return;
        const q = g.createLinearGradient(0, y - 14, 0, y + 14);
        q.addColorStop(0, '#5a341a00');
        q.addColorStop(0.48, '#5a341a24');
        q.addColorStop(0.52, '#fff2cc4d');
        q.addColorStop(1, '#fff2cc00');
        g.fillStyle = q;
        g.fillRect(0, y - 14, b, 28);
    }
    private landskap(
        g: CanvasRenderingContext2D,
        X: (x: number) => number,
        Y: (z: number) => number,
        m: number,
        b: number,
        h: number,
        opptatt: [number, number, number][]
    ) {
        const { K } = this,
            s = NATURSKALA(m),
            nivaer = [0, 1, 2, 3, 4].map((n) => synlig(n, m));
        for (const t of K.grunn.tegninger) {
            const a = nivaer[t.niva];
            if (a < 0.02) continue;
            const x = X(t.x),
                y = Y(t.z);
            if (x < -40 || x > b + 40 || y < -10 || y > h + 60) continue;
            if (opptatt.some(([p, q, r]) => Math.hypot(p - x, (q - y + 10) * 1.3) < r)) continue;
            const sett = K.harSett(t.x, t.z);
            g.globalAlpha = a * (sett ? 0.95 : 0.55);
            tegnNatur(g, t.natur, t.v, sett, x, y, s);
        }
        g.globalAlpha = 1;
    }
    /** To streker rundt hele landet, som på ordentlige kart. */
    private kant(g: CanvasRenderingContext2D, X: (x: number) => number, Y: (z: number) => number) {
        g.strokeStyle = '#2f2019';
        for (const [d, w] of [
            [RAND * 0.5, 2.4],
            [RAND * 0.5 - 90, 0.9],
        ]) {
            g.lineWidth = w;
            const x = X(KANT.x0 - d),
                y = Y(KANT.z0 - d);
            g.strokeRect(x, y, X(KANT.x1 + d) - x, Y(KANT.z1 + d) - y);
        }
    }
}
