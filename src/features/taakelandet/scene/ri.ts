// Å ri: står du stille, kommer hjorten bort til deg. Da kan du sette deg opp.
// Etterpå er den din. Den følger deg dit du går, og den er der neste gang du spiller også.

import * as T from 'three';
import { lyd } from '../lyd';
import { bakke, BYRADIUS, vannflate } from '../regler/kart';
import { gjor } from '../regler/spiller';
import { klem, vinkel } from '../regler/tall';
import type { Spill } from '../spill';
import type { Dyr } from './dyr';
import type { Dyreslag } from './dyremodeller';

type Ridbar = {
    navn: string;
    /** Hvor høyt ryggen er, og hvor langt fram på dyret du sitter. */
    rygg: number;
    fram: number;
    /** Hvor mye fortere og høyere du kommer enn til fots. */
    fart: number;
    spenst: number;
    pels: T.Color;
};
export const RIDBARE: Partial<Record<Dyreslag, Ridbar>> = {
    hjort: {
        navn: 'hjorten',
        rygg: 1.5,
        fram: 0.02,
        fart: 2,
        spenst: 1.25,
        pels: new T.Color('#9a5f38'),
    },
    hind: {
        navn: 'hinden',
        rygg: 1.5,
        fram: 0.02,
        fart: 1.9,
        spenst: 1.3,
        pels: new T.Color('#b87c4a'),
    },
    // Geita er ikke raskest, men ingen hopper som den.
    geit: {
        navn: 'geita',
        rygg: 1.26,
        fram: 0,
        fart: 1.55,
        spenst: 1.65,
        pels: new T.Color('#f7f2ea'),
    },
};
const SLAG: Dyreslag[] = ['hjort', 'hind', 'geit'],
    /** Hofta til figuren når den sitter, over føttene. */
    HOFTE = 0.5;

export class Ridet {
    /** Dyret som er ditt. */
    venn: Dyr | null = null;
    /** Sitter du på det akkurat nå? */
    oppe = false;
    /** Et vilt dyr som er nysgjerrig på deg. */
    nys: Dyr | null = null;
    private s: Spill;
    private nytt: (slag: Dyreslag, x: number, z: number, flokk: string) => Dyr;
    private stille = 0;
    private staar = 0;
    private satte = 0;
    private gaar = false;
    /** Spranget akkurat nå: hvor høyt dyret er over bakken, og hvor mye det vipper. */
    loft = 0;
    vipp = 0;
    constructor(s: Spill, nytt: Ridet['nytt']) {
        this.s = s;
        this.nytt = nytt;
    }
    /** Når dyret vipper om føttene, flytter ryggen seg så mye framover. */
    get fram() {
        const d = this.venn!;
        return Math.sin(this.vipp) * (RIDBARE[d.slag]?.rygg ?? 0) * d.s;
    }
    /** Kledet på ryggen har fargen på klærne dine når dyret er ditt. Ellers er det som pelsen. */
    farge(d: Dyr) {
        return d === this.venn ? this.s.jeg.f.kjole : RIDBARE[d.slag]?.pels;
    }
    /** Er dyret for lite til å bære deg? */
    private kan(d: Dyr) {
        return !!RIDBARE[d.slag] && d.s > 0.8 && d.t !== 'borte';
    }

