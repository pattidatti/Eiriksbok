// Eleven skal alltid se seg selv i kamp. Her regnes det ut hvem som står mellom deg og kameraet, hvor bratt
// kameraet må se ned for å se over dem, og hvem som likevel må bli gjennomsiktige.

import type { Dyr, Kryp } from '../regler/kryp';
import { jevn, klem } from '../regler/tall';

/** Hvor brede og høye de er slik de tegnes: radien og toppen av hodet, i meter. */
const KROPP: Record<Dyr, [r: number, h: number]> = {
    ulv: [0.5, 0.95],
    tusse: [0.4, 1.3],
    edderkopp: [0.75, 1],
    troll: [1.7, 4.5],
    kjempe: [2, 6],
    gloso: [0.65, 1.2],
    draug: [0.45, 1.75],
    ork: [0.65, 1.95],
    gast: [0.5, 1.9],
    orm: [0.6, 1.15],
    stein: [0.85, 1.6],
};
/** Hodet, brystet og knærne dine, i meter over bakken. */
const DEG = [1.6, 1.05, 0.45];
/** Armene og kølla rekker lenger ut enn kroppen, og ingen skal bli gjennomsiktig for sent. */
const LUFT = 0.5;
/** Så bratt ser kameraet ned på det meste, under åpen himmel og i ei hule. Ute er det trekroner i veien. */
const BRATTEST = { ute: 0.78, hule: 1.02 };

type Punkt = { x: number; y: number; z: number };
/** Står en rund figur i veien for blikket fra `c` til punktet `t`? Bredden er `r`, og den rekker fra `y0` til `y1`. */
export const iVeien = (
    c: Punkt,
    t: Punkt,
    x: number,
    z: number,
    r: number,
    y0: number,
    y1: number
) => {
    const dx = t.x - c.x,
        dz = t.z - c.z,
        fx = c.x - x,
        fz = c.z - z,
        a = dx * dx + dz * dz,
        b = fx * dx + fz * dz,
        d = b * b - a * (fx * fx + fz * fz - r * r);
    if (a < 1e-6 || d <= 0) return false;
    const u0 = (-b - Math.sqrt(d)) / a,
        u1 = (-b + Math.sqrt(d)) / a;
    // Det siste stykket er deg selv.
    if (u1 < 0 || u0 > 0.985) return false;
    const h = (u: number) => c.y + (t.y - c.y) * klem(u, 0, 1),
        ha = h(u0),
        hb = h(u1);
    return Math.min(ha, hb) < y1 && Math.max(ha, hb) > y0;
};

export class Sikt {
    /** Så bratt må kameraet se ned for å se over dem som står mellom dere. Null når ingen gjør det. */
    over = 0;
    /** 0-1: hvor mange som er etter deg. Én er 0. */
    mange = 0;
    /** 0-1: hvor mye av deg som er dekket. Da får figuren din et lyst omriss. */
    dekket = 0;
    private klar = new WeakMap<Kryp, { k: number; hold: number }>();
    /** 0-1: hvor gjennomsiktig denne er akkurat nå. */
    klarhet(k: Kryp) {
        return this.klar.get(k)?.k ?? 0;
    }
    steg(
        dt: number,
        liste: Kryp[],
        j: Punkt,
        c: Punkt,
        /** Retningen kameraet ser, og bakken under en figur. */
        vend: number,
        gulv: (x: number, z: number) => number,
        iHule: boolean,
        /** Du ligger nede, og da er det ingen som skal vike. */
        nede: boolean
    ) {
        const bx = -Math.sin(vend),
            bz = -Math.cos(vend),
            langt = Math.hypot(c.x - j.x, c.z - j.z);
        let vil = 0,
            n = 0,
            dekket = 0;
        for (const k of liste) {
            const dx = k.x - j.x,
                dz = k.z - j.z,
                d = Math.hypot(dx, dz);
            if (d > 16) {
                this.klar.delete(k);
                continue;
            }
            const stor = k.stor ?? 1,
                [r0, h0] = KROPP[k.dyr],
                r = r0 * stor,
                y = gulv(k.x, k.z),
                topp = y + h0 * stor;
            let foran = false;
            if (k.t !== 'dod' && !nede) {
                if (d < 7.5 && k.t !== 'ro' && k.t !== 'hjem' && !k.sover) n++;
                // Langs blikket: pluss er mot kameraet.
                const langs = dx * bx + dz * bz,
                    side = Math.abs(dx * bz - dz * bx),
                    bredt = 1 - jevn(side, r + 0.2, r + 0.9);
                if (langs > -0.4 && langs < langt + r && bredt) {
                    // Hodet og treet på ryggen er smalere enn magen.
                    const opp = (topp - (topp - y) * 0.14 - (j.y + DEG[0])) / Math.max(langs, 0.75);
                    if (opp > 0) vil = Math.max(vil, Math.atan(opp) * bredt);
                }
                DEG.forEach((h, i) => {
                    if (
                        iVeien(c, { x: j.x, y: j.y + h, z: j.z }, k.x, k.z, r + LUFT, y - 0.2, topp)
                    ) {
                        dekket = Math.max(dekket, i < 2 ? 1 : 0.5);
                        // Det gjør ikke noe om de skjuler føttene dine.
                        if (i < 2) foran = true;
                    }
                });
                // Står kameraet inni eller helt inntil den, ser du bare pels.
                if (Math.hypot(k.x - c.x, k.z - c.z) < r + 1.1 && c.y < topp + 0.6) foran = true;
            }
            const m = this.klar.get(k) ?? { k: 0, hold: 0 };
            m.hold = foran ? 0.3 : m.hold - dt;
            m.k += ((m.hold > 0 ? 1 : 0) - m.k) * Math.min(1, dt * (m.hold > 0 ? 11 : 4));
            if (m.k < 0.01) this.klar.delete(k);
            else this.klar.set(k, m);
        }
        vil = Math.min(vil, iHule ? BRATTEST.hule : BRATTEST.ute);
        this.over += (vil - this.over) * Math.min(1, dt * (vil > this.over ? 3.4 : 0.8));
        const mange = klem((n - 1) / 3, 0, 1);
        this.mange += (mange - this.mange) * Math.min(1, dt * (mange > this.mange ? 2.4 : 0.7));
        this.dekket += (dekket - this.dekket) * Math.min(1, dt * (dekket > this.dekket ? 10 : 4));
    }
}
