// Det kameraet må vite om stedet du står: hvem du slåss mot, hvor stor den er, om du står på en kant
// med hele landet foran deg, og om bakken går opp eller ned. Kameraet gjør resten.

import { ARTER, type Kryp } from '../regler/kryp';
import { BYRADIUS, bakke } from '../regler/kart';
import { bland, jevn, klem } from '../regler/tall';
import type { Spill } from '../spill';
import { felles } from './bygg';
import { Sikt } from './sikt';

const SINT = ['jag', 'varsel', 'slag', 'pust'];
/** Hvor ruvende den er: 0 for ulv og tusse, 1 for et troll, mer for høvdinger og kjemper. */
export const ruver = (k: Pick<Kryp, 'dyr' | 'stor' | 'verv'>) =>
    k.verv === 'bruse'
        ? 1.3
        : k.dyr === 'kjempe'
          ? 1.7 * (k.stor ?? 1)
          : k.dyr === 'troll'
            ? 1 * (k.stor ?? 1)
            : klem((ARTER[k.dyr].r * (k.stor ?? 1) - 0.9) * 1.4, 0, 1);

export class Blikk {
    /** 0-1: hvor midt i en kamp du er. */
    kamp = 0;
    /** Du slo nettopp. */
    slaar = false;
    /** Hvor stor den største av dem er. */
    stor = 0;
    /** Hvem som står mellom deg og kameraet. */
    readonly sikt = new Sikt();
    /** Retningen til dem du slåss mot, sett fra deg. */
    mot = 0;
    /** 0-1: du står høyt, og landet åpner seg foran deg. */
    utsikt = 0;
    /** Hvor bratt det går oppover der du ser. Minus er nedover. */
    stigning = 0;
    /** 0-1: inne i byen, der husene står tett. */
    by = 0;
    /** Inne i et hus eller et rom ute i landet: tak over deg og vegger rundt. */
    iHus = false;
    private rom = false;
    private vent = 0;
    private vilSe = 0;
    private vilStige = 0;

    steg(s: Spill, dt: number) {
        const j = s.jeg,
            f = (n: number) => Math.min(1, dt * n);
        let x = 0,
            z = 0,
            tyngde = 0,
            stor = 0;
        if (s.nede <= 0)
            for (const k of s.fiender.liste) {
                if (!SINT.includes(k.t)) continue;
                const dx = k.x - j.x,
                    dz = k.z - j.z,
                    d = Math.hypot(dx, dz),
                    q = ruver(k),
                    rekke = 12 + q * 5;
                if (d > rekke || d < 0.01) continue;
                // Den nærmeste teller mest, og de store mer enn de små.
                const v = (1 - d / rekke) ** 2 * (1 + q);
                x += (dx / d) * v;
                z += (dz / d) * v;
                tyngde += v;
                stor = Math.max(stor, q * jevn(d, rekke, rekke * 0.7));
            }
        this.kamp += (klem(tyngde * 4, 0, 1) - this.kamp) * f(tyngde ? 3.5 : 0.9);
        this.stor += (stor - this.stor) * f(stor > this.stor ? 2.4 : 0.8);
        if (Math.hypot(x, z) > 0.02) this.mot = Math.atan2(x, z);
        this.slaar = s.siden < 1.2;
        this.sikt.steg(
            dt,
            s.fiender.liste,
            j,
            s.kamera.c.position,
            s.kamera.vend,
            s.gulv,
            !!s.hule,
            s.nede > 0
        );
        this.iHus = !s.hule && (s.himmel.iHus || this.rom);
        // Hullet i veggen mellom deg og kameraet åpner seg når du går inn.
        const hull = s.hule ? 3.1 : this.iHus ? 2.9 : 1;
        felles.skjaer.value += (hull - felles.skjaer.value) * f(4);
        if (s.hule) {
            this.utsikt = this.stigning = this.by = 0;
            return;
        }
        this.by = 1 - jevn(Math.hypot(j.x, j.z), BYRADIUS - 6, BYRADIUS + 12);
        if ((this.vent -= dt) < 0) {
            this.vent = 0.2;
            this.seUt(j, s.kamera.vend, s.kropp.modus === 'gaa');
            this.rom = this.erIRom(s);
        }
        this.utsikt += (this.vilSe - this.utsikt) * f(this.vilSe > this.utsikt ? 0.55 : 1.1);
        this.stigning = bland(this.stigning, this.vilStige, f(2));
    }
    /** Et rom har tak hele veien fram til veggene. Under et takskjegg i en trang gate er du ute. */
    private erIRom({ jeg: j, hoyder: h }: Spill) {
        const tak = (x: number, z: number) => (h.stotte(x, z, j.y + 9, 0) ?? -1e9) > j.y + 2.2;
        if (!tak(j.x, j.z)) return false;
        let vegger = 0;
        for (let k = 0; k < 8; k++)
            for (let d = 0.5; d < 6; d += 0.5) {
                const x = j.x + Math.sin(k * 0.785) * d,
                    z = j.z + Math.cos(k * 0.785) * d;
                if (h.inni(x, j.y + 1.3, z, 0.1)) {
                    vegger++;
                    break;
                }
                if (!tak(x, z)) break;
            }
        return vegger >= 5;
    }
    private seUt(j: { x: number; y: number; z: number }, v: number, gaar: boolean) {
        const fram = (d: number, a = 0) =>
            bakke(j.x + Math.sin(v + a) * d, j.z + Math.cos(v + a) * d);
        this.vilStige = gaar ? klem((fram(7) - fram(-7)) / 14, -0.7, 0.7) : 0;
        // Et ekte utsyn: det faller bratt nær deg, og landet ligger lavt et godt stykke utover.
        const kant = Math.min(fram(9), fram(14)) < j.y - 6;
        let lavt = 0;
        if (kant)
            for (const a of [-0.45, 0, 0.45])
                for (const d of [45, 90, 150]) if (fram(d, a) < j.y - 16) lavt++;
        this.vilSe = gaar && kant ? jevn(lavt, 5, 9) : 0;
    }
}
