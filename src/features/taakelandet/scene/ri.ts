// Å ri: står du stille, kommer hjorten bort til deg. Da kan du sette deg opp.
// Etterpå er den din. Den følger deg dit du går, og den er der neste gang du spiller også.

import * as T from 'three';
import { lyd } from '../lyd';
import { bakke, BYRADIUS, landsdel, vannflate } from '../regler/kart';
import { gjor } from '../regler/spiller';
import { klem, vinkel } from '../regler/tall';
import { RIDBIT } from '../nett/pakker';
import type { Spill } from '../spill';
import type { Dyr } from './dyr';
import type { Dyreslag } from './dyremodeller';
import { RYGG } from './stormfugl';

type Plass = { x: number; y: number; z: number; r: number; s: number };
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

/** Er det ledig bakke her, uten hus eller tak over? */
export const fritt = (s: Spill, x: number, z: number) => {
    const g = bakke(x, z),
        h = s.hoyder.stotte(x, z, g + 16);
    return h === null || h < g + 0.7;
};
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
    private hjerte = 0;
    private staar = 0;
    private satte = 0;
    private gaar = false;
    private unna = false;
    private faser = new Map<number, number>();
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

    /** Hvilket dyr du sitter på, til de andre elevene. 0 er ingen. */
    get nummer() {
        return this.oppe ? SLAG.indexOf(this.venn!.slag) + 1 : 0;
    }
    /** Dyrene de andre elevene rir på. */
    tegnAndre(
        dt: number,
        legg: (
            slag: Dyreslag,
            p: Plass,
            bein: number,
            vipp: number,
            farge: T.Color | null,
            vinge?: number
        ) => void
    ) {
        for (const a of this.s.nett?.andre.liste.values() ?? []) {
            const { f } = a,
                slag = SLAG[((a.flagg >> RIDBIT) & 7) - 1],
                q = RIDBARE[slag];
            if ((a.flagg >> RIDBIT) & 4) {
                f.gjor = 'ri';
                f.fart = f.luft = f.hopp = 0;
                const slaar = 0.08 + Math.sin(this.s.naa * 2.9 + a.id) * 0.35;
                legg(
                    'stormfugl',
                    { x: f.x, y: f.y - RYGG, z: f.z, r: f.r, s: 6 },
                    0,
                    0,
                    null,
                    slaar
                );
                continue;
            }
            if (!q) {
                if (f.gjor === 'ri') {
                    f.gjor = null;
                    f.hopp = 0;
                }
                continue;
            }
            const s = slag === 'hjort' ? 1.14 : 1,
                sprang = klem((a.fart - 4) / 6, 0, 1),
                fase = (this.faser.get(a.id) ?? 0) + a.fart * dt * (a.fart > 5 ? 0.98 : 1.7),
                loft = Math.max(0, Math.sin(fase)) * 0.55 * sprang * s,
                vipp = -Math.cos(fase) * 0.15 * sprang,
                fram = Math.sin(vipp) * q.rygg * s;
            this.faser.set(a.id, fase);
            f.gjor = 'ri';
            f.fart = f.luft = 0;
            f.hopp = q.rygg * s - HOFTE + loft;
            legg(
                slag,
                {
                    x: f.x - Math.sin(f.r) * fram,
                    y: f.y + loft,
                    z: f.z - Math.cos(f.r) * fram,
                    r: f.r,
                    s,
                },
                Math.sin(fase) * Math.min(1, a.fart * 0.8) * 0.5 * (1 + Math.min(1, a.fart / 9)),
                vipp,
                f.f.kjole
            );
        }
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
        s.kamera.ekstra = 1.9;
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
        s.kamera.ekstra = 0;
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
        // Det folk har å si, og det du kan bruke, går foran. Det er spill.ts som velger.
        if (this.oppe)
            return this.staar > 0.5 && s.kropp.modus === 'gaa'
                ? { tekst: 'Stig av', gjor: () => this.av() }
                : null;
        if (s.kropp.modus !== 'gaa') return null;
        for (const d of [this.venn, this.nys]) {
            if (!d || !this.kan(d) || Math.abs(d.y - j.y) > 1.6) continue;
            const a = Math.hypot(d.x - j.x, d.z - j.z);
            const min = d === this.venn;
            if (a > (min ? 2.9 : 3.2)) continue;
            // Står du ved siden av din egen, vil du opp. En vill en må du se på.
            if (
                a > 1.2 &&
                Math.cos(vinkel(j.r, Math.atan2(d.x - j.x, d.z - j.z))) < (min ? -0.4 : 0.4)
            )
                continue;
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
            this.modig(dt, dyr);
            return this.nysgjerrig(dt, dyr);
        }
        const d = this.venn!,
            q = RIDBARE[d.slag]!,
            fart = Math.hypot(kropp.v.x, kropp.v.z),
            luft = kropp.modus === 'luft';
        this.satte += dt;
        this.staar = fart < 0.4 && !luft ? this.staar + dt : 0;
        // Er det dypt, svømmer den med deg på ryggen.
        const svom = kropp.modus === 'svom';
        if ((kropp.modus !== 'gaa' && !luft && !svom) || j.rull > 0 || j.slag >= 0)
            return this.av();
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
        j.fart = j.luft = j.vy = j.svommer = 0;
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
            r = this.s.kamera.vend + Math.PI;
        for (let k = 0; k < 9; k++) {
            const v = r + (k % 2 ? 1 : -1) * k * 0.35,
                nx = x + Math.sin(v) * a,
                nz = z + Math.cos(v) * a;
            if ((vannflate(nx, nz) > bakke(nx, nz) - 0.1 || !fritt(this.s, nx, nz)) && k < 8)
                continue;
            d.x = nx;
            d.z = nz;
            d.y = bakke(nx, nz);
            d.vis = 0;
            return;
        }
    }
    private forste: Dyr | null = null;
    private ventet = 0;
    /** Så lenge etter at kista på enga er åpnet, kommer hinden. */
    private tidlig = 5;
    /** Hinden som vil bli kjent med deg, så pila kan vise hvor den er. */
    get frieren() {
        return this.venn ? null : (this.nys ?? this.forste);
    }
    /** Har du aldri ridd, kommer det et modig dyr bort til deg. */
    private modig(dt: number, dyr: Dyr[]) {
        const s = this.s,
            { x, z } = s.jeg;
        if (this.venn || s.sp.gjort.ri || s.kropp.modus !== 'gaa' || s.fiender.fare > 0.2) return;
        const land = landsdel(x, z),
            her = this.forste && dyr.includes(this.forste) ? this.forste : null;
        if (her) {
            // Det holder følge et stykke unna til du stopper.
            const a = Math.hypot(her.x - x, her.z - z);
            if (!this.nys && a < 80) this.nys = her;
            // Kom du bort fra hverandre, dukker det opp nærmere deg i stedet.
            if (a < 110) return;
            dyr.splice(dyr.indexOf(her), 1);
            this.forste = null;
            this.ventet = Math.min(this.ventet, 38);
            return;
        }
        if (s.apning.kista || s.villmark.leder.naa) return;
        // Den aller første kommer rett etter kista på enga. Etterpå går tida bare når du vandrer.
        if (s.sp.gjort.skjote && this.tidlig > 0) {
            if ((this.tidlig -= dt) > 0) return;
            this.ventet = 45;
        }
        if (s.farten < 1.5 && this.ventet < 45) return;
        this.ventet += dt;
        if (this.ventet < 45 || Math.hypot(x, z) < BYRADIUS + 25) return;
        if (land !== 'dal' && land !== 'skog') return;
        this.ventet = 25;
        const v = s.kamera.vend + (this.ventet % 2 ? 0.5 : -0.5),
            nx = x + Math.sin(v) * 46,
            nz = z + Math.cos(v) * 46;
        if (
            !fritt(s, nx, nz) ||
            vannflate(nx, nz) > bakke(nx, nz) - 0.1 ||
            Math.abs(bakke(nx, nz) - s.jeg.y) > 9
        )
            return;
        const d = this.nytt('hind', nx, nz, 'modig');
        d.s = 1;
        this.forste = d;
        dyr.push(d);
    }
    /** Står du helt stille, vinner nysgjerrigheten. */
    private nysgjerrig(dt: number, dyr: Dyr[]) {
        const s = this.s,
            j = s.jeg,
            n = this.nys;
        this.stille = s.farten < 0.3 && j.slag < 0 ? this.stille + dt : 0;
        if (n) {
            const a = Math.hypot(n.x - j.x, n.z - j.z),
                brydd = n !== this.forste && s.farten > 4.4 && a > 3.5;
            if (a > (n === this.forste ? 90 : 46) || !dyr.includes(n) || brydd || j.slag >= 0)
                this.nys = null;
            // Små hjerter når det er framme, så du ser at det liker deg.
            if (a < 3.4 && (this.hjerte -= dt) < 0) {
                this.hjerte = 1.1;
                s.effekter.sprut(n.x, n.y + 2.1, n.z, 2, ['#ff8fa8', '#ffc4d2'], {
                    fart: 0.5,
                    opp: 1.6,
                    s: 0.17,
                    liv: 1.1,
                    g: 1,
                    glo: true,
                });
            }
        } else if (this.stille > 1.1 && s.fiender.fare < 0.2 && !s.apning.kista) {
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
            // Den går rundt deg og stiller seg der du ser den.
            const her = Math.atan2(d.x - j.x, d.z - j.z),
                til = her + klem(vinkel(her, this.s.kamera.vend), -0.8, 0.8);
            d.mx = j.x + Math.sin(til) * (a < 12 ? 2.3 : 0);
            d.mz = j.z + Math.cos(til) * (a < 12 ? 2.3 : 0);
            const b = Math.hypot(d.mx - d.x, d.mz - d.z);
            // Den nøler litt, går noen skritt, og snuser når den er framme.
            const nol = Math.sin(this.s.naa * 1.3 + d.s * 40) > 0.75 && a > 6;
            return {
                fart: b > 0.5 && !nol ? (a > 13 ? 6.5 : a > 7 ? 3 : 1.7) : 0,
                nikk: b < 0.6 ? 0.55 + 0.2 * Math.sin(this.s.naa * 3) : 0.15,
                vri: ser,
            };
        }
        // Det modige dyret blir stående og ser på deg når du løper.
        if (d === this.forste && !this.venn) return { fart: 0, nikk: 0, vri: ser };
        if (d !== this.venn) return null;
        d.t = 'ro';
        d.fase += dt * 0.6;
        const iByen = Math.hypot(j.x, j.z) < BYRADIUS + 6;
        if (iByen) return { fart: 0, nikk: Math.sin(d.fase * 0.35) > 0 ? 1.7 : 0, vri: 0 };
        // Står du ved en kiste eller noe annet du skal bruke, går den til side. Den stiller seg heller
        // aldri mellom deg og kameraet.
        const v = this.s.kamera.vend,
            her = Math.atan2(d.x - j.x, d.z - j.z),
            ivei = this.s.opptatt || Math.cos(vinkel(her, v + Math.PI)) > 0.75;
        if (a < (this.unna ? 5 : 3.6) && ivei && this.s.farten < 3) {
            this.unna = true;
            const side = Math.sign(Math.sin(vinkel(v, her))) || 1;
            for (const k of [1.15, -1.15, 2]) {
                d.mx = j.x + Math.sin(v + side * k) * 5.6;
                d.mz = j.z + Math.cos(v + side * k) * 5.6;
                if (fritt(this.s, d.mx, d.mz)) break;
            }
            this.gaar = false;
            return { fart: 2.6, nikk: 0, vri: 0 };
        }
        this.unna = false;
        if (a > 62) this.bak(d, 26);
        // Den kommer opp ved siden av deg, ikke bakfra gjennom kameraet.
        const side = Math.sign(Math.sin(vinkel(v, her))) || 1;
        d.mx = j.x + Math.sin(v + side * 1.7) * 4;
        d.mz = j.z + Math.cos(v + side * 1.7) * 4;
        this.gaar = a > (this.gaar ? 5 : 9);
        return {
            fart: this.gaar ? klem((a - 3.5) * 0.9, 1.6, 12.5) : 0,
            nikk: !this.gaar && Math.sin(d.fase * 0.35) > 0.2 ? 1.7 : 0,
            vri: this.gaar ? 0 : ser * 0.8,
        };
    }
}
