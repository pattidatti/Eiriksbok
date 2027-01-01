// De andre elevene: figurene deres, navnet over hodet, og det de roper.

import { VERNTID } from '../regler/motvern';
import { lyd } from '../lyd';
import { RANGER } from '../regler/rang';
import { klem, vinkel } from '../regler/tall';
import { KRUKKER, TUNG, heltUtstyr, medRedskap, type Krukke, type Utstyr } from '../regler/ting';
import { drei, elevUtseende, kle, nyFigur, pynt, type Figur, type Folk } from '../scene/figur';
import { gangtakt } from '../scene/gang';
import type { Lapp } from '../scene/navnelapper';
import type { Spill } from '../spill';
import { FLAGG, lesVend, type Folkdata, type Tryllet } from './pakker';

export type Annen = {
    id: number;
    navn: string;
    f: Figur;
    x: number;
    z: number;
    r: number;
    fart: number;
    flagg: number;
    /** Høyden, når eleven ikke står på bakken. */
    y?: number;
    utseende: number;
    utstyr: Utstyr;
    /** Det eleven har på seg fra samlingen, pakket. */
    paa: number;
    /** Navnet på dyret eleven rir på, så vinduet «se på en annen» kan si det. */
    dyr?: string;
    /** Navnet over hodet, og det eleven roper. Tegnes av scene/navnelapper.ts. */
    lapp: Lapp;
    boble: number;
    /** Så lenge eleven har stått stille. */
    stille: number;
};
/** Bobla står i 4,5 sekunder. Når det er så mye igjen, er figuren ferdig med å vinke. */
const VINKET = 2.6;
/** Så lenge står det noen skrev, over hodet. */
const lesetid = (t: string) => Math.min(9, 4 + t.length * 0.06);
const nyLapp = (id: string, navn: string): Lapp => ({ id, navn, x: 0, y: 0, z: 0, slag: 'elev' });
export class Andre {
    readonly liste = new Map<number, Annen>();
    private s: Spill;
    /** Det du roper selv. Navnet ditt vet du fra før. */
    private min = nyLapp('meg', '');
    private minTid = 0;
    constructor(s: Spill) {
        this.s = s;
    }
    hvem(id: number, navn: string, utseende: number, har: Utstyr, paa = 0, rang = 0) {
        // En elev med en eldre side oppe sender ikke de nye plassene.
        const utstyr = heltUtstyr(har);
        // En ny i byen har ingen rang å vise fram.
        const tittel = (rang && RANGER[rang]?.navn) || undefined;
        const g = this.liste.get(id);
        if (g) {
            // Samme elev, men med nytt utstyr, eller med masken av eller på.
            Object.assign(g, { navn, utseende, utstyr, paa });
            g.lapp.rolle = tittel;
            kle(g.f, elevUtseende(utseende));
            g.f.maske = !navn;
            g.f.utstyr = utstyr;
            pynt(g.f, paa);
            return;
        }
        const f = nyFigur(elevUtseende(utseende));
        f.maske = !navn;
        f.utstyr = utstyr;
        pynt(f, paa);
        f.x = 1e6;
        this.liste.set(id, {
            id,
            navn,
            f,
            x: 0,
            z: 0,
            r: 0,
            fart: 0,
            flagg: 0,
            utseende,
            utstyr,
            paa,
            lapp: { ...nyLapp(`e${id}`, navn), rolle: tittel },
            boble: 0,
            stille: 0,
        });
    }
    folk(l: Folkdata[]) {
        for (const [id, x, z, r, fart, flagg, y] of l) {
            const a = this.liste.get(id);
            if (!a) continue;
            a.x = x / 10;
            a.z = z / 10;
            a.r = r / 50;
            a.fart = fart / 10;
            if (flagg & FLAGG.rull && !(a.flagg & FLAGG.rull)) a.f.rull = 0.38;
            a.flagg = flagg;
            a.y = y === undefined ? undefined : y / 10;
            if (Math.hypot(a.f.x - a.x, a.f.z - a.z) > 12) {
                a.f.x = a.x;
                a.f.z = a.z;
                a.f.r = a.f.vilR = a.r + lesVend(flagg);
                a.f.y = a.y ?? this.s.gulv(a.x, a.z);
            }
        }
    }
    borte(id: number) {
        this.liste.delete(id);
    }
    tom() {
        for (const id of [...this.liste.keys()]) this.borte(id);
    }
    slo(id: number, kombo: number, holder: number) {
        const a = this.liste.get(id);
        if (!a) return;
        if (holder === 3) {
            a.f.slag = -1;
            a.f.vern = VERNTID;
            return;
        }
        a.f.slag = 0;
        a.f.kombo = kombo;
        a.f.holder =
            holder === 1
                ? 'oks'
                : holder === 2
                  ? 'hakke'
                  : holder === 3
                    ? 'bue'
                    : a.utstyr.tohand
                      ? 'tohand'
                      : a.utstyr.vaapen > 1
                        ? 'sverd'
                        : a.utstyr.vaapen
                          ? 'klubbe'
                          : null;
        if (!holder) {
            const { x, y, z, r } = a.f;
            this.s.effekter.slagbue(x, y + 0.95, z, r, 2.1, kombo, a.utstyr.vaapen);
        }
        if (holder === 1) this.s.samspill.andreHugg(a);
        if (holder === 3) {
            // Deres pil er bare til pynt her. Treffet sender de selv.
            const { x, y, z, r } = a.f,
                fra = { x: x + Math.sin(r) * 0.5, y: y + 1.25, z: z + Math.cos(r) * 0.5 };
            this.s.effekter.skytPil(fra, () => ({
                x: fra.x + Math.sin(r) * 12,
                y: fra.y - 0.4,
                z: fra.z + Math.cos(r) * 12,
            }));
        }
        lyd('sving', 0.4 * this.naerhet(a));
    }
    private naerhet(a: Annen) {
        return klem(1.2 - Math.hypot(a.f.x - this.s.jeg.x, a.f.z - this.s.jeg.z) / 28, 0, 1);
    }
    kastet(id: number, k: Krukke, x: number, z: number, fx: number, fz: number) {
        const a = this.liste.get(id);
        if (!KRUKKER.includes(k)) return;
        if (a) {
            a.f.kast = 0.34;
            a.f.vilR = Math.atan2(x - a.f.x, z - a.f.z);
        }
        this.s.slippKrukke(k, x, z, a?.f.x ?? fx, a?.f.z ?? fz);
    }
    /** Noen brukte en formel, eller skjøt et tau opp på en kant. */
    trylte(id: number, slag: Tryllet, x: number, z: number, fx: number, fz: number) {
        const a = this.liste.get(id);
        if (a) {
            a.f.kast = 0.34;
            a.f.vilR = Math.atan2(x - a.f.x, z - a.f.z);
        }
        this.s.formler.fraAndre(slag, x, z, a?.f.x ?? fx, a?.f.z ?? fz);
    }
    ropte(id: number, t: string) {
        const a = this.liste.get(id);
        if (!a || !t) return;
        a.lapp.sier = t;
        a.boble = 4.5;
        a.f.gjor ??= 'vinke';
        lyd('klikk', this.naerhet(a));
    }
    /** Noe eleven skrev i chatten. */
    sa(id: number, t: string) {
        const a = this.liste.get(id);
        if (!a) return;
        a.lapp.sier = t;
        a.boble = lesetid(t);
        lyd('klikk', 0.6 * this.naerhet(a));
    }
    minBoble(t: string, vink = true) {
        this.min.sier = t;
        this.minTid = vink ? 4.5 : lesetid(t);
        if (vink) this.s.jeg.gjor ??= 'vinke';
    }
    steg(dt: number) {
        this.minTid -= dt;
        if (this.minTid < VINKET && this.s.jeg.gjor === 'vinke') this.s.jeg.gjor = null;
        for (const a of this.liste.values()) {
            const { f } = a;
            // Gjett litt fram mellom pakkene, og jevn ut forskjellen.
            a.x += Math.sin(a.r) * a.fart * dt;
            a.z += Math.cos(a.r) * a.fart * dt;
            // Snur noen brått, er gjettingen et par meter feil. Da løper figuren dit, den hopper ikke.
            const feil = Math.hypot(a.x - f.x, a.z - f.z),
                k = Math.min(1, dt * 9, feil > 0.01 ? ((a.fart + 8) * dt) / feil : 1);
            f.x += (a.x - f.x) * k;
            f.z += (a.z - f.z) * k;
            const paa = (n: number) => (a.flagg & n ? 1 : 0),
                sveve = paa(FLAGG.sveve),
                bakken = this.s.gulv(f.x, f.z);
            if (a.y !== undefined && sveve) a.y -= 1.75 * dt;
            f.y += ((a.y ?? bakken) - f.y) * Math.min(1, dt * (a.y === undefined ? 16 : 8));
            if (a.y === undefined && Math.abs(f.y - bakken) > 6) f.y = bakken;
            f.svever += (sveve - f.svever) * Math.min(1, dt * 9);
            f.klatrer += (paa(FLAGG.klatre) - f.klatrer) * Math.min(1, dt * 12);
            f.svommer += (paa(FLAGG.svom) - f.svommer) * Math.min(1, dt * 9);
            // Går du sidelengs eller rygger, er kroppen vendt en annen vei enn den går. Står du stille, snur
            // den seg bare når det er noe å snu seg etter.
            const vend = lesVend(a.flagg),
                bak = Math.abs(vend) > 1.7;
            if (a.fart > 0.3 || f.slag >= 0 || Math.abs(vinkel(f.vilR, a.r)) > 0.3)
                f.vilR = a.r + vend;
            f.fart +=
                (klem(sveve || f.klatrer > 0.5 ? 0 : a.fart / 6, 0, 1.3) - f.fart) *
                Math.min(1, dt * 10);
            if (f.klatrer > 0.5) f.fase += dt * 5;
            const takt = f.svommer > 0.5 ? 6 + 8.2 * f.fart : gangtakt(f.fart);
            f.fase += dt * takt * (f.fart > 0.05 ? (bak ? -1 : 1) : 0);
            f.rull = Math.max(0, f.rull - dt);
            f.kast = Math.max(0, f.kast - dt);
            f.ned += ((a.flagg & FLAGG.nede ? 1 : 0) - f.ned) * Math.min(1, dt * 6);
            if (
                f.slag >= 0 &&
                (f.slag += dt / (medRedskap(f.holder) ? 0.42 * TUNG.tid : 0.42)) >= 1
            )
                f.slag = -1;
            a.boble -= dt;
            if (a.boble < VINKET && f.gjor === 'vinke') f.gjor = null;
            this.sitter(a, dt);
            drei(f, dt, 12);
        }
    }
    /** Den som er i ro ved et bål, setter seg, akkurat som du gjør selv. */
    private sitter(a: Annen, dt: number) {
        const { f } = a;
        a.stille = a.fart < 0.2 && f.slag < 0 && !(a.flagg & FLAGG.nede) ? a.stille + dt : 0;
        const vil =
            (a.stille > 1.6 &&
                !!(a.flagg & FLAGG.lys) &&
                this.s.fiender.lys.some((b) => Math.hypot(b.x - f.x, b.z - f.z) < 5.4)) ||
            this.s.kongesal.iSetet(f);
        if (vil) f.gjor ??= 'sitte';
        else if (f.gjor === 'sitte') f.gjor = null;
    }
    tegn(folk: Folk) {
        const { nett, jeg: j } = this.s,
            alle = [...this.liste.values()].map((a) => ({
                a,
                d: Math.hypot(a.f.x - j.x, a.f.z - j.z),
            })),
            // Er det mange rundt deg, er det navnene på de nærmeste du trenger.
            rekke = alle.filter((q) => q.d < 42).length > 9 ? 22 : 42;
        for (const { a, d } of alle) {
            if (d < 170) folk.tegn(a.f);
            const { lapp: l } = a,
                venn = !!nett?.iFolge(a.id),
                navn = a.navn || 'Ukjent';
            // De du går sammen med, ser du navnet på uansett hvor langt unna de er.
            l.navn = venn && d > 42 ? `${navn} · ${Math.round(d / 5) * 5} m` : navn;
            l.slag = venn ? 'venn' : 'elev';
            l.langt = venn ? 1e6 : rekke;
            if (a.boble <= 0) l.sier = undefined;
            this.sett(l, a.f);
        }
        if (this.minTid > 0) this.sett(this.min, j);
    }
    private sett(l: Lapp, f: Figur) {
        l.x = f.x;
        l.y = f.y + (f === this.s.jeg ? 0 : f.hopp) + 2.25;
        l.z = f.z;
        this.s.lapper.vis(l);
    }
    /** Den nærmeste du kan hilse på. */
    naermest(d: number) {
        let best: Annen | null = null;
        for (const a of this.liste.values()) {
            const q = Math.hypot(a.f.x - this.s.jeg.x, a.f.z - this.s.jeg.z);
            if (q < d) {
                d = q;
                best = a;
            }
        }
        return best;
    }
    dispose() {
        this.tom();
    }
}
