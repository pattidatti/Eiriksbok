// De sjeldne, store øyeblikkene: fuglen som flyr over landet og mister ei fjær, hvalen som spretter
// opp av havet, og stjerneskuddet som lander et sted i nærheten. De kommer av seg selv, og aldri ofte.

import * as T from 'three';
import { lyd } from '../lyd';
import { opptatt } from '../regler/funn';
import { BYRADIUS, bakke, hoyde, vannflate } from '../regler/kart';
import { nykommer } from '../regler/rolig';
import { gjor, teller } from '../regler/spiller';
import { bland, jevn, klem } from '../regler/tall';
import type { Spill } from '../spill';
import { GLO, Mange, felles, fro, ny, stoff } from './bygg';
import { Flokk, dyrestoff } from './dyremodeller';
import type { Deler } from './smaa';
import { Stormfugl } from './stormfugl';

type Skatt = { x: number; y: number; z: number; t: number; hva: 'fjaer' | 'stjerne' };
const BLAA = new T.Color('#a9dcff'),
    HVIT = new T.Color('#ffffff'),
    GULL = new T.Color('#ffe09a'),
    F = new T.Color();
/** Så mange ganger gir skatten et lysfrø. Etterpå gir den mynter. */
const MED_FRO = 3;
/** Stjerneskuddet bruker så lang tid på veien ned. */
const FALL = 1.7;

const stjerneform = () => {
    fro(31);
    const b = ny();
    for (let i = 0; i < 5; i++) {
        const a = (i / 5) * 6.283;
        b.legg(
            new T.ConeGeometry(0.24, 0.62, 4),
            GLO,
            Math.sin(a) * 0.3,
            Math.cos(a) * 0.3,
            0,
            0,
            0,
            -a
        );
    }
    b.legg(new T.IcosahedronGeometry(0.32, 1), GLO, 0, 0, 0);
    return b.geo(0);
};
const fjaerform = () => {
    fro(32);
    const b = ny(),
        c = ['#1f6f8c', '#2f93a3', '#48b7b4', '#8fd9c4', '#ffd98a'];
    for (let i = 0; i < 12; i++) {
        const u = i / 11;
        for (const s of [-1, 1])
            b.boks(
                0.3 * Math.sin(0.35 + u * 2.6),
                0.02,
                0.12,
                c[Math.min(4, Math.floor(u * 5))],
                s * 0.13 * Math.sin(0.35 + u * 2.6),
                Math.sin(u * 2) * 0.12,
                -0.6 + u * 1.25,
                0,
                s * -0.5
            );
    }
    return b.boks(0.035, 0.035, 1.6, '#fff4dc', 0, 0.07, -0.1, -0.08).geo(0);
};

export class Stunder {
    private s: Spill;
    private mat = dyrestoff();
    private ting = stoff();
    private fuglen: Flokk | null = null;
    private hvalen: Flokk | null = null;
    private stjerne: Mange;
    private fjaer: Mange;
    private skatter: Skatt[] = [];
    /** Skum og sprut i havet. Er `n` under null, står det rett opp som ei blåst. */
    private plask: { x: number; z: number; t: number; s: number; n: number }[] = [];
    private rnd = Math.random;
    /** Fuglen som bærer deg. */
    readonly ri: Stormfugl;

    /** Sekunder til neste gang, og hvor langt den er kommet nå. */
    private fugl = { om: 150 + Math.random() * 90, t: -1, x: 0, z: 0, y: 0, v: 0, slapp: false };
    private hval = { om: 14, t: -1, x: 0, z: 0, v: 0, hopp: true, plask: 0 };
    private skudd = { om: 40 + Math.random() * 50, t: -1, x: 0, y: 0, z: 0, v: 0 };

