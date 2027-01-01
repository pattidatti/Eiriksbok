// Tauet fra en taupil og klatretakene fra Berggrep. De henger i fjellet en stund, og alle i nærheten kan bruke dem.

import { lyd } from './lyd';
import { bakke } from './regler/kart';
import { GREPTID, TAUTID } from './regler/trolldom';
import type { Spill } from './spill';
import { Takdeler } from './scene/trolldeler';

export type Takslag = 'grep' | 'tau';
type Punkt = { x: number; y: number; z: number; nx: number; nz: number };
export type Tak = { slag: Takslag; til: number; fra: number; p: Punkt[]; id: number };
/** Så lavt er det ikke noe å klatre, og så høyt når ikke tauet og takene. */
const LAVEST = 2.2,
    HOYEST = 46;

export class Takene {
    private s: Spill;
    private l: Tak[] = [];
    private nr = 0;
    private deler: Takdeler | null = null;
    constructor(s: Spill) {
        this.s = s;
    }
    /**
     * Veien opp fjellet eller veggen som ligger fram i retning `r`: punktene fra foten til kanten. Hus og blanke
     * murer går det ikke å feste noe i.
     */
    veien(x0: number, z0: number, y0: number, r: number, rekke: number): Punkt[] | null {
        const { hoyder } = this.s,
            dx = Math.sin(r),
            dz = Math.cos(r);
        for (let d = 0.4; d <= rekke; d += 0.3) {
            const x = x0 + dx * d,
                z = z0 + dz * d,
                v = hoyder.naer({ x, z }, 0.5, Math.max(y0, bakke(x, z)) + 0.3);
            if (v && !v.lav && v.topp - y0 > LAVEST) {
                if (v.topp - y0 > HOYEST) return null;
                const fot = Math.max(bakke(x, z), y0 - 1),
                    ut: Punkt[] = [];
                for (let y = fot; y < v.topp; y += 0.6) ut.push({ x, z, y, nx: v.nx, nz: v.nz });
                ut.push({ x, z, y: v.topp, nx: v.nx, nz: v.nz });
                return ut;
            }
            // Selve fjellet: følg det oppover så lenge det er bratt.
            if (bakke(x + dx * 0.8, z + dz * 0.8) - bakke(x, z) < 0.95) continue;
            const ut: Punkt[] = [];
            let u = d;
            for (let flatt = 0; flatt < 3 && ut.length < 90; u += 0.35) {
                const px = x0 + dx * u,
                    pz = z0 + dz * u,
                    y = bakke(px, pz);
                flatt = bakke(px + dx * 0.5, pz + dz * 0.5) - y < 0.3 ? flatt + 1 : 0;
                ut.push({ x: px, y, z: pz, nx: -dx, nz: -dz });
            }
            const hoy = ut[ut.length - 1].y - y0;
            if (hoy < LAVEST) continue;
            return hoy > HOYEST ? null : ut;
        }
        return null;
    }
    /** Prøver rett fram først, og så litt til hver side. */
    finn(rekke: number): Punkt[] | null {
        const j = this.s.jeg;
        if (this.s.hule) return null;
        for (const a of [0, 0.2, -0.2, 0.45, -0.45, 0.75, -0.75]) {
            const p = this.veien(j.x, j.z, j.y, j.r + a, rekke);
            if (p) return p;
        }
        return null;
    }
    heng(slag: Takslag, p: Punkt[]) {
        this.deler ??= new Takdeler(this.s.scene);
        if (this.l.length > 11) this.l.shift();
        const tid = slag === 'tau' ? TAUTID : GREPTID;
        this.l.push({ slag, p, fra: this.s.naa, til: this.s.naa + tid, id: ++this.nr });
        lyd(slag === 'tau' ? 'klikk' : 'stein', 0.9);
    }
    /** Et tak en annen elev har laget. */
    hengFra(slag: Takslag, x: number, z: number, fx: number, fz: number) {
        if (this.s.hule) return;
        const p = this.veien(fx, fz, bakke(fx, fz), Math.atan2(x - fx, z - fz), 20);
        if (p) this.heng(slag, p);
    }
    /** Henger det tak eller tau der du klatrer? */
    ved(x: number, z: number): Takslag | null {
        if (this.s.hule) return null;
        let ut: Takslag | null = null;
        for (const t of this.l) {
            const bredt = t.slag === 'tau' ? 1.3 : 2.4;
            if (t.p.some((q) => Math.abs(q.x - x) < bredt && Math.abs(q.z - z) < bredt)) {
                if (t.slag === 'tau') return 'tau';
                ut = t.slag;
            }
        }
        return ut;
    }
    tegn() {
        if (!this.deler) return;
        this.l = this.l.filter((t) => t.til > this.s.naa);
        this.deler.tegn(this.s.hule ? [] : this.l, this.s.naa);
    }
    rydd() {
        this.deler?.rydd();
    }
}