    /* ---------- opp og av ---------- */
    private opp(d: Dyr) {
        const s = this.s,
            j = s.jeg,
            q = RIDBARE[d.slag]!,
            ny = this.venn !== d;
        if (ny) {
            if (this.venn) this.venn.flokk = 'fri';
            this.venn = d;
            d.flokk = 'venn';
            s.sp.gjort.ridyr = SLAG.indexOf(d.slag) + 1;
            if (!s.sp.gjort.ri)
                s.tavle.nyttSted(
                    'Du har fått en venn',
                    `${q.navn[0].toUpperCase()}${q.navn.slice(1)} følger deg dit du går`
                );
        }
        gjor(s.sp, 'ri');
        s.tavle.endret();
        this.nys = null;
        this.oppe = true;
        this.satte = 0;
        this.staar = -1;
        j.x = d.x;
        j.z = d.z;
        j.r = j.vilR = d.r;
        j.kvetsj = 0.2;
        s.kropp.ekstra = q.fart;
        s.kropp.spenst = q.spenst;
        lyd('hopp', 0.8);
        lyd(ny ? 'niva' : 'puff', ny ? 0.8 : 0.5);
        s.kamera.drag(5);
        s.effekter.sprut(d.x, d.y + 2.2, d.z, ny ? 16 : 5, ['#ff8fa8', '#ffd0dc', '#fff2c4'], {
            fart: 2.2,
            opp: 3.4,
            s: 0.2,
            liv: 1,
            g: 3,
            glo: true,
        });
    }
    av() {
        const { s, venn } = this,
            j = s.jeg;
        if (!this.oppe) return;
        this.oppe = false;
        s.kropp.ekstra = s.kropp.spenst = 1;
        j.gjor = null;
        j.hopp = 0;
        if (!venn) return;
        venn.t = 'ro';
        venn.tid = 3;
        venn.x -= Math.cos(j.r) * 0.9;
        venn.z += Math.sin(j.r) * 0.9;
    }
    bruk() {
        const s = this.s,
            j = s.jeg;
        // Det folk har å si, og det du kan bruke, går foran.
        const annet = () =>
            !!s.samfunn.bruk() ||
            [...s.by.soner, ...s.samfunn.soner].some((q) => Math.hypot(q.x - j.x, q.z - j.z) < q.r);
        if (this.oppe)
            return this.staar > 0.5 && !annet()
                ? { tekst: 'Stig av', gjor: () => this.av() }
                : null;
        if (s.kropp.modus !== 'gaa') return null;
        for (const d of [this.venn, this.nys]) {
            if (!d || !this.kan(d) || Math.abs(d.y - j.y) > 1.6) continue;
            const a = Math.hypot(d.x - j.x, d.z - j.z);
            if (a > (d === this.venn ? 2.4 : 3.2)) continue;
            if (a > 1.2 && Math.cos(vinkel(j.r, Math.atan2(d.x - j.x, d.z - j.z))) < 0.4) continue;
            if (annet()) return null;
            return { tekst: `Ri på ${RIDBARE[d.slag]!.navn}`, gjor: () => this.opp(d) };
        }
        return null;
    }

