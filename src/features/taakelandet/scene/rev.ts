// Reven: når du har gått en stund uten å finne noe, dukker den opp foran deg.
// Følger du etter, leder den deg til nærmeste sted du ikke har funnet. Den venter hvis du blir igjen.

import * as T from 'three';
import { lyd } from '../lyd';
import { FUNNSLAG, SETT, funnRundt, harGjort, opptatt, type Funn } from '../regler/funn';
import { BYRADIUS, bakke, vannflate } from '../regler/kart';
import { nykommer } from '../regler/rolig';
import { gjor, teller } from '../regler/spiller';
import { bland, klem, vinkel } from '../regler/tall';
import type { Spill } from '../spill';
import { felles } from './bygg';
import type { Gloen } from './dyr';
import type { Flokk } from './dyremodeller';
import { fritt } from './ri';

const GULL = new T.Color('#ffd98a'),
    /** Så lenge går du uten å finne noe før reven kommer. */
    VENT = 55,
    IGJEN = 100,
    /** Den aller første gangen kommer den nesten med en gang. */
    FORST = 16;

export class Rev {
    private s: Spill;
    vis = 0;
    private til: Funn | null = null;
    private x = 0;
    private y = 0;
    private z = 0;
    private r = 0;
    private fart = 0;
    private fase = 0;
    private vri = 0;
    private nikk = 0;
    private om = VENT;
    private funnet = -1;
    private bort = 0;
    private bjeff = 0;
    private framme = false;
    /** Tida i spretten den gjør mens den venter på deg langt unna, 0 til 1. */
    private sprett = 0;
    private sint = 0;
    private fast = 0;
    /** Hvor nær målet den har vært, og hvor lenge det er siden den kom nærmere. */
    private best = 1e9;
    private treg = 0;
    constructor(s: Spill) {
        this.s = s;
        this.om = this.vent;
    }
    private get vent() {
        return this.s.sp.gjort.rev ? VENT : FORST;
    }
    /** Hvor mange steder eleven har sett. Endrer det seg, har eleven nettopp funnet noe selv. */
    private antall() {
        return teller(this.s.sp, 'slag:*') + (this.s.sp.gjort.steder ?? 0);
    }
    private kom() {
        const s = this.s,
            { x, z } = s.jeg;
        let best: Funn | null = null,
            kort = 1e9;
        for (const f of funnRundt(x, z, 330)) {
            const d = Math.hypot(f.x - x, f.z - z);
            // Øyene i lufta kan ikke reven vise vei til.
            if (d < 48 || d > kort || f.slag === 'himmeloy' || harGjort(s.sp, f, SETT)) continue;
            best = f;
            kort = d;
        }
        if (!best) return;
        const mot = Math.atan2(best.x - x, best.z - z),
            ser = s.kamera.vend;
        for (let k = 0; k < 8; k++) {
            // Foran deg, og helst i retningen dere skal.
            const v = ser + klem(vinkel(ser, mot), -0.55, 0.55) + (k % 2 ? 1 : -1) * k * 0.13,
                a = x + Math.sin(v) * 17,
                b = z + Math.cos(v) * 17;
            if (!this.gaar(a, b) || Math.abs(bakke(a, b) - s.jeg.y) > 5) continue;
            Object.assign(this, { til: best, x: a, y: bakke(a, b), z: b, r: v + Math.PI });
            this.fart = this.bort = this.sint = this.treg = 0;
            this.best = 1e9;
            this.framme = false;
            this.bjeff = 0.2;
            this.funnet = this.antall();
            return;
        }
    }
    private gaar(x: number, z: number) {
        const h = bakke(x, z);
        return (
            fritt(this.s, x, z) &&
            vannflate(x, z) < h + 0.35 &&
            Math.abs(bakke(x + 1, z) - h) < 1.3 &&
            Math.abs(bakke(x, z + 1) - h) < 1.3
        );
    }
    steg(dt: number, rir: boolean) {
        const s = this.s,
            { jeg: j, kropp } = s,
            f = this.til;
        this.vis = klem(this.vis + (f && !this.bort ? dt * 2.2 : -dt * 1.2), 0, 1);
        if (!f) {
            const by = Math.hypot(j.x, j.z) < BYRADIUS + 20,
                n = this.antall();
            if (n !== this.funnet) {
                this.funnet = n;
                this.om = Math.max(this.om, this.vent);
            }
            if (
                nykommer(s.sp) ||
                by ||
                s.fiender.fare > 0.2 ||
                kropp.modus !== 'gaa' ||
                s.tavle.s.vindu
            )
                return;
            // Skjer det noe annet, venter reven på tur.
            if (s.villmark.leder.naa) return;
            // Tida går bare når du er på vandring, ikke når du bygger eller følger lysringene.
            if (s.apning.kista || (s.farten < 1.5 && this.om > 0)) return;
            if ((this.om -= dt) > 0) return;
            this.om = 4;
            return this.kom();
        }
        const a = Math.hypot(this.x - j.x, this.z - j.z),
            igjen = Math.hypot(f.x - this.x, f.z - this.z) - FUNNSLAG[f.slag].rad - 3.5,
            ferdig = harGjort(s.sp, f, SETT);
        if (this.bort) {
            // Et siste blikk, og så er den borte i gresset.
            this.bort += dt;
            this.lop(dt, 9, Math.atan2(this.x - j.x, this.z - j.z));
            if (this.vis <= 0) {
                this.til = null;
                this.om = IGJEN;
            }
            return;
        }
        if (ferdig && (igjen < 14 || a < 30)) {
            if (this.sint < 90) {
                this.sint = 100;
                gjor(s.sp, 'rev');
                s.effekter.sprut(this.x, this.y + 1.1, this.z, 8, ['#ffd98a', '#ff8fa8'], {
                    fart: 1.6,
                    opp: 3,
                    s: 0.16,
                    liv: 1.1,
                    g: 2,
                    glo: true,
                });
            }
            this.sint += dt;
            this.staa(dt, true);
            if (this.sint > 102.5) this.bort = 0.01;
            return;
        }
        // Den gir opp hvis du går en annen vei lenge.
        this.sint = a > 46 ? this.sint + dt : Math.max(0, this.sint - dt);
        if (this.sint > 9 || s.fiender.fare > 0.6) {
            this.bort = 0.01;
            return;
        }
        this.framme = igjen < 0.5;
        const vent = this.fart > 0.5 ? 15 : 10.5;
        if (this.framme || a > vent + (rir ? 8 : 0)) {
            this.staa(dt, a < 7 || !this.framme);
            if ((this.bjeff -= dt) < 0) {
                this.bjeff = 2.6 + Math.random() * 1.6;
                lyd('bjeff', klem(1.15 - a / 48, 0, 1));
            }
            return;
        }
        this.treg += dt;
        if (igjen < this.best - 2) {
            this.best = igjen;
            this.treg = 0;
        }
        const fort = klem(Math.max(s.farten * 1.12, 5.2) + (a < 7 ? 1.6 : 0), 5, 14);
        this.lop(dt, fort, Math.atan2(f.x - this.x, f.z - this.z));
    }
    /** Sitter og ser på deg. Når den er framme, ser den på det den fant også. */
    private staa(dt: number, paaDeg: boolean) {
        const j = this.s.jeg,
            mot = Math.atan2(j.x - this.x, j.z - this.z),
            vil = paaDeg ? mot : Math.atan2(this.til!.x - this.x, this.til!.z - this.z);
        this.fart += (0 - this.fart) * Math.min(1, dt * 8);
        this.r += klem(vinkel(this.r, vil), -4 * dt, 4 * dt);
        this.vri += (klem(vinkel(this.r, mot), -1.1, 1.1) - this.vri) * Math.min(1, dt * 6);
        this.nikk +=
            ((this.framme ? 0.35 * Math.max(0, Math.sin(this.s.naa * 2.2)) : 0) - this.nikk) *
            Math.min(1, dt * 7);
        this.fase += dt * 5;
        this.y = bland(this.y, bakke(this.x, this.z), Math.min(1, dt * 12));
        // Er du langt unna, spretter den opp over gresset så du ser den.
        const langt = Math.hypot(j.x - this.x, j.z - this.z) > 8;
        if (this.sprett > 0 || langt) this.sprett += dt / 0.62;
        if (this.sprett > 1) this.sprett = langt ? -1.1 : 0;
    }
    private lop(dt: number, fart: number, mot: number) {
        // Finner en vei rundt vann, stup og hus.
        let vil = mot;
        // Finner den ingen vei på åtte sekunder, svømmer og klatrer den rett fram.
        for (const k of this.treg > 8 ? [] : [0, 0.45, -0.45, 0.9, -0.9, 1.4, -1.4, 2, -2]) {
            const v = mot + k,
                a = this.x + Math.sin(v) * 5,
                b = this.z + Math.cos(v) * 5;
            if (!this.gaar(a, b) || (Math.abs(k) < 1.5 && opptatt(a, b, 0) && !this.naer(a, b)))
                continue;
            vil = v;
            break;
        }
        this.r += klem(vinkel(this.r, vil), -6 * dt, 6 * dt);
        this.fart += (fart - this.fart) * Math.min(1, dt * 5);
        this.fase += this.fart * dt * 2.3;
        this.vri += (0 - this.vri) * Math.min(1, dt * 6);
        this.nikk += (0 - this.nikk) * Math.min(1, dt * 6);
        const p = {
            x: this.x + Math.sin(this.r) * this.fart * dt,
            z: this.z + Math.cos(this.r) * this.fart * dt,
        };
        // Står den fast, går den tvers gjennom til den er fri igjen.
        if (this.fast < 1) this.s.kolliderer(p, 0.25, this.y);
        const flyttet = Math.hypot(p.x - this.x, p.z - this.z);
        this.fast = klem(this.fast + (flyttet < this.fart * dt * 0.35 ? dt : -dt * 0.6), 0, 2);
        this.x = p.x;
        this.z = p.z;
        this.y = bland(this.y, Math.max(bakke(p.x, p.z), vannflate(p.x, p.z) - 0.4), dt * 14);
    }
    private naer(x: number, z: number) {
        const f = this.til!;
        return Math.hypot(f.x - x, f.z - z) < FUNNSLAG[f.slag].rad + 2;
    }
    tegn(flokk: Flokk, gloen: Gloen) {
        const t = felles.tid.value,
            v = this.vis * this.vis * (3 - 2 * this.vis),
            h = klem((this.fart - 3) / 4, 0, 1),
            // Den bykser gjennom gresset, så du ser den hele veien.
            opp = Math.sin(Math.PI * klem(this.sprett, 0, 1)),
            loft = Math.max(0, Math.sin(this.fase)) * 0.55 * h + opp * 1.25 * (1 - h),
            s = 1.5 * v,
            bein =
                this.fart > 0.4
                    ? Math.sin(this.fase) * (0.5 + 0.5 * h)
                    : Math.sin(this.fase) * 0.0001;
        flokk.legg(
            { x: this.x, y: this.y + loft, z: this.z, r: this.r, s },
            [bein, this.nikk, this.vri, 0],
            -Math.cos(this.fase) * 0.22 * h -
                Math.cos(Math.PI * klem(this.sprett, 0, 1)) * 0.4 * opp * (1 - h)
        );
        const w = -1.42;
        gloen(
            this.x + Math.sin(this.r) * w,
            this.y + loft + 0.92 * v,
            this.z + Math.cos(this.r) * w,
            1.5 + 0.2 * Math.sin(t * 4),
            GULL,
            0.55 * v
        );
        for (let k = 0; k < 4; k++) {
            const u = (t * 0.6 + k * 0.25) % 1;
            gloen(
                this.x + Math.sin(this.r) * (w - u * 1.2 * h) + Math.sin(k * 2 + t) * 0.25,
                this.y + 0.95 + u * 0.9,
                this.z + Math.cos(this.r) * (w - u * 1.2 * h) + Math.cos(k * 3 + t) * 0.25,
                0.3 * (1 - u),
                GULL,
                1.1 * v
            );
        }
    }
}