    private enkel: boolean;
    constructor(s: Spill, hoy: boolean) {
        this.s = s;
        this.enkel = !hoy;
        this.ri = new Stormfugl(s);
        this.stjerne = new Mange(s.ute, stjerneform(), 3, this.ting, false);
        this.fjaer = new Mange(s.ute, fjaerform(), 3, this.ting);
    }
    steg(dt: number, oy: { x: number; z: number } | null) {
        this.ri.steg(dt, oy);
        for (const p of this.plask) p.t += dt;
        this.plask = this.plask.filter((p) => p.t < 2.6);
        this.flyr(dt);
        this.svommer(dt);
        this.faller(dt);
        const s = this.s,
            j = s.jeg;
        this.skatter = this.skatter.filter((q) => {
            q.t += dt;
            // Fjæra daler sakte ned og gynger på veien.
            if (q.hva === 'fjaer') {
                const g = Math.max(bakke(q.x, q.z), vannflate(q.x, q.z)) + 0.5;
                if (q.y > g) {
                    q.y = Math.max(g, q.y - dt * 2.6);
                    q.x += Math.sin(q.t * 1.5) * dt * 1.6;
                    q.z += Math.cos(q.t * 1.2) * dt * 1.2;
                }
            }
            if (Math.hypot(q.x - j.x, q.y - j.y - 0.6, q.z - j.z) < 1.9) {
                this.ta(q);
                return false;
            }
            return q.t < 260;
        });
    }
    private ta(q: Skatt) {
        const s = this.s,
            n = teller(s.sp, q.hva);
        gjor(s.sp, q.hva);
        lyd('seier', 0.45);
        s.effekter.sprut(q.x, q.y + 0.3, q.z, 30, ['#a9dcff', '#ffffff', '#ffe09a'], {
            fart: 5,
            opp: 8,
            s: 0.16,
            liv: 1.2,
            glo: true,
        });
        if (n < MED_FRO) s.faLysfro(q.x, q.y + 0.8, q.z);
        else s.faPenger(20, q.x, q.y + 0.8, q.z);
        if (q.hva === 'stjerne') s.slippTing('stjernemalm', 2, q.x, q.y + 0.5, q.z);
        s.tavle.endret();
    }

    /* ---------- fuglen ---------- */
    private flyr(dt: number) {
        const f = this.fugl,
            { x, y, z } = this.s.jeg;
        if (f.t < 0) {
            // På øya og den første dagen er det nok nytt fra før.
            if (nykommer(this.s.sp)) return;
            const g = this.s.sp.gjort;
            // Den første fjæra faller ikke lenge etter den første natta.
            if (!g.fjaer && g.sovet && !g.fjaerfall) f.om = Math.min(f.om, 40);
            if ((f.om -= dt) > 0 || felles.natt.value > 0.7 || this.ri.til !== 'borte') return;
            f.v = this.rnd() * 6.283;
            const side = (this.rnd() < 0.5 ? -1 : 1) * (9 + this.rnd() * 9);
            f.x = x + Math.cos(f.v) * side;
            f.z = z - Math.sin(f.v) * side;
            f.y = Math.max(y, bakke(x, z)) + 30;
            f.t = 0;
            f.slapp = false;
            lyd('lur', 0.35);
            return;
        }
        f.t += dt;
        const u = this.langs();
        // Den stiger over fjell og åser.
        const h = bakke(f.x + Math.sin(f.v) * (u + 22), f.z + Math.cos(f.v) * (u + 22)) + 24;
        f.y += (Math.max(h, Math.max(y, 4) + 27) - f.y) * Math.min(1, dt * 0.7);
        if (!f.slapp && u > -12) {
            f.slapp = true;
            lyd('puff', 1);
            lyd('lur', 0.6);
            this.s.kamera.stot(0.05);
            // Den første faller rett foran deg, så du ikke går glipp av den.
            const forst = !teller(this.s.sp, 'fjaerfall') && !teller(this.s.sp, 'fjaer'),
                mot = this.s.kamera.vend;
            gjor(this.s.sp, 'fjaerfall');
            this.skatter.push({
                x: forst ? x + Math.sin(mot) * 11 : f.x + Math.sin(f.v) * 10,
                y: forst ? y + 13 : f.y - 3,
                z: forst ? z + Math.cos(mot) * 11 : f.z + Math.cos(f.v) * 10,
                t: 0,
                hva: 'fjaer',
            });
        }
        // Svever du inn over ryggen på den, blir du med.
        const bx = f.x + Math.sin(f.v) * u,
            bz = f.z + Math.cos(f.v) * u,
            { kropp } = this.s;
        if (
            (kropp.modus === 'sveve' || kropp.modus === 'luft') &&
            Math.hypot(bx - x, bz - z) < 5 &&
            Math.abs(y - f.y - 1) < 3.5
        ) {
            this.ri.fang(bx, f.y, bz, f.v);
            f.t = -1;
            f.om = 400;
            return;
        }
        if (u > 330) {
            f.t = -1;
            f.om = 320 + this.rnd() * 260;
        }
    }
    /** Hvor langt fuglen er fra der den passerer deg. */
    private langs() {
        return -260 + this.fugl.t * 17;
    }