    /* ---------- ett steg ---------- */
    steg(dt: number, dyr: Dyr[]) {
        const s = this.s,
            { kropp, jeg: j } = s;
        if (s.hule || s.nede > 0) return this.av();
        if (!this.venn) this.hent(dyr);
        if (!this.oppe) {
            // Lander du på ryggen til et dyr, sitter du.
            if (kropp.modus === 'luft' && kropp.vy < -1 && j.slag < 0)
                for (const d of dyr)
                    if (
                        this.kan(d) &&
                        Math.hypot(d.x - j.x, d.z - j.z) < 1.15 &&
                        Math.abs(j.y - d.y - 1.4) < 1
                    )
                        return this.opp(d);
            return this.nysgjerrig(dt, dyr);
        }
        const d = this.venn!,
            q = RIDBARE[d.slag]!,
            fart = Math.hypot(kropp.v.x, kropp.v.z),
            luft = kropp.modus === 'luft';
        this.satte += dt;
        this.staar = fart < 0.4 && !luft ? this.staar + dt : 0;
        if ((kropp.modus !== 'gaa' && !luft) || j.rull > 0 || j.slag >= 0) return this.av();
        d.x = j.x - Math.sin(j.r) * q.fram;
        d.z = j.z - Math.cos(j.r) * q.fram;
        d.y = j.y;
        d.r = j.r;
        d.fart = fart;
        d.vis = 1;
        d.t = 'ro';
        d.nikk += (0 - d.nikk) * Math.min(1, dt * 8);
        d.vri += (0 - d.vri) * Math.min(1, dt * 8);
        const for_ = d.fase;
        if (luft) d.fase += (vinkel(d.fase, 1.4) * dt) / 0.12;
        else d.fase += fart * dt * (fart > 5 ? 0.98 : 1.7);
        if (!luft && fart > 2 && Math.floor(for_ / Math.PI) !== Math.floor(d.fase / Math.PI)) {
            lyd('dunk', fart > 5 ? 0.13 : 0.06);
            if (fart > 5) s.stov(d.x, d.y, d.z, 3);
        }
        // Et lite hopp opp i sadelen, og så vugger du med i spranget.
        const inn = Math.min(1, this.satte / 0.28);
        j.gjor = 'ri';
        j.fart = j.luft = j.vy = 0;
        const sprang = klem((fart - 4) / 6, 0, 1),
            vipp = luft ? klem(-kropp.vy * 0.028, -0.28, 0.3) : -Math.cos(d.fase) * 0.15 * sprang;
        this.loft = luft ? 0 : Math.max(0, Math.sin(d.fase)) * 0.55 * sprang * d.s;
        this.vipp += (vipp - this.vipp) * Math.min(1, dt * 14);
        j.hopp = (q.rygg * d.s - HOFTE) * inn + Math.sin(inn * Math.PI) * 0.7 + this.loft;
    }
    /** Dyret ditt fra sist dukker opp når du er ute i naturen. */
    private hent(dyr: Dyr[]) {
        const s = this.s,
            n = s.sp.gjort.ridyr ?? 0;
        if (!n || Math.hypot(s.jeg.x, s.jeg.z) < BYRADIUS + 8) return;
        const d = this.nytt(SLAG[klem(n - 1, 0, 2)], s.jeg.x, s.jeg.z, 'venn');
        d.s = d.slag === 'hjort' ? 1.14 : 1;
        this.venn = d;
        this.bak(d, 8);
        dyr.push(d);
    }
    /** Setter dyret et tørt sted bak deg, der du ikke ser. */
    private bak(d: Dyr, a: number) {
        const { x, z } = this.s.jeg,
            r = this.s.kamera.vend;
        for (let k = 0; k < 9; k++) {
            const v = r + (k % 2 ? 1 : -1) * k * 0.35,
                nx = x + Math.sin(v) * a,
                nz = z + Math.cos(v) * a;
            if (vannflate(nx, nz) > bakke(nx, nz) - 0.1 && k < 8) continue;
            d.x = nx;
            d.z = nz;
            d.y = bakke(nx, nz);
            d.vis = 0;
            return;
        }
    }
    /** Står du helt stille, vinner nysgjerrigheten. */
    private nysgjerrig(dt: number, dyr: Dyr[]) {
        const s = this.s,
            j = s.jeg,
            n = this.nys;
        this.stille = s.farten < 0.3 && j.slag < 0 ? this.stille + dt : 0;
        if (n) {
            const a = Math.hypot(n.x - j.x, n.z - j.z);
            if (a > 34 || !dyr.includes(n) || (s.farten > 4.4 && a > 3.5) || j.slag >= 0)
                this.nys = null;
        } else if (this.stille > 1.1 && s.fiender.fare < 0.2) {
            let best = 27;
            for (const d of dyr) {
                const a = Math.hypot(d.x - j.x, d.z - j.z);
                if (d === this.venn || !this.kan(d) || a > best || d.hr < 0) continue;
                if (d.t === 'flykter' || Math.abs(d.y - j.y) > 6) continue;
                best = a;
                this.nys = d;
            }
        }
    }
    /** Styrer dyret ditt, og det som er nysgjerrig. Svarer hvor fort det vil gå, eller null for et vilt dyr. */
    vil(d: Dyr, dt: number): { fart: number; nikk: number; vri: number } | null {
        const j = this.s.jeg,
            a = Math.hypot(d.x - j.x, d.z - j.z),
            ser = klem(vinkel(d.r, Math.atan2(j.x - d.x, j.z - d.z)), -1.2, 1.2);
        if (d === this.nys) {
            d.t = 'ser';
            d.tid = 2;
            d.mx = j.x;
            d.mz = j.z;
            // Den nøler litt, går noen skritt, og snuser når den er framme.
            const nol = Math.sin(this.s.naa * 1.3 + d.s * 40) > 0.75 && a > 6;
            return {
                fart: a > 2.3 && !nol ? (a > 11 ? 3 : 1.7) : 0,
                nikk: a < 2.6 ? 0.55 + 0.2 * Math.sin(this.s.naa * 3) : 0.15,
                vri: ser,
            };
        }
        if (d !== this.venn) return null;
        d.t = 'ro';
        d.fase += dt * 0.6;
        const iByen = Math.hypot(j.x, j.z) < BYRADIUS + 6;
        if (iByen) return { fart: 0, nikk: Math.sin(d.fase * 0.35) > 0 ? 1.7 : 0, vri: 0 };
        if (a > 62) this.bak(d, 26);
        d.mx = j.x;
        d.mz = j.z;
        this.gaar = a > (this.gaar ? 5 : 9);
        return {
            fart: this.gaar ? klem((a - 3.5) * 0.9, 1.6, 12.5) : 0,
            nikk: !this.gaar && Math.sin(d.fase * 0.35) > 0.2 ? 1.7 : 0,
            vri: this.gaar ? 0 : ser * 0.8,
        };
    }
}
