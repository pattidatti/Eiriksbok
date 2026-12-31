// Jon i det sjette rommet i Dalgrotta: han sitter ved bålet og hvisker, får kurven med krukker, roper for høyt, og
// kaster ild og is mens dere slåss sammen. Så klatrer han opp stigen. Resten av historien står i elva.ts.

import { lyd } from '../lyd';
import { E, ELVBOKA, JONS_FLOKKER, JONS_NIVA, JONS_ROM, KAMPLONN, SIER } from '../regler/elvfolk';
import { trinnet, type P } from '../regler/fortelling';
import { romVed, type Hule } from '../regler/hule';
import { jonsFiender, jonsFlokk, jonsRom } from '../regler/jonsflokk';
import type { Gest, Replikk } from '../regler/krims';
import { niva } from '../regler/spiller';
import { klem } from '../regler/tall';
import { antall, ta } from '../regler/ting';
import { drei, nyFigur, type Utseende } from '../scene/figur';
import { navngi, navnPaa } from '../scene/navnelapper';
import type { Bruk, Spill } from '../spill';

const L = (a: P, b: P) => Math.hypot(a.x - b.x, a.z - b.z),
    /** Så ofte kaster han, og så nær deg tør han ikke. */
    KAST = 2.3,
    NAERDEG = 1.2;
export const JONS_UTSEENDE: Utseende = {
    kjole: '#d98a4e',
    bukse: '#4f5f7a',
    hud: '#e9b48e',
    haar: '#8a5a34',
    hode: 'krolle',
    ansikt: 2,
};

export class Jon {
    private s: Spill;
    private f = navngi(nyFigur(JONS_UTSEENDE), {
        id: 'elv:jonhule',
        navn: 'Jon',
        rolle: 'Pottemaker',
        langt: 30,
    });
    private h: Hule | null = null;
    private plass: P = { x: 0, z: 0 };
    private stige: P = { x: 0, z: 0 };
    /** Hvilken flokk dere slåss mot nå. -1 er ingen. */
    private flokk = -1;
    private neste = 0;
    private kast = 0;
    private kastet = 0;
    private hvisk = 0;
    /** Han går mot stigen, og er borte når dette er null. */
    private gaar = 0;
    constructor(s: Spill) {
        this.s = s;
    }
    private get t() {
        return trinnet(this.s.sp, ELVBOKA, 'krukke');
    }
    private get kurv() {
        return antall(this.s.sp.sekk, 'krukkekurv') > 0;
    }
    gikkInn() {
        this.gikkUt();
        const h = this.s.hule?.h;
        if (!h || h.sted || this.t < E.siv || this.t >= E.ute) return;
        this.h = h;
        const q = jonsRom(h),
            st = h.pynt.find((p) => p.slag === 'stige' && p.rom === JONS_ROM) ?? q,
            // På den andre siden av bålet enn stigen, så du ser ham når du kommer.
            a = Math.atan2(q.x - st.x, q.z - st.z) + 0.7;
        this.stige = { x: st.x, z: st.z };
        this.plass = { x: q.x + Math.sin(a) * 2.7, z: q.z + Math.cos(a) * 2.7 };
        Object.assign(this.f, {
            ...this.plass,
            y: this.s.gulv(this.plass.x, this.plass.z),
            r: a + Math.PI,
            vilR: a + Math.PI,
            fart: 0,
            gjor: 'sitte',
        });
        this.flokk = -1;
        this.gaar = 0;
        this.hvisk = 1.5;
        this.vist = false;
    }
    gikkUt() {
        this.ko = [];
        this.boble = 0;
        this.merk(null);
        const l = navnPaa(this.f);
        if (l) l.sier = '';
        if (this.h) this.s.tavle.endret();
        this.h = null;
        this.flokk = -1;
    }
    private get iRommet() {
        const { h, s } = this;
        return !!h && romVed(h, s.jeg.x, s.jeg.z).i === JONS_ROM;
    }

