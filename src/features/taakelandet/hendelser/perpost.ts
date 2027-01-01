// Bryllupet i berget, sett fra utsiden: Per Post og brevet som kom hundre år for sent, og berget som løfter seg
// på fire gullsøyler når månen er oppe. Det som skjer der inne, står i ../bryllup.ts, og reglene i
// regler/bryllup.ts.
//
// Alt her er ditt eget. Berget er oppe for hver elev som har fått brevet.

import * as T from 'three';
import { lyd } from '../lyd';
import type { Naa } from '../maalene';
import {
    BERGET,
    INNGANG,
    LOFT,
    PER,
    SIER,
    TRINN,
    erFest,
    iGang,
    kanBegynne,
    trinnet,
    videre,
    type P,
} from '../regler/bryllup';
import { HULDREBERGET } from '../regler/huler';
import { bakke } from '../regler/kart';
import type { Gest, Replikk } from '../regler/krims';
import { paaOya } from '../regler/spiller';
import { jevn, klem } from '../regler/tall';
import { antall } from '../regler/ting';
import { Huldreberg } from '../scene/bryllup';
import { bladstoff } from '../scene/bygg';
import { drei, nyFigur, type Figur } from '../scene/figur';
import { ROLIG } from '../scene/kamera';
import { navngi, navnPaa, type Lappmerke } from '../scene/navnelapper';
import type { Bruk, Spill } from '../spill';

const L = (a: P, b: P) => Math.hypot(a.x - b.x, a.z - b.z),
    ut = (d: number, side = 0): P => ({
        x: BERGET.x + Math.sin(INNGANG.v) * d + Math.cos(INNGANG.v) * side,
        z: BERGET.z + Math.cos(INNGANG.v) * d - Math.sin(INNGANG.v) * side,
    }),
    LONN = 300,
    /** Der du går inn, der de to venter på hverandre, og der du kommer ut. */
    INN = ut(BERGET.r + 0.5),
    MOTES = [ut(21, 1.6), ut(21, -1.6)],
    KOMUT = ut(17.5);

export class Perpost {
    private s: Spill;
    private per: Figur;
    private astrid: Figur;
    private rot = new T.Group();
    private berg: Huldreberg | null = null;
    private blad: T.Material | null = null;
    /** 0 når berget ligger stille, og 1 når det står på søylene. */
    private oppe = 0;
    constructor(s: Spill) {
        this.s = s;
        this.per = navngi(
            nyFigur({
                kjole: '#33507f',
                bukse: '#2f2f45',
                hud: '#efc3a4',
                haar: '#eceaf2',
                hode: 'skjegg',
                sekk: '#8a5632',
            }),
            { id: 'per', navn: 'Per Post', rolle: 'Mister aldri et brev', langt: 60 }
        );
        this.astrid = navngi(
            nyFigur({
                kjole: '#f7efe0',
                bukse: '#f7efe0',
                hud: '#f2c9a6',
                haar: '#8a4a2a',
                hode: 'fletter',
                ansikt: 1,
            }),
            { id: 'astridute', navn: 'Astrid', rolle: 'Hundre år forsinket', langt: 60 }
        );
    }
    private get trinn() {
        return trinnet(this.s.sp);
    }
    private get hale() {
        return antall(this.s.sp.sekk, 'falskhale') > 0;
    }
    private get aapent() {
        return this.trinn >= TRINN.hale && this.oppe > 0.9;
    }
    /** Etter bryllupet står de to ved berget, og siden hjemme utenfor byen. */
    private plassert = false;
    private plasser() {
        this.plassert = true;
        const hjem = this.trinn === TRINN.hjem,
            sett = (f: Figur, p: P, r: number) =>
                Object.assign(f, { x: p.x, z: p.z, y: bakke(p.x, p.z), r, vilR: r });
        const v = INNGANG.v;
        if (hjem) {
            sett(this.per, MOTES[0], v + 1.5);
            sett(this.astrid, MOTES[1], v - 1.5);
        } else {
            sett(this.per, PER, PER.r);
            sett(this.astrid, { x: PER.x - 2.2, z: PER.z + 2 }, PER.r);
        }
    }

