// Stormfuglen: står du på ei øy som svever, kommer den og henger i lufta ved kanten.
// Hopper du opp, bærer den deg over landet. Du styrer hvor, og hopper av når du vil.

import * as T from 'three';
import { lyd } from '../lyd';
import { bakke, vannflate } from '../regler/kart';
import { gjor } from '../regler/spiller';
import { bland, jevn, klem, vinkel } from '../regler/tall';
import type { Spill } from '../spill';
import { felles } from './bygg';
import type { Flokk } from './dyremodeller';
import type { Gloen } from './dyr';

const GULL = new T.Color('#ffe09a'),
    /** Størrelsen når den bærer deg, og hvor høyt ryggen er over midten. */
    STOR = 6;
export const RYGG = 0.55;
/** Så lenge orker den å bære deg, i sekunder. */
const TUR = 70,
    FART = 16;

export class Stormfugl {
    private s: Spill;
    til: 'borte' | 'venter' | 'opp' | 'rir' | 'drar' = 'borte';
    private x = 0;
    private y = 0;
    private z = 0;
    private v = 0;
    private krenk = 0;
    private vipp = 0;
    private t = 0;
    private staatt = 0;
    private fra = { x: 0, y: 0, z: 0 };
    private ut = 0;
    private slag = 1;
    private fase = 0;
    constructor(s: Spill) {
        this.s = s;
    }
    get oppe() {
        return this.til === 'rir' || this.til === 'opp';
    }
    /** Tar over for fuglen som flyr forbi, når du lander på ryggen dens. */
    fang(x: number, y: number, z: number, v: number) {
        Object.assign(this, { x, y, z, v, ut: v, krenk: 0, vipp: 0 });
        this.opp();
    }
    private opp() {
        const { x, y, z } = this.s.jeg;
        this.fra = { x, y, z };
        this.til = 'opp';
        this.t = 0;
        lyd('hopp', 1);
        lyd('puff', 0.8);
        this.s.kamera.drag(8);
    }
    private av() {
        const { kropp, jeg: j, kamera } = this.s;
        j.gjor = null;
        j.hopp = 0;
        kamera.ekstra = 0;
        this.til = 'drar';
        this.t = 0;
        kropp.v.x = Math.sin(this.v) * 9;
        kropp.v.z = Math.cos(this.v) * 9;
        kropp.pust = kropp.maks;
        kropp.slapp = false;
        if (kropp.harVinge) kropp.svev();
        lyd('puff', 1);
    }
    bruk() {
        const j = this.s.jeg;
        return this.til === 'venter' &&
            this.t > 1 &&
            Math.hypot(this.x - j.x, this.z - j.z) < 15 &&
            Math.abs(this.y - j.y) < 6
            ? { tekst: 'Hopp opp på fuglen', gjor: () => this.opp() }
            : null;
    }