    /* ---------- hvalen ---------- */
    private svommer(dt: number) {
        const h = this.hval,
            s = this.s,
            { x, z } = s.jeg;
        if (h.t < 0) {
            if ((h.om -= dt) > 0) return;
            h.om = 6;
            // Finn dypt hav foran deg, ellers et sted rundt deg.
            for (let k = 0; k < 7; k++) {
                const v = s.kamera.vend + (k % 2 ? 1 : -1) * k * 0.3 + (this.rnd() - 0.5) * 0.3,
                    d = 40 + this.rnd() * 34,
                    a = x + Math.sin(v) * d,
                    b = z + Math.cos(v) * d;
                if (hoyde(a, b) > -6 || vannflate(a, b) > 0.8) continue;
                h.v = v + 1.57 + (this.rnd() - 0.5) * 0.8;
                const c = a + Math.sin(h.v) * 22,
                    e = b + Math.cos(h.v) * 22;
                if (hoyde(c, e) > -6) continue;
                h.x = a;
                h.z = b;
                h.t = 0;
                h.plask = 0;
                h.hopp = this.rnd() < 0.6;
                break;
            }
            return;
        }
        h.t += dt;
        const p = this.hvalhoyde(),
            nese = 8;
        if (h.hopp) {
            if ((h.plask === 0 && p.y > -2.4) || (h.plask === 1 && h.t > 2.2 && p.y < 0.6)) {
                h.plask++;
                this.plask.push({
                    x: p.x + Math.sin(h.v) * nese,
                    z: p.z + Math.cos(h.v) * nese,
                    t: 0,
                    s: h.plask === 1 ? 0.9 : 1.6,
                    n: h.plask === 1 ? 22 : 44,
                });
                lyd('skvulp', h.plask === 1 ? 0.5 : 1);
                if (h.plask === 2) lyd('dunk', 0.5);
            }
        } else if (!h.plask && h.t > 1.2) {
            // Den puster ut: en høy sky av dråper.
            h.plask = 1;
            lyd('damp', 0.5);
            this.plask.push({
                x: p.x + Math.sin(h.v) * 6,
                z: p.z + Math.cos(h.v) * 6,
                t: 0,
                s: 0.4,
                n: -26,
            });
        }
        if (h.t > (h.hopp ? 4.4 : 8)) {
            h.t = -1;
            h.om = 22 + this.rnd() * 40;
        }
    }
    private hvalhoyde() {
        const h = this.hval;
        if (h.hopp) {
            const u = h.t / 3.6,
                l = u * 24;
            return {
                x: h.x + Math.sin(h.v) * l,
                y: -9 + Math.sin(Math.min(1.12, u) * Math.PI) * 17,
                z: h.z + Math.cos(h.v) * l,
                vipp: -1.15 * Math.cos(Math.min(1.12, u) * Math.PI),
                rull: Math.max(0, u - 0.35) * 2.1,
            };
        }
        const u = h.t / 8;
        return {
            x: h.x + Math.sin(h.v) * u * 26,
            y: -4 + Math.sin(u * Math.PI) * 3.3,
            z: h.z + Math.cos(h.v) * u * 26,
            vipp: -0.34 * Math.cos(u * Math.PI),
            rull: 0,
        };
    }