    /* ---------- det de sier ---------- */
    private ko: Replikk[] = [];
    private boble: { f: Figur; igjen: number; gest: Gest } | null = null;
    private get prater() {
        return !!this.boble || this.ko.length > 0;
    }
    private snakk(dt: number) {
        const { s } = this;
        if (this.boble) {
            const { f, gest } = this.boble,
                l = navnPaa(f)!;
            f.gjor = gest;
            if ((this.boble.igjen -= dt) <= 0) l.sier = '';
            if (this.boble.igjen > -0.2) return;
            f.gjor = null;
            this.boble = null;
        }
        if (s.feiring.naa || s.tavle.s.sted || s.tavle.s.vindu) return;
        const n = this.ko.shift();
        if (!n) return;
        const f = n[0] === 'astrid' ? this.astrid : this.per;
        navnPaa(f)!.sier = n[1];
        this.boble = { f, igjen: 1.8 + n[1].length * 0.055, gest: n[2] ?? 'prate' };
    }
    private nr = 0;
    private neste(l: string[], hvem = 'per'): Replikk {
        return [hvem, l[this.nr++ % l.length]];
    }

    /* ---------- merker, mål og pil ---------- */
    get merke(): Lappmerke | null {
        const { sp } = this.s;
        if (paaOya(sp)) return null;
        return kanBegynne(sp) ? 'ny' : this.trinn === TRINN.hjem ? 'klar' : null;
    }
    get punkt(): (P & { y?: number }) | null {
        const { s, trinn: t } = this;
        if (s.hule) return null;
        if (t === 0 || t === TRINN.hjem) return this.per;
        if (!this.hale && t < TRINN.hjem)
            return s.by.soner.find((q) => q.slag === 'benk' && q.benk === 'arbeidsbenk') ?? null;
        return { ...INN, y: bakke(INN.x, INN.z) + 5 };
    }
    get maal(): Naa | null {
        const { s, trinn: t } = this,
            m = (id: string, tekst: string, om = '', ikon = 'tegn:folk'): Naa => ({
                id: `bryllup:${id}`,
                tekst,
                om,
                ikon,
                sted: 'bryllup',
                har: 0,
                av: 1,
            });
        if (kanBegynne(s.sp)) return m('se', 'Snakk med Per Post vest for Klokkeheim');
        if (!iGang(s.sp)) return null;
        if (t === TRINN.hjem) return m('hjem', 'Snakk med Per og Astrid');
        if (!this.hale)
            return m('hale', 'Lag en falsk hale på arbeidsbenken', '1 tau og 1 skinn', 'falskhale');
        return erFest(s.himmel.klokke)
            ? m('inn', 'Gå inn i berget', '', 'tegn:hule')
            : m('vent', 'Gå til berget, og vent på månen', '', 'tegn:hule');
    }