    /** `oy` er midten av øya du står på, hvis du står på ei. */
    steg(dt: number, oy: { x: number; z: number } | null) {
        const s = this.s,
            { jeg: j, kropp } = s;
        this.t += dt;
        this.staatt = oy ? Math.min(3, this.staatt + dt) : Math.max(0, this.staatt - dt * 0.5);
        if (s.hule) {
            if (this.oppe) this.av();
            this.til = 'borte';
            return;
        }
        switch (this.til) {
            case 'borte':
                if (!oy || this.staatt < 1.4 || felles.natt.value > 0.95) return;
                this.v = s.kamera.vend + Math.PI + 0.5;
                this.x = oy.x - Math.sin(this.v) * 130;
                this.z = oy.z - Math.cos(this.v) * 130;
                this.y = j.y + 26;
                this.til = 'venter';
                this.t = -60;
                lyd('lur', 0.6);
                return;
            case 'venter': {
                if (!oy && this.staatt <= 0) {
                    this.til = 'drar';
                    this.t = 0;
                    return;
                }
                const mx = oy?.x ?? this.x,
                    mz = oy?.z ?? this.z,
                    a = Math.atan2(j.x - mx, j.z - mz),
                    gx = oy ? mx + Math.sin(a) * 19.5 : this.x,
                    gz = oy ? mz + Math.cos(a) * 19.5 : this.z,
                    d = Math.hypot(gx - this.x, gz - this.z),
                    // Den svinger rundt øya, ikke gjennom den.
                    inn = Math.atan2(this.x - mx, this.z - mz),
                    rundt = inn + klem(vinkel(inn, a), -0.5, 0.5),
                    R = Math.max(19.5, Math.hypot(this.x - mx, this.z - mz) - 14),
                    mot =
                        d > 5
                            ? Math.atan2(
                                  mx + Math.sin(rundt) * R - this.x,
                                  mz + Math.cos(rundt) * R - this.z
                              )
                            : Math.atan2(j.x - this.x, j.z - this.z),
                    fart = d > 5 ? klem(d * 0.7, 6, 21) : 0,
                    sving = klem(vinkel(this.v, mot), -1.9 * dt, 1.9 * dt);
                this.v += sving;
                if (d > 5) {
                    this.x += Math.sin(this.v) * fart * dt;
                    this.z += Math.cos(this.v) * fart * dt;
                    if (this.t > 0) this.t = -1;
                } else {
                    this.x += (gx - this.x) * Math.min(1, dt * 1.6);
                    this.z += (gz - this.z) * Math.min(1, dt * 1.6);
                    if (this.t < 0) this.t = 0;
                }
                const y = j.y - 0.1 + Math.sin(s.naa * 1.9) * 0.35 + klem(d - 8, 0, 30) * 0.5;
                this.y += (y - this.y) * Math.min(1, dt * 1.5);
                this.krenk += (klem(-sving / dt, -1, 1) * 0.32 - this.krenk) * Math.min(1, dt * 3);
                // Når den står stille i lufta, reiser den brystet og slår hardt.
                this.vipp += ((d > 5 ? 0 : -0.42) - this.vipp) * Math.min(1, dt * 2.4);
                this.slag += ((d > 5 ? 0.6 : 1.25) - this.slag) * Math.min(1, dt * 2);
                this.flaks(dt, d > 5 ? 3 : 5.4);
                return;
            }
            case 'opp': {
                const u = Math.min(1, this.t / 0.75),
                    p = this.rygg();
                this.vipp += (0 - this.vipp) * Math.min(1, dt * 3);
                kropp.stopp();
                j.x = bland(this.fra.x, p.x, u);
                j.z = bland(this.fra.z, p.z, u);
                j.y = bland(this.fra.y, p.y, u) + Math.sin(u * Math.PI) * 3.4;
                j.vilR = Math.atan2(p.x - this.fra.x, p.z - this.fra.z);
                this.flaks(dt, 5);
                if (u < 1) return;
                this.til = 'rir';
                this.t = 0;
                this.ut = this.v + (oy ? Math.PI * 0.85 : 0);
                j.kvetsj = 0.25;
                if (!s.sp.gjort.fugl)
                    s.tavle.nyttSted('Stormfuglen', 'Styr dit du vil. Hopp av når du vil sveve');
                gjor(s.sp, 'fugl');
                s.gaXp('klatre', 30);
                lyd('lur', 0.7);
                lyd('niva', 0.7);
                return;
            }
            case 'rir':
                return this.flyr(dt);
            case 'drar':
                this.y += dt * 7;
                this.x += Math.sin(this.v) * 18 * dt;
                this.z += Math.cos(this.v) * 18 * dt;
                this.krenk += (0 - this.krenk) * Math.min(1, dt * 2);
                this.vipp += (-0.12 - this.vipp) * Math.min(1, dt * 2);
                this.flaks(dt, 3.2);
                if (this.t > 14) this.til = 'borte';
        }
    }
    private flyr(dt: number) {
        const s = this.s,
            { jeg: j, kropp } = s,
            q = s.retning();
        // Et hopp, eller en fugl som er sliten: da svever du videre selv.
        if (kropp.vy > 5 || j.slag >= 0 || this.t > TUR) return this.av();
        if (this.t > TUR - 4 && this.t - dt <= TUR - 4) lyd('lur', 0.5);
        const vil = this.t < 1.6 ? this.ut : q.l > 0.15 ? q.r : this.v,
            maks = this.t < 1.6 ? 2.1 : 0.95,
            sving = klem(vinkel(this.v, vil) * 1.6, -maks, maks);
        this.krenk += (-sving * 0.55 - this.krenk) * Math.min(1, dt * 2.6);
        this.v += (this.t < 1.6 ? sving : (-this.krenk / 0.55) * 0.9) * dt;
        const fart = FART * klem(0.5 + this.t * 0.4, 0, 1);
        this.x += Math.sin(this.v) * fart * dt;
        this.z += Math.cos(this.v) * fart * dt;
        // Den holder god høyde over det som kommer.
        let h = 0;
        for (const a of [8, 26, 48]) {
            const x = this.x + Math.sin(this.v) * a,
                z = this.z + Math.cos(this.v) * a;
            h = Math.max(h, bakke(x, z), vannflate(x, z));
        }
        const vy = klem((h + 36 - this.y) * 0.45, -4.5, 13);
        this.y += vy * dt;
        this.vipp += (klem(-vy * 0.04, -0.4, 0.16) - this.vipp) * Math.min(1, dt * 2);
        this.slag +=
            ((vy > 2 ? 1.1 : jevn(Math.sin(this.t * 0.7), -0.1, 0.4) * 0.75) - this.slag) *
            Math.min(1, dt * 2);
        this.flaks(dt, vy > 2 ? 4 : 2.9);
        const p = this.rygg();
        kropp.stopp();
        j.x = p.x;
        j.y = p.y;
        j.z = p.z;
        j.r = j.vilR = this.v;
        j.gjor = 'ri';
        j.hopp = 0;
        j.fart = j.luft = j.vy = 0;
        s.usaarbar = Math.max(s.usaarbar, 0.4);
        s.kamera.ekstra = 7;
        s.kamera.vend += vinkel(s.kamera.vend, this.v) * Math.min(1, dt * 0.9);
    }
    /** Et slag med vingene, med et sus når de går ned. */
    private flaks(dt: number, takt: number) {
        const for_ = this.fase;
        this.fase += dt * takt;
        if (this.slag > 0.5 && Math.floor(for_ / 6.283) !== Math.floor(this.fase / 6.283)) {
            const { x, z } = this.s.jeg,
                d = Math.hypot(this.x - x, this.z - z);
            lyd('puff', 0.5 * this.slag * klem(1.2 - d / 60, 0, 1));
        }
    }
    /** Der du sitter, mellom vingene. */
    private rygg() {
        const f = -0.02 * STOR + Math.sin(-this.vipp) * 0.6;
        return {
            x: this.x + Math.sin(this.v) * f,
            y: this.y + RYGG,
            z: this.z + Math.cos(this.v) * f,
        };
    }
    tegn(flokk: Flokk, gloen: Gloen) {
        if (this.til === 'borte') return false;
        const t = felles.tid.value;
        flokk.legg(
            { x: this.x, y: this.y, z: this.z, r: this.v, s: STOR },
            [Math.sin(t * 1.4) * 0.3, 0, 0, 0.08 + Math.sin(this.fase) * 0.5 * this.slag],
            this.vipp,
            this.krenk,
            GULL
        );
        for (let k = 0; k < 8; k++) {
            const w = -9 - k * 2;
            gloen(
                this.x + Math.sin(this.v) * w + Math.sin(k * 2.4 + t) * 0.9,
                this.y + Math.sin(k + t * 2) * 0.5,
                this.z + Math.cos(this.v) * w + Math.cos(k * 1.9 + t) * 0.9,
                0.9 - k * 0.08,
                GULL,
                0.8 - k * 0.09
            );
        }
        return true;
    }
}
