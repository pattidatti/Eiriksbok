// De aktive evnene hos eleven: knappen, ventetida, løpet fram og det du ser.

import { lyd } from './lyd';
import { sperretUte } from './regler/murer';
import {
    EVNESLAG,
    EVNEVENT,
    FLERREREKKE,
    SMELLREKKE,
    STORMREKKE,
    VAAPENEVNER,
    fallkraft,
    type Aktiv,
    type Vaapenslag,
} from './regler/aktiv';
import { breddeAv, type Kryp, type Treff } from './regler/kryp';
import { kan } from './regler/evner';
import { gjor, medBue, niva, type Spiller } from './regler/spiller';
import { naerAv, skuddAv, SLIPP } from './regler/ting';
import { vinkel } from './regler/tall';
import type { Spill } from './spill';

const FART = 24,
    /** Så fort du flyr mot den du vil lande på, og så høyt du spretter fra bakken. */
    FLYR = 20,
    SPRETT = 9.5;

export const vaapenslaget = (s: Spiller): Vaapenslag | null =>
    medBue(s) ? 'bue' : s.utstyr.tohand ? 'tohand' : s.utstyr.vaapen > 0 ? 'sverd' : null;

export class Aktive {
    private klar: Partial<Record<Aktiv, number>> = {};
    /** Løpet fram mot den du valgte. */
    private lop: { mot: Kryp; til: number } | null = null;
    /** Spranget i Fallhugget: opp, bort til fienden, og så rett ned. */
    private fall: { mot: Kryp | null; x: number; z: number } | null = null;
    /** Den som står fast i bindepila, så lenge. */
    private bundet: { k: Kryp; til: number; neste: number } | null = null;
    private s: Spill;
    constructor(s: Spill) {
        this.s = s;
    }
    /** Evnene våpenet i hånda gir deg, i den rekkefølgen de ligger på linja. */
    get evner(): Aktiv[] {
        const { sp } = this.s,
            v = vaapenslaget(sp);
        return v ? VAAPENEVNER[v].filter((e) => kan(sp, e)) : [];
    }
    get stormer() {
        return !!this.lop || !!this.fall;
    }
    /** Står det noen der evnen passer, og har du ikke prøvd den før? Da banker knappen. */
    ny(e: Aktiv) {
        const { s } = this,
            j = s.jeg;
        if (s.sp.gjort[`evne:${e}`]) return false;
        if (e === 'taupil') return !s.hule && !!s.takene.finn(9);
        return s.fiender.liste.some((k) => k.t !== 'dod' && Math.hypot(k.x - j.x, k.z - j.z) < 10);
    }
    start(i: number) {
        const { s } = this,
            j = s.jeg,
            e = this.evner[i],
            { modus } = s.kropp;
        if (!e || this.stormer || s.naa < (this.klar[e] ?? 0) || s.bygging.valgt) return;
        if (j.rull > 0 || s.fiske.fase || s.funn.dyr.ri.oppe) return;
        if (e === 'fallhugg') return this.hopp();
        if (modus !== 'gaa') return;
        if (e === 'bakkesmell') return this.smell();
        if (e === 'flerrehugg') return this.flerr();
        if (e === 'taupil') return this.taupil();
        const mot = this.maal(e === 'bindepil' ? 18 : STORMREKKE);
        if (!mot) return;
        j.r = j.vilR = Math.atan2(mot.x - j.x, mot.z - j.z);
        s.motvern.senk();
        if (e === 'bindepil') return this.pil(mot);
        this.brukt(e);
        this.lop = { mot, til: s.naa + STORMREKKE / FART + 0.1 };
        s.usaarbar = Math.max(s.usaarbar, 0.45);
        s.kamera.drag(6);
        lyd('rull');
    }
    /** Den nærmeste foran deg. Den som er i ferd med å slå eller kaste, går foran. */
    maal(rekke: number, rundt = false) {
        const { s } = this,
            j = s.jeg;
        let best = 1e9,
            ut: Kryp | null = null;
        for (const k of s.fiender.liste) {
            if (k.t === 'dod') continue;
            const d = Math.hypot(k.x - j.x, k.z - j.z) - breddeAv(k),
                a = rundt ? 0 : Math.abs(vinkel(j.vilR, Math.atan2(k.x - j.x, k.z - j.z)));
            if (d > rekke || (!s.hule && sperretUte(j.x, j.z, k.x, k.z))) continue;
            const q = d + a * 5 - (k.t === 'varsel' || k.verv === 'kaster' ? 4 : 0);
            if (q < best) {
                best = q;
                ut = k;
            }
        }
        return ut;
    }
    private brukt(e: Aktiv) {
        this.klar[e] = this.s.naa + EVNEVENT[e];
        gjor(this.s.sp, `evne:${e}`);
        this.s.tavle.vent(e, EVNEVENT[e]);
    }
    /** Farten kroppen skal ha mens du stormer. Kalles fra `Kropp.gaa`. */
    fart() {
        if (this.fall) return this.fallfart(this.fall);
        const l = this.lop;
        if (!l) return null;
        const j = this.s.jeg,
            dx = l.mot.x - j.x,
            dz = l.mot.z - j.z,
            d = Math.hypot(dx, dz);
        j.r = j.vilR = Math.atan2(dx, dz);
        if (l.mot.t === 'dod') this.lop = null;
        else if (d - breddeAv(l.mot) < 1.3) this.framme(l.mot);
        // Rakk du ikke fram, for eksempel på grunn av en vegg, stopper du.
        else if (this.s.naa > l.til) this.lop = null;
        return this.lop && { x: (dx / d) * FART, z: (dz / d) * FART };
    }
    /* ---------- fallhugg ---------- */
    /** Fra bakken spretter du opp først. Henger du i fjellet eller svever, slipper du deg rett ned på fienden. */
    private hopp() {
        const { s } = this,
            j = s.jeg,
            { kropp } = s;
        if (kropp.modus === 'svom') return;
        const hoyt = Math.max(0, j.y - s.gulv(j.x, j.z)),
            oppe = kropp.modus !== 'gaa',
            // Fra en kant ser du etter dem nede også.
            mot = this.maal(11 + Math.min(12, hoyt * 0.7), oppe);
        if (!mot && !oppe) return;
        this.brukt('fallhugg');
        s.motvern.senk();
        const r = mot ? Math.atan2(mot.x - j.x, mot.z - j.z) : oppe ? j.r + Math.PI : j.r;
        if (mot || kropp.modus === 'klatre') j.r = j.vilR = r;
        this.fall = {
            mot,
            x: mot?.x ?? j.x + Math.sin(r) * 4,
            z: mot?.z ?? j.z + Math.cos(r) * 4,
        };
        kropp.kastOpp(oppe ? 5 : SPRETT);
        s.usaarbar = Math.max(s.usaarbar, 0.9);
        s.kamera.drag(7);
        lyd('rull');
    }
    private fallfart(f: NonNullable<Aktive['fall']>) {
        const { s } = this,
            j = s.jeg;
        if (s.kropp.modus !== 'luft') {
            this.fall = null;
            return null;
        }
        if (f.mot && f.mot.t !== 'dod') {
            f.x = f.mot.x;
            f.z = f.mot.z;
        }
        const dx = f.x - j.x,
            dz = f.z - j.z,
            d = Math.hypot(dx, dz),
            v = Math.min(FLYR, Math.max(0, d - 0.9) * 8);
        if (d > 0.5) j.vilR = Math.atan2(dx, dz);
        // På toppen av spranget peker klinga ned, og så går det fort.
        if (!s.kropp.stuper && s.kropp.synker) s.kropp.stup();
        s.usaarbar = Math.max(s.usaarbar, 0.25);
        return { x: (dx / (d || 1)) * v, z: (dz / (d || 1)) * v };
    }
    /** Stupet traff bakken. Svarer nei når det ikke var et Fallhugg. */
    landet(fall: number) {
        if (!this.fall) return false;
        const { s } = this,
            j = s.jeg,
            { mot } = this.fall,
            r = 3 + Math.min(2.5, fall * 0.12),
            kraft = fallkraft(fall),
            hendt: Treff[] = [];
        this.fall = null;
        for (const k of this.rundt(r + 0.6))
            this.treff(k, 'fallhugg', hendt, k === mot ? kraft : kraft * 0.6);
        s.fiender.hendt(hendt);
        s.smellring.vis(j.x, j.y + 0.12, j.z, r);
        s.effekter.sprut(j.x, j.y + 0.2, j.z, 30, ['#d8c8a8', '#ffffff', '#9fe6ff'], {
            fart: 9,
            opp: 5,
            s: 0.22,
            liv: 0.6,
        });
        this.smellLyd(j.x, j.z, 0.16 + Math.min(0.2, fall * 0.014));
        return true;
    }
    private rundt(rekke: number) {
        const { s } = this,
            j = s.jeg;
        return s.fiender.liste.filter(
            (k) =>
                k.t !== 'dod' &&
                Math.hypot(k.x - j.x, k.z - j.z) - breddeAv(k) < rekke &&
                (!!s.hule || !sperretUte(j.x, j.z, k.x, k.z))
        );
    }
    /* ---------- flerrehugg og taupil ---------- */
    /** Ett bredt sveip: alle foran deg, og et stykke bak skuldrene, flyr bakover. */
    private flerr() {
        const { s } = this,
            j = s.jeg,
            hendt: Treff[] = [],
            naer = this.maal(FLERREREKKE + 2);
        if (naer) j.r = j.vilR = Math.atan2(naer.x - j.x, naer.z - j.z);
        s.motvern.senk();
        this.brukt('flerrehugg');
        this.sving();
        for (const k of this.rundt(FLERREREKKE))
            if (Math.abs(vinkel(j.r, Math.atan2(k.x - j.x, k.z - j.z))) < 1.85)
                this.treff(k, 'flerrehugg', hendt);
        s.fiender.hendt(hendt);
        s.effekter.slagbue(j.x, j.y + 1, j.z, j.r, FLERREREKKE, 1, s.sp.utstyr.tohand);
        for (let i = -4; i <= 4; i++) {
            const a = j.r + i * 0.42;
            s.stov(j.x + Math.sin(a) * 3.4, j.y, j.z + Math.cos(a) * 3.4, 3);
        }
        this.smellLyd(j.x, j.z, 0.18);
    }
    private taupil() {
        const { s } = this,
            j = s.jeg,
            vei = s.takene.finn(18);
        if (!vei)
            return s.tavle.si(
                s.hule ? 'Taket er for lavt her.' : 'Stå foran et fjell eller en klippe.',
                'vanlig'
            );
        if (!this.harPil()) return;
        const topp = vei[vei.length - 1];
        j.r = j.vilR = Math.atan2(topp.x - j.x, topp.z - j.z);
        this.brukt('taupil');
        s.tavle.endret();
        this.sving();
        lyd('sving', 1);
        s.nett?.si(
            [
                'f',
                'taupil',
                +topp.x.toFixed(1),
                +topp.z.toFixed(1),
                +j.x.toFixed(1),
                +j.z.toFixed(1),
            ],
            true
        );
        s.effekter.skytPil(
            { x: j.x + Math.sin(j.r) * 0.6, y: j.y + 1.25, z: j.z + Math.cos(j.r) * 0.6 },
            () => topp,
            () => s.takene.heng('tau', vei)
        );
    }
    private harPil() {
        const { sp, tavle } = this.s;
        if ((sp.piler ?? 0) > 0) {
            sp.piler!--;
            return true;
        }
        tavle.si('Tom for piler. Lag flere ved en arbeidsbenk.', 'vanlig');
        return false;
    }
    private framme(k: Kryp) {
        const { s } = this,
            hendt: Treff[] = [];
        this.lop = null;
        this.sving();
        this.treff(k, 'stormlop', hendt);
        s.fiender.hendt(hendt);
        this.smellLyd(k.x, k.z, 0.14);
    }
    private smell() {
        const { s } = this,
            j = s.jeg,
            hendt: Treff[] = [];
        s.motvern.senk();
        this.brukt('bakkesmell');
        this.sving();
        for (const k of this.rundt(SMELLREKKE)) this.treff(k, 'bakkesmell', hendt);
        s.fiender.hendt(hendt);
        s.effekter.slagbue(j.x, j.y + 0.3, j.z, j.r, SMELLREKKE, 4, s.sp.utstyr.tohand);
        for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2;
            s.stov(j.x + Math.sin(a) * 2.6, j.y, j.z + Math.cos(a) * 2.6, 5);
        }
        this.smellLyd(j.x, j.z, 0.24);
    }
    private pil(k: Kryp) {
        const { s } = this,
            j = s.jeg;
        if (!this.harPil()) return;
        this.brukt('bindepil');
        s.tavle.endret();
        this.sving();
        lyd('sving', 1);
        s.effekter.skytPil(
            { x: j.x + Math.sin(j.r) * 0.6, y: j.y + 1.25, z: j.z + Math.cos(j.r) * 0.6 },
            () => ({ x: k.x, y: s.gulv(k.x, k.z) + breddeAv(k) + 0.5, z: k.z }),
            () => {
                if (k.t === 'dod') return;
                const hendt: Treff[] = [];
                this.treff(k, 'bindepil', hendt);
                s.fiender.hendt(hendt);
                this.bundet = { k, til: s.naa + EVNESLAG.bindepil.tid, neste: 0 };
                lyd('hardt', 0.8);
            }
        );
    }
    private treff(k: Kryp, e: Aktiv, hendt: Treff[], kraft: number = EVNESLAG[e].skade) {
        const { s } = this,
            j = s.jeg,
            u = s.sp.utstyr,
            bue = e === 'bindepil',
            grunn = bue ? skuddAv(u.bue, niva(s.sp, 'bue')) : naerAv(u, niva(s.sp, 'naerkamp')),
            y = s.gulv(k.x, k.z) + breddeAv(k) + 0.5;
        s.merk(k, bue ? 'bue' : 'naerkamp');
        const gitt = s.fiender.slaa(k, grunn * kraft, j.x, j.z, EVNESLAG[e].dytt, hendt, e);
        s.tall.vis(String(gitt), k.x, y + breddeAv(k), k.z, 'stort', 1.4);
        s.effekter.sprut(k.x, y, k.z, 14, ['#ffffff', '#9fe6ff', '#ffd23f'], {
            fart: 4,
            opp: 4,
            s: 0.16,
            liv: 0.45,
            glo: true,
        });
    }
    /**
     * Figuren svinger eller skyter. Svingen begynner rett etter treffpunktet, ellers ville `Kropp` lagt et
     * vanlig slag oppå evnen.
     */
    private sving() {
        const { s } = this,
            j = s.jeg,
            u = s.sp.utstyr;
        j.holder = medBue(s.sp) ? 'bue' : u.tohand ? 'tohand' : u.vaapen > 1 ? 'sverd' : 'klubbe';
        j.kombo = 3;
        j.slag = (j.holder === 'bue' ? SLIPP : 0.4) + 0.01;
        s.siden = 0;
    }
    private smellLyd(x: number, z: number, stot: number) {
        const { s } = this;
        s.stov(x, s.jeg.y, z, 14);
        s.frys = 0.1;
        s.kamera.stot(stot);
        lyd('hardt');
    }
    /** En ring av lys rundt føttene på den som står fast. */
    steg() {
        const b = this.bundet,
            { s } = this;
        if (!b) return;
        if (b.k.t === 'dod' || s.naa > b.til) {
            this.bundet = null;
            return;
        }
        if (s.naa < b.neste) return;
        b.neste = s.naa + 0.15;
        const y = s.gulv(b.k.x, b.k.z) + 0.45,
            r = breddeAv(b.k) + 0.3;
        for (let i = 0; i < 10; i++) {
            const a = (i / 10) * Math.PI * 2 + s.naa;
            s.effekter.sprut(
                b.k.x + Math.sin(a) * r,
                y,
                b.k.z + Math.cos(a) * r,
                1,
                ['#8dffb8', '#ffffff'],
                {
                    fart: 0.1,
                    opp: 0.3,
                    s: 0.2,
                    liv: 0.35,
                    g: 0,
                    glo: true,
                }
            );
        }
    }
}