    /* ---------- det han sier ---------- */
    private ko: { tekst: string; gest: Gest }[] = [];
    private boble = 0;
    private nr = 0;
    private si(tekst: string, gest: Gest = 'prate') {
        this.ko.push({ tekst, gest });
    }
    private siAlt(l: readonly Replikk[]) {
        for (const [, tekst, gest] of l) this.si(tekst, gest ?? null);
    }
    private en(l: readonly string[]) {
        return l[this.nr++ % l.length];
    }
    private snakk(dt: number) {
        const l = navnPaa(this.f);
        if (!l) return;
        if ((this.boble -= dt) > 0) return;
        if (l.sier) {
            l.sier = '';
            this.f.gjor = this.flokk < 0 && !this.gaar && this.t < E.jon ? 'sitte' : null;
            this.boble = 0.2;
            return;
        }
        const n = this.ko.shift();
        if (!n) return;
        l.sier = n.tekst;
        this.f.gjor = n.gest;
        this.boble = 1.5 + n.tekst.length * 0.05;
    }
    private merk(m: 'ny' | 'klar' | null) {
        const l = navnPaa(this.f);
        if (l) this.s.lapper.merk(l.id, m);
    }

    /* ---------- mål og pil ---------- */
    /** Falt du etter at Jon gikk hjem, våkner du ved bålet, og veien videre er fortsatt opp. */
    private get stigenOpp(): P | null {
        const h = this.s.hule?.h;
        return h && !h.sted && this.t === E.ute
            ? (h.pynt.find((p) => p.slag === 'stige' && p.rom === JONS_ROM) ?? null)
            : null;
    }
    get gjoremaal(): { tekst: string; om: string; har: number; av: number } | null {
        const { h, s, t } = this,
            opp = { tekst: 'Klatre opp stigen ved bålet', om: 'Jon går hjem', har: 0, av: 1 };
        if (!h && this.stigenOpp) return opp;
        if (!h || s.hule?.h !== h) return null;
        if (this.gaar || t >= E.ute) return opp;
        if (this.flokk >= 0)
            return {
                tekst: 'Slåss sammen med Jon',
                om: '',
                har: this.flokk,
                av: JONS_FLOKKER.length,
            };
        if (!this.iRommet)
            return t === E.siv && !this.kurv
                ? null
                : {
                      tekst: 'Finn Jon i det sjette rommet',
                      om: '',
                      har: Math.min(JONS_ROM, romVed(h, s.jeg.x, s.jeg.z).i),
                      av: JONS_ROM,
                  };
        return t === E.siv && this.kurv
            ? { tekst: 'Gi krukkene til Jon', om: '', har: 0, av: 1 }
            : { tekst: 'Snakk med Jon', om: '', har: 0, av: 1 };
    }
    get punkt(): (P & { y?: number }) | null {
        const { h, s } = this;
        if (!h) return this.stigenOpp;
        if (this.gaar || this.t >= E.ute) return this.stige;
        if (this.flokk >= 0) return null;
        if (this.iRommet) return this.f;
        // Døra ut av rommet du står i, viser veien innover.
        const i = romVed(h, s.jeg.x, s.jeg.z).i;
        return i < JONS_ROM ? (h.dorer.find((d) => d.rom === i) ?? null) : this.f;
    }

    /* ---------- det du kan gjøre ---------- */
    bruk(): Bruk {
        const { s, t } = this;
        if (!this.h || this.gaar || this.flokk >= 0 || s.nede > 0 || t >= E.ute) return null;
        if (L(this.f, s.jeg) > 3.2 || this.ko.length || this.boble > 0.3) return null;
        const tekst =
            t === E.siv
                ? this.kurv
                    ? 'Gi krukkene til Jon'
                    : 'Snakk med Jon'
                : 'Slåss sammen med Jon';
        return {
            tekst,
            gjor: () => {
                s.vendMot(this.f);
                this.ko = [];
                if (t === E.siv && !this.kurv) return this.si(this.en(SIER.jonUten));
                if (t === E.siv) {
                    ta(s.sp.sekk, 'krukkekurv');
                    s.elva.jon(E.jon);
                    lyd('ring', 0.5, 2);
                    this.siAlt(SIER.jon);
                    this.neste = 9.5;
                } else {
                    this.si(this.en(SIER.jonFlokk), 'peke');
                    this.neste = 1.6;
                }
                this.flokk = 0;
                this.merk(null);
                this.kast = 3;
                this.sluppet = false;
                s.tavle.endret();
            },
        };
    }

