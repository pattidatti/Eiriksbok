// De aktive evnene hos eleven: knappen, ventetida, løpet fram og det du ser.

import { lyd } from './lyd';
import { sperretUte } from './regler/murer';
import { EVNESLAG, EVNEVENT, SMELLREKKE, STORMREKKE, type Aktiv } from './regler/aktiv';
import { breddeAv, type Kryp, type Treff } from './regler/kryp';
import { kan } from './regler/evner';
import { gjor, medBue, niva, type Spiller } from './regler/spiller';
import { naerAv, skuddAv, SLIPP } from './regler/ting';
import { vinkel } from './regler/tall';
import type { Spill } from './spill';

const FART = 24;

/** Evnen våpenet i hånda gir deg akkurat nå, eller ingen. */
const aktivEvne = (s: Spiller): Aktiv | null => {
    const u = s.utstyr;
    const e: Aktiv | null = medBue(s)
        ? 'bindepil'
        : u.tohand
          ? 'bakkesmell'
          : u.vaapen > 0
            ? 'stormlop'
            : null;
    return e && kan(s, e) ? e : null;
};

export class Aktive {
    private klar = 0;
    private nr = 0;
    /** Løpet fram mot den du valgte. */
    private lop: { mot: Kryp; til: number } | null = null;
    /** Den som står fast i bindepila, så lenge. */
    private bundet: { k: Kryp; til: number; neste: number } | null = null;
    private s: Spill;
    constructor(s: Spill) {
        this.s = s;
    }
    get evne() {
        return aktivEvne(this.s.sp);
    }
    get stormer() {
        return !!this.lop;
    }
    /** Står det noen der evnen passer, og har du ikke prøvd den før? Da banker knappen. */
    get ny() {
        const e = this.evne,
            j = this.s.jeg;
        return (
            !!e &&
            !this.s.sp.gjort[`evne:${e}`] &&
            this.s.fiender.liste.some((k) => k.t !== 'dod' && Math.hypot(k.x - j.x, k.z - j.z) < 10)
        );
    }
    start() {
        const { s } = this,
            j = s.jeg,
            e = this.evne;
        if (!e || this.lop || s.naa < this.klar || s.bygging.valgt) return;
        if (s.kropp.modus !== 'gaa' || j.rull > 0 || s.fiske.fase) return;
        if (e === 'bakkesmell') return this.smell();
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
    private maal(rekke: number) {
        const { s } = this,
            j = s.jeg;
        let best = 1e9,
            ut: Kryp | null = null;
        for (const k of s.fiender.liste) {
            if (k.t === 'dod') continue;
            const d = Math.hypot(k.x - j.x, k.z - j.z) - breddeAv(k),
                a = Math.abs(vinkel(j.vilR, Math.atan2(k.x - j.x, k.z - j.z)));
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
        this.klar = this.s.naa + EVNEVENT;
        gjor(this.s.sp, `evne:${e}`);
        this.s.tavle.sett({ evne: { nr: ++this.nr, sek: EVNEVENT } });
    }
    /** Farten kroppen skal ha mens du stormer. Kalles fra `Kropp.gaa`. */
    fart() {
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
            hendt: Treff[] = [],
            rundt = s.fiender.liste.filter(
                (k) =>
                    k.t !== 'dod' &&
                    Math.hypot(k.x - j.x, k.z - j.z) - breddeAv(k) < SMELLREKKE &&
                    (!!s.hule || !sperretUte(j.x, j.z, k.x, k.z))
            );
        s.motvern.senk();
        this.brukt('bakkesmell');
        this.sving();
        for (const k of rundt) this.treff(k, 'bakkesmell', hendt);
        s.fiender.hendt(hendt);
        s.effekter.slagbue(j.x, j.y + 0.3, j.z, j.r, SMELLREKKE, Math.PI * 2, s.sp.utstyr.vaapen);
        for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2;
            s.stov(j.x + Math.sin(a) * 2.6, j.y, j.z + Math.cos(a) * 2.6, 5);
        }
        this.smellLyd(j.x, j.z, 0.24);
    }
    private pil(k: Kryp) {
        const { s } = this,
            j = s.jeg;
        if ((s.sp.piler ?? 0) <= 0) {
            s.tavle.si('Tom for piler. Lag flere ved en arbeidsbenk.', 'vanlig');
            return;
        }
        s.sp.piler!--;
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
    private treff(k: Kryp, e: Aktiv, hendt: Treff[]) {
        const { s } = this,
            j = s.jeg,
            u = s.sp.utstyr,
            bue = e === 'bindepil',
            grunn = bue ? skuddAv(u.bue, niva(s.sp, 'bue')) : naerAv(u, niva(s.sp, 'naerkamp')),
            y = s.gulv(k.x, k.z) + breddeAv(k) + 0.5;
        s.merk(k, bue ? 'bue' : 'naerkamp');
        const gitt = s.fiender.slaa(
            k,
            grunn * EVNESLAG[e].skade,
            j.x,
            j.z,
            EVNESLAG[e].dytt,
            hendt
        );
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