    /* ---------- stjerneskuddet ---------- */
    private faller(dt: number) {
        const q = this.skudd,
            s = this.s,
            { x, z } = s.jeg;
        if (q.t < 0) {
            if (felles.natt.value < 0.6 || Math.hypot(x, z) < BYRADIUS - 10) return;
            if ((q.om -= dt) > 0) return;
            q.om = 3;
            for (let k = 0; k < 8; k++) {
                const v = s.kamera.vend + (this.rnd() - 0.5) * 1.5,
                    d = 38 + this.rnd() * 34,
                    a = x + Math.sin(v) * d,
                    b = z + Math.cos(v) * d,
                    h = hoyde(a, b);
                if (h < 1.5 || vannflate(a, b) > h - 0.2 || opptatt(a, b, 2)) continue;
                if (Math.abs(hoyde(a + 2, b) - hoyde(a - 2, b)) > 2) continue;
                q.x = a;
                q.z = b;
                q.y = bakke(a, b);
                q.v = v + (this.rnd() < 0.5 ? 1 : -1) * (0.7 + this.rnd() * 0.5);
                q.t = 0;
                lyd('ring', 0.4);
                break;
            }
            return;
        }
        const for_ = q.t;
        q.t += dt;
        if (for_ < FALL && q.t >= FALL) {
            s.natur.rydd(q.x, q.z, 2);
            const d = Math.hypot(q.x - x, q.z - z);
            s.kamera.stot(klem(0.35 - d * 0.004, 0.05, 0.3));
            lyd('brann', 0.6);
            lyd('dunk', 0.6);
            for (const [n, fart, opp] of [
                [40, 9, 9],
                [24, 3, 15],
            ])
                s.effekter.sprut(q.x, q.y + 0.4, q.z, n, ['#a9dcff', '#ffffff', '#ffe09a'], {
                    fart,
                    opp,
                    s: 0.22,
                    liv: 1.5,
                    glo: true,
                });
            this.skatter.push({ x: q.x, y: q.y + 0.75, z: q.z, t: 0, hva: 'stjerne' });
        }
        if (q.t > FALL + 0.6) {
            q.t = -1;
            q.om = 190 + this.rnd() * 160;
        }
    }