    /* ---------- kampen ---------- */
    private sluppet = false;
    private slipp() {
        const { s, h } = this,
            n = niva(s.sp, 'slaas');
        this.sluppet = true;
        if (s.fiender.speiler) s.nett?.si(['jon', this.flokk, klem(n, ...JONS_NIVA)], true);
        else for (const k of jonsFlokk(h!, this.flokk, n)) s.fiender.legg(k);
        this.neste = 2;
        lyd('horn', 0.5);
        s.kamera.stot(0.15);
        if (this.flokk) {
            this.ko = [];
            this.si(SIER.jonFlokk[Math.min(1, this.flokk - 1)], 'peke');
        }
        s.tavle.endret();
    }
    private slaass(dt: number) {
        const { s, h, f } = this,
            l = jonsFiender(h!, s.fiender.liste);
        if (s.nede > 0) {
            // Du falt. Han venter ved bålet, og dere prøver igjen.
            this.flokk = -1;
            this.ko = [];
            s.tavle.endret();
            return;
        }
        this.neste -= dt;
        if (!this.sluppet) {
            if (this.neste <= 0) this.slipp();
            return;
        }
        const fiende = l.sort((a, b) => L(a, f) - L(b, f))[0];
        if (fiende) f.vilR = Math.atan2(fiende.x - f.x, fiende.z - f.z);
        if (fiende && (this.kast -= dt) < 0) {
            // Helst en som ikke står rett ved deg, så han ikke dekker til det du ser.
            const q = l.find((k) => L(k, s.jeg) > NAERDEG && L(k, f) < 16);
            if (q) {
                this.kast = KAST;
                f.slag = 0;
                s.slippKrukke(this.kastet++ % 3 === 2 ? 'is' : 'ild', q.x, q.z, f.x, f.z);
                lyd('sving', 0.6);
                if (this.kastet % 3 === 1 && !this.ko.length)
                    this.si(this.en(SIER.jonKaster), null);
            } else this.kast = 0.4;
        }
        if (l.length || this.neste > 0) return;
        if (this.flokk + 1 < JONS_FLOKKER.length) {
            this.flokk++;
            this.sluppet = false;
            this.neste = 2.2;
            s.tavle.endret();
            return;
        }
        this.flokk = -1;
        s.elva.jon(E.ute);
        s.gaKamp(KAMPLONN[E.ute]!);
        lyd('seier', 0.7);
        this.ko = [];
        this.siAlt(SIER.jonVant);
        this.gaar = 1;
        s.tavle.endret();
    }
    private vist = false;
    steg(dt: number) {
        const { s, h, f } = this;
        if (!h || s.hule?.h !== h) return;
        this.snakk(dt);
        f.y = s.gulv(f.x, f.z);
        if (this.flokk >= 0) this.slaass(dt);
        else if (this.gaar) {
            // Han sier det han skal, og så klatrer han opp.
            if (!this.ko.length && this.boble <= 0) {
                const l = L(f, this.stige);
                if (l > 0.9) {
                    f.vilR = Math.atan2(this.stige.x - f.x, this.stige.z - f.z);
                    const d = Math.min(l, dt * 3.8);
                    f.x += Math.sin(f.vilR) * d;
                    f.z += Math.cos(f.vilR) * d;
                    f.fart = 0.7;
                    f.fase += dt * 11;
                } else {
                    s.effekter.sprut(f.x, f.y + 1, f.z, 14, ['#d8c8a8', '#efe6d4'], {
                        fart: 2,
                        opp: 4,
                        s: 0.2,
                    });
                    lyd('tre', 0.6);
                    // Du må fortsatt opp selv. Da er han alt framme hos Eilif.
                    f.x = f.z = 1e5;
                    this.gaar = 0;
                }
            }
        } else if (f.x < 1e4) {
            const d = L(f, s.jeg);
            f.fart = 0;
            if (d < 9) f.vilR = Math.atan2(s.jeg.x - f.x, s.jeg.z - f.z);
            if (this.iRommet && !this.vist) {
                this.vist = true;
                this.merk(this.kurv || this.t === E.jon ? 'klar' : 'ny');
                s.tavle.endret();
            }
            if (this.iRommet && d > 4 && !this.ko.length && (this.hvisk -= dt) < 0) {
                this.hvisk = 7;
                this.si(this.en(SIER.jonRop), 'vinke');
            }
        }
        if (f.slag >= 0 && (f.slag += dt * 2.8) > 1) f.slag = -1;
        drei(f, dt, 8);
    }
    tegn() {
        if (this.h && this.f.x < 1e4 && L(this.f, this.s.jeg) < 60) this.s.folk.tegn(this.f);
    }
}