    /* ---------- det du kan gjøre ---------- */
    bruk(): Bruk {
        const { s, trinn: t } = this,
            { sp, jeg: j } = s;
        if (s.hule || paaOya(sp) || this.prater || this.venter) return null;
        const med = (f: Figur, tekst: string, gjor: () => void): Bruk => ({
            tekst,
            gjor: () => {
                s.vendMot(f);
                gjor();
            },
        });
        if (L(this.per, j) < 3.4) return med(this.per, 'Snakk med Per Post', () => this.snakkMed());
        if (t >= TRINN.hjem && L(this.astrid, j) < 3.4)
            return med(this.astrid, 'Snakk med Astrid', () =>
                t === TRINN.hjem
                    ? this.snakkMed()
                    : this.ko.push(this.neste(SIER.astridEtter, 'astrid'))
            );
        if (t < TRINN.hale || t === TRINN.hjem || L(BERGET, j) > BERGET.r + 8) return null;
        if (this.aapent) return { tekst: 'Gå inn i berget', gjor: () => this.gaaInn() };
        if (!erFest(s.himmel.klokke))
            return { tekst: 'Sett deg, og vent på månen', gjor: () => (this.venter = 0.01) };
        return null;
    }
    private snakkMed() {
        const { s, trinn: t } = this;
        if (kanBegynne(s.sp)) {
            this.ko.push(...SIER.start);
            this.til(TRINN.hale);
        } else if (t === 0) this.ko.push(this.neste(SIER.foer));
        else if (t === TRINN.hale)
            this.ko.push(this.neste(this.hale ? SIER.harHale : SIER.trengerHale));
        else if (t === TRINN.inne)
            this.ko.push(this.neste(this.hale ? SIER.paaVei : SIER.trengerHale));
        else if (t === TRINN.hjem) {
            this.til(TRINN.ferdig);
            this.ko.push(...SIER.hjem);
            this.lonn = 4;
            this.skatt = true;
            s.gaXp('slaas', 160);
        } else this.ko.push(this.neste(SIER.etter));
    }
    private til(trinn: number) {
        const { s } = this;
        if (!videre(s.sp, trinn)) return;
        // Hintet oppe i hjørnet følger oppdraget du nettopp gjorde noe i.
        s.sp.gjort['folger:stor'] = 3;
        lyd('fro', 0.6);
        s.tavle.endret();
        s.lagre?.();
        s.nett?.lagre();
    }
    private gaaInn() {
        const { s } = this;
        if (!this.hale && this.trinn < TRINN.hjem) {
            lyd('nei', 0.7);
            const j = s.jeg;
            return s.tall.vis(
                'Uten hale kaster de meg ut.',
                j.x,
                j.y + 2.5,
                j.z,
                'tale',
                1,
                2.6,
                j
            );
        }
        lyd('puff', 0.8);
        // Går du inn før berget er ferdig vist fram, er visningen over.
        this.viser = -1;
        s.gaaInn(1, HULDREBERGET);
    }
    /** Du tar Astrid i hånda, og så er dere ute. Der er det morgen. */
    ut() {
        const { s } = this,
            forste = this.trinn === TRINN.hjem;
        s.gaaUt(false);
        if (forste) s.himmel.klokke = 5.4;
        this.oppe = forste ? 0.5 : this.oppe;
        this.plasser();
        s.flyttTil(KOMUT.x, KOMUT.z, INNGANG.v);
        lyd('puff', 0.8);
        s.stov(s.jeg.x, s.jeg.y, s.jeg.z, 18);
        if (forste) s.feiring.start('Astrid er fri', 'Hundre år for sent, men i tide', 'tegn:hule');
        s.tavle.endret();
    }

    /* ---------- ventinga ---------- */
    private venter = 0;
    private vent(dt: number) {
        const { s } = this;
        if (!this.venter) return;
        this.venter += dt;
        const h = s.himmel,
            j = s.jeg;
        j.gjor = 'sitte';
        j.vilR = Math.atan2(BERGET.x - j.x, BERGET.z - j.z);
        // Himmelen går fort, og så roligere mot slutten.
        const igjen = (20.7 - h.klokke + 24) % 24;
        h.klokke = (h.klokke + dt * klem(igjen * 0.9, 0.4, 3.4)) % 24;
        s.dagen.skumrer = true;
        const ferdig = erFest(h.klokke) && h.klokke > 20.5;
        if (
            !ferdig &&
            this.venter < 14 &&
            (this.venter < 0.6 || s.farten < 1.5) &&
            s.fiender.fare < 0.3
        )
            return;
        this.venter = 0;
        j.gjor = null;
        if (ferdig) s.tavle.endret();
    }