    tegn(
        d: Deler,
        soyle: (
            x: number,
            y: number,
            z: number,
            b: number,
            h: number,
            f: T.Color,
            v: number
        ) => void
    ) {
        const t = felles.tid.value,
            f = this.fugl,
            h = this.hval,
            q = this.skudd;
        this.stjerne.tom();
        this.fjaer.tom();
        this.fuglen?.tom();
        this.hvalen?.tom();
        if (this.ri.til !== 'borte') {
            this.fuglen ??= new Flokk(
                this.s.ute,
                'stormfugl',
                1,
                this.mat,
                !this.enkel,
                this.enkel
            );
            this.ri.tegn(this.fuglen, d.gloen);
        } else if (f.t >= 0) {
            this.fuglen ??= new Flokk(
                this.s.ute,
                'stormfugl',
                1,
                this.mat,
                !this.enkel,
                this.enkel
            );
            const u = this.langs(),
                // Noen tunge slag, og så glir den.
                slag = jevn(Math.sin(f.t * 0.8), -0.2, 0.3);
            this.fuglen.legg(
                { x: f.x + Math.sin(f.v) * u, y: f.y, z: f.z + Math.cos(f.v) * u, r: f.v, s: 9.5 },
                [Math.sin(t * 1.4) * 0.3, 0, 0, 0.06 + Math.sin(f.t * 2.7) * 0.42 * slag],
                -Math.cos(f.t * 2.7) * 0.05 * slag,
                Math.sin(f.t * 0.5) * 0.12,
                GULL
            );
            // Lyset i halen blir hengende et øyeblikk.
            for (let k = 0; k < 10; k++) {
                const w = u - 14 - k * 3;
                d.gloen(
                    f.x + Math.sin(f.v) * w + Math.sin(k * 2.4 + t) * 1.4,
                    f.y + Math.sin(k + t * 2) * 0.8,
                    f.z + Math.cos(f.v) * w + Math.cos(k * 1.9 + t) * 1.4,
                    1.3 - k * 0.1,
                    GULL,
                    0.9 - k * 0.08
                );
            }
        }
        if (h.t >= 0) {
            this.hvalen ??= new Flokk(this.s.ute, 'hval', 1, this.mat, false, this.enkel);
            const p = this.hvalhoyde();
            this.hvalen.legg(
                { x: p.x, y: p.y, z: p.z, r: h.v, s: 3.3 },
                [0, Math.sin(h.t * 2.4) * 0.4, 0, 0.25 + Math.sin(h.t * 1.8) * 0.3],
                p.vipp,
                p.rull,
                HVIT
            );
        }
        for (const p of this.plask)
            for (let k = 0; k < Math.abs(p.n); k++) {
                const a = k * 2.4,
                    v = 0.35 + ((k * 0.618) % 1) * 0.65,
                    blaast = p.n < 0,
                    u = p.t - (blaast ? k * 0.03 : 0);
                if (u < 0) continue;
                const ut = (blaast ? 1.1 * u : 9.5 * v * u) * p.s,
                    y =
                        (blaast
                            ? 21 * v * u - 5 * u * u
                            : 17 * (1.15 - v * 0.6) * u - 9.8 * u * u) * p.s,
                    liv = 1 - jevn(u, 0.7, 2.2);
                if (y < -0.6 || liv <= 0) continue;
                d.gloen(
                    p.x + Math.sin(a) * ut,
                    y + 0.4,
                    p.z + Math.cos(a) * ut,
                    (2.2 + (k % 4) * 0.8 + u * 2.4) * p.s * (blaast ? 1.6 : 1),
                    HVIT,
                    0.75 * liv
                );
            }
        // Skumringen som brer seg utover der hvalen gikk ned.
        for (const p of this.plask)
            for (let k = 0; k < 14 && p.n > 0; k++) {
                const a = k * 0.449,
                    R = (2 + p.t * 5) * p.s;
                d.gloen(
                    p.x + Math.sin(a) * R,
                    0.35,
                    p.z + Math.cos(a) * R,
                    2.6 * p.s,
                    HVIT,
                    0.4 * (1 - p.t / 2.6)
                );
            }
        if (q.t >= 0 && q.t < FALL) {
            const u = q.t / FALL;
            for (let k = 0; k < 22; k++) {
                const w = 1 - u + k * 0.012;
                d.gloen(
                    q.x + Math.sin(q.v) * w * 150,
                    q.y + 0.8 + w * 120,
                    q.z + Math.cos(q.v) * w * 150,
                    bland(6.5, 0.8, k / 22),
                    k < 3 ? HVIT : BLAA,
                    1.6 * (1 - k / 22)
                );
            }
        }
        for (const p of this.skatter) {
            const liv = 1 - jevn(p.t, 230, 258),
                g = Math.sin(t * 2 + p.x) * 0.12;
            if (p.hva === 'stjerne') {
                this.stjerne.legg(p.x, p.y + g + 0.15, p.z, t * 1.1, 1.15 * liv, 0, 0);
                d.gloen(p.x, p.y + g + 0.15, p.z, 4.5 + Math.sin(t * 3) * 0.5, BLAA, 0.8 * liv);
                d.gloen(p.x, p.y + g + 0.15, p.z, 1.8, HVIT, 0.7 * liv);
                soyle(p.x, p.y - 0.6, p.z, 3.4, 26, BLAA, 0.9 * liv);
            } else {
                this.fjaer.legg(
                    p.x,
                    p.y + g * 0.5,
                    p.z,
                    t * 0.8,
                    1.25 * liv,
                    0.35 + Math.sin(p.t * 1.5) * 0.35,
                    Math.sin(p.t * 1.1) * 0.4
                );
                d.gloen(p.x, p.y, p.z, 3 + Math.sin(t * 3) * 0.4, GULL, 0.7 * liv);
                soyle(p.x, p.y - 0.4, p.z, 2, 9, GULL, 0.6 * liv);
            }
            for (let k = 0; k < 4; k++) {
                const u = (t * 0.4 + k * 0.25) % 1;
                d.gloen(
                    p.x + Math.sin(k * 2.2 + t) * 0.7,
                    p.y + u * 2,
                    p.z + Math.cos(k * 2.9 + t) * 0.7,
                    0.35 * (1 - u) * liv,
                    F.copy(p.hva === 'stjerne' ? BLAA : GULL),
                    1.4
                );
            }
        }
        for (const m of [this.stjerne, this.fjaer]) {
            m.ferdig();
            m.m.visible = m.m.count > 0;
        }
        this.fuglen?.ferdig();
        this.hvalen?.ferdig();
    }
    dispose() {
        this.fuglen?.dispose();
        this.hvalen?.dispose();
        for (const m of [this.stjerne, this.fjaer]) {
            m.m.geometry.dispose();
            m.m.dispose();
        }
        this.mat.dispose();
        this.ting.dispose();
    }
}