    /* ---------- hvert bilde ---------- */
    private lagBerget() {
        const { s } = this;
        if (this.berg) return;
        s.ute.add(this.rot);
        s.natur.rydd(BERGET.x, BERGET.z, BERGET.r + 5);
        for (const p of [INN, ...MOTES, KOMUT, PER]) s.natur.rydd(p.x, p.z, 5);
        this.berg = new Huldreberg(
            this.rot,
            BERGET.x,
            bakke(BERGET.x, BERGET.z) - 0.2,
            BERGET.z,
            (this.blad = bladstoff(s.hoy))
        );
    }
    private roper = 2;
    private viser = -1;
    steg(dt: number) {
        const { s, per, astrid, trinn: t } = this,
            j = s.jeg,
            d = L(BERGET, j);
        this.rot.visible = !s.hule && !paaOya(s.sp) && d < 330;
        if (s.hule || paaOya(s.sp)) {
            this.ko.length = 0;
            return;
        }
        if (!this.berg && d < 300) this.lagBerget();
        if (t > 0 && d < 170) s.forbered.berget();
        // Lagringen er ikke lest når spillet lages, så de får plassene sine her.
        if (!this.plassert) this.plasser();
        this.snakk(dt);
        this.betal(dt);
        this.vent(dt);
        // De går ikke hjem mens du ser på.
        if (t === TRINN.ferdig && !this.prater && L(per, PER) > 5 && L(per, j) > 60) this.plasser();
        for (const f of [per, astrid]) {
            if (L(f, j) < 13 && !(this.prater && t === TRINN.ferdig && L(per, PER) > 5))
                f.vilR = Math.atan2(j.x - f.x, j.z - f.z);
            else if (this.prater && t === TRINN.ferdig) {
                const o = f === per ? astrid : per;
                f.vilR = Math.atan2(o.x - f.x, o.z - f.z);
            }
            drei(f, dt, 6);
        }
        if (
            kanBegynne(s.sp) &&
            (this.roper -= dt) < 0 &&
            L(per, j) < 60 &&
            L(per, j) > 5 &&
            !this.prater
        ) {
            this.roper = 11;
            this.ko.push(['per', SIER.roper, 'vinke']);
        }
        if (!this.berg || !this.rot.visible) return;
        const vil = erFest(s.himmel.klokke) && t !== TRINN.hjem ? 1 : 0,
            foer = this.oppe;
        this.oppe = klem(this.oppe + (vil ? dt : -dt) / 4.2, 0, 1);
        if (vil && foer === 0 && d < 90) {
            lyd('stein', 0.8);
            lyd('lur', 0.7);
            if (d < 60 && t < TRINN.hjem && t > 0) this.viser = 5;
        }
        const roerer = this.oppe > 0 && this.oppe < 1 ? 1 : 0;
        if (roerer && d < 80) {
            s.kamera.stot(dt * 0.5 * (1 - d / 90));
            if (Math.random() < dt * 14) {
                const a = Math.random() * 6.28;
                s.effekter.sprut(
                    BERGET.x + Math.sin(a) * 12,
                    bakke(BERGET.x, BERGET.z) + 0.5 + this.oppe * LOFT,
                    BERGET.z + Math.cos(a) * 12,
                    6,
                    ['#d8c8a8', '#b8a68a', '#ffe27a'],
                    { fart: 3, opp: 3, s: 0.4, liv: 1.2 }
                );
            }
        }
        this.film(dt);
        this.berg.steg(jevn(this.oppe, 0, 1), INNGANG.v, roerer);
    }
    /** Den første gangen skal du få se det. */
    private film(dt: number) {
        const { s } = this;
        if (this.viser < 0) return;
        const y = bakke(BERGET.x, BERGET.z);
        if (this.viser === 5 && !ROLIG.matches) {
            const p = ut(32, 7);
            s.kamera.fram = {
                fra: new T.Vector3(p.x, bakke(p.x, p.z) + 3.4, p.z),
                mot: new T.Vector3(BERGET.x, y + 5.5, BERGET.z),
                side: 0.55,
            };
            s.trygg = Math.max(s.trygg, 5.5);
        }
        if ((this.viser -= dt) >= 0) return;
        s.kamera.fram = null;
        s.tavle.endret();
    }
    private lonn = 0;
    private lonntid = 0;
    private skatt = false;
    private betal(dt: number) {
        const { s } = this;
        if (this.lonn > 0 && (this.lonntid -= dt) < 0) {
            this.lonntid = 0.3;
            this.lonn--;
            s.faPenger(LONN / 4, s.jeg.x, s.jeg.y + 1.2, s.jeg.z);
        }
        if (!this.skatt || this.prater) return;
        this.skatt = false;
        s.skatter.her('hule:bryllup');
    }
    tegn() {
        const { s } = this;
        if (s.hule || paaOya(s.sp)) return;
        if (L(this.per, s.jeg) < 130) s.folk.tegn(this.per);
        if (this.trinn >= TRINN.hjem && L(this.astrid, s.jeg) < 130) s.folk.tegn(this.astrid);
    }
    /** Berget er berg. Du går inn med knappen, ikke med hodet. */
    skyvUt(p: P, r: number) {
        const d = Math.hypot(p.x - BERGET.x, p.z - BERGET.z),
            m = BERGET.r - 0.6 + r;
        if (d >= m) return;
        const k = m / (d || 1);
        p.x = BERGET.x + (d ? p.x - BERGET.x : 1) * k;
        p.z = BERGET.z + (p.z - BERGET.z) * k;
    }
    dispose() {
        this.berg?.dispose();
        this.blad?.dispose();
        this.rot.removeFromParent();
    }
}
