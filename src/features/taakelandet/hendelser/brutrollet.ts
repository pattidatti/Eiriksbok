// Trollet på brua vest for byen, sett fra utsiden: gråten du hører fra veien, praten, og ferien. Natta på brua
// står i ../brutroll.ts, og reglene i regler/brutroll.ts.
//
// Brua er ekte: du kan gå over elva på den når som helst.

import * as T from 'three';
import { lyd } from '../lyd';
import type { Naa } from '../maalene';
import {
    BREDDE,
    BRUA,
    ENDE,
    FELT,
    FESTE,
    HALV,
    SIER,
    TRINN,
    bruflata,
    iGang,
    kanBegynne,
    trinnet,
    videre,
    visesVei,
    type P,
} from '../regler/brutroll';
import type { Flate, Vegg } from '../regler/flater';
import { TROLLBRUA } from '../regler/huler';
import { linjene, vannflate } from '../regler/kart';
import type { Gest, Replikk } from '../regler/krims';
import { paaOya } from '../regler/spiller';
import { bland, jevn, klem } from '../regler/tall';
import { Brutrolldukke, Bruscene } from '../scene/brua';
import { ROLIG } from '../scene/kamera';
import type { Lapp, Lappmerke } from '../scene/navnelapper';
import type { Bruk, Spill } from '../spill';
import { villyd } from '../villyd';

const L = (a: P, b: P) => Math.hypot(a.x - b.x, a.z - b.z),
    ute = (x: number, z: number): P => ({ x: BRUA.x + x, z: BRUA.z + z }),
    /** Der trollet sitter, og der det lander i elva. */
    SITTER = ute(HALV + 3.6, 1.6),
    UTI = ute(-0.9, 15),
    LONN = 260,
    HOPP = 1.5,
    VANN = ['#ffffff', '#bfe6f2', '#7cc4dc'];

export class Brutrollet {
    private s: Spill;
    readonly rot = new T.Group();
    private bru: Bruscene | null = null;
    private dukke: Brutrolldukke | null = null;
    private lapp: Lapp = {
        id: 'brutroll',
        navn: 'Brutrollet',
        rolle: 'Har ikke hatt fri på 300 år',
        x: SITTER.x,
        y: BRUA.y + 7.2,
        z: SITTER.z,
        langt: 70,
        sier: '',
    };
    private graater = 1;
    constructor(s: Spill) {
        this.s = s;
    }
    private get trinn() {
        return trinnet(this.s.sp);
    }
    /** Er trollet hjemme? Er det på ferie, er brua din. */
    private get hjemme() {
        return this.trinn !== TRINN.vakt;
    }

    /* ---------- det det sier ---------- */
    private ko: Replikk[] = [];
    private boble: { igjen: number; gest: Gest } | null = null;
    private get prater() {
        return !!this.boble || this.ko.length > 0;
    }
    private snakk(dt: number) {
        const { s } = this;
        if (this.boble) {
            if ((this.boble.igjen -= dt) <= 0) this.lapp.sier = '';
            if (this.boble.igjen > -0.2) return;
            this.boble = null;
            if (!this.ko.length) this.hulker = false;
        }
        if (s.feiring.naa || s.tavle.s.sted || s.tavle.s.vindu) return;
        const n = this.ko.shift();
        if (!n) return;
        this.lapp.sier = n[1];
        this.boble = { igjen: 1.8 + n[1].length * 0.055, gest: n[2] ?? 'prate' };
        const graat = this.graater > 0.5 && n[1].includes('BUHUU');
        if (graat) {
            villyd(s, 'snufs', SITTER.x, SITTER.z, 0.8, 60);
            this.taarer(26);
        }
    }
    private nr = 0;
    private neste(l: string[]): Replikk {
        return ['troll', l[this.nr++ % l.length]];
    }

    /* ---------- merker, mål og pil ---------- */
    get merke(): Lappmerke | null {
        const { sp } = this.s;
        if (paaOya(sp)) return null;
        return kanBegynne(sp) ? 'ny' : this.trinn === TRINN.hjem ? 'klar' : null;
    }
    get punkt(): (P & { y?: number }) | null {
        return this.s.hule ? null : { ...SITTER, y: BRUA.y + 5 };
    }
    get maal(): Naa | null {
        const { s, trinn: t } = this,
            m = (id: string, tekst: string): Naa => ({
                id: `brutroll:${id}`,
                tekst,
                om: '',
                ikon: 'tegn:hule',
                sted: 'brutroll',
                har: 0,
                av: 1,
            });
        if (iGang(s.sp))
            return t === TRINN.hjem
                ? m('hjem', 'Snakk med brutrollet')
                : m('inn', 'Pass brua i natt');
        // Du får høre om det når du er i nærheten. Da kan du ikke la være å gå dit.
        return visesVei(s.sp) && L(SITTER, s.jeg) < 130 ? m('se', 'Noen gråter ved elva') : null;
    }

    /* ---------- det du kan gjøre ---------- */
    bruk(): Bruk {
        const { s, trinn: t } = this,
            j = s.jeg;
        if (
            s.hule ||
            paaOya(s.sp) ||
            (this.prater && !this.hulker) ||
            this.reiser ||
            this.hopp >= 0 ||
            !this.bru
        )
            return null;
        if (j.y < BRUA.y - 1.5 || L(SITTER, j) > (this.hjemme ? 7.6 : 9)) return null;
        const med = (tekst: string, gjor: () => void): Bruk => ({
            tekst,
            gjor: () => {
                s.vendMot(SITTER);
                gjor();
            },
        });
        if (t === TRINN.vakt) return med('Pass brua', () => this.gaaInn());
        if (t === TRINN.ferdig && this.spurte)
            return med('Pass brua en natt til', () => {
                this.spurte = false;
                this.gaaInn();
            });
        return med('Snakk med brutrollet', () => this.snakkMed());
    }
    private spurte = false;
    /** Det du hører nå, er bare gråt. Da kan du avbryte. */
    private hulker = false;
    private snakkMed() {
        const { s, trinn: t } = this;
        if (this.hulker) {
            this.hulker = false;
            this.ko.length = 0;
            this.boble = null;
        }
        if (kanBegynne(s.sp)) {
            this.ko.push(...SIER.start);
            this.reiser = true;
        } else if (t === 0) this.ko.push(this.neste(SIER.graater));
        else if (t === TRINN.hjem) {
            this.til(TRINN.ferdig);
            this.ko.push(...SIER.hjem);
            this.lonn = 4;
            this.skatt = true;
            s.gaXp('slaas', 160);
        } else {
            this.ko.push(this.neste(SIER.etter));
            this.spurte = true;
        }
    }
    private til(trinn: number) {
        const { s } = this;
        if (!videre(s.sp, trinn)) return;
        // Hintet oppe i hjørnet følger oppdraget du nettopp gjorde noe i.
        s.sp.gjort['folger:stor'] = 4;
        lyd('fro', 0.6);
        s.tavle.endret();
        s.lagre?.();
        s.nett?.lagre();
    }
    private gaaInn() {
        lyd('klikk', 0.8);
        this.s.gaaInn(1, TROLLBRUA);
    }
    /** Du sov i trollsenga. Nå er det morgen, og noen er kommet hjem. */
    ut() {
        const { s } = this;
        s.gaaUt(false);
        s.himmel.klokke = 6.4;
        const p = ute(HALV + 9, 1.4);
        s.flyttTil(p.x, p.z, -Math.PI / 2);
        s.jeg.y = BRUA.y;
        this.hopp = -1;
        this.graater = 0;
        s.tavle.endret();
        if (this.trinn !== TRINN.hjem) return;
        lyd('puff', 0.8);
        s.feiring.start('Brua er passet', 'Og noen har vært på stranda', 'tegn:hule');
    }

    /* ---------- hvert bilde ---------- */
    private reiser = false;
    /** Sekunder til det hopper. Under null er når det ikke skal hoppe. */
    private sats = -1;
    /** Sekunder siden trollet hoppet. Under null er når det ikke skjer. */
    private hopp = -1;
    private lag() {
        const { s } = this;
        if (this.bru) return;
        s.ute.add(this.rot);
        this.bru = new Bruscene().ferdig();
        this.bru.rot.position.set(BRUA.x, BRUA.y, BRUA.z);
        this.rot.add(this.bru.rot);
        this.dukke = new Brutrolldukke(this.rot);
        s.natur.rydd(BRUA.x, BRUA.z, BREDDE + 3);
        for (const u of [-1, 1])
            for (const d of [6, 14, HALV + 4, ENDE + 1, ENDE + 6])
                s.natur.rydd(BRUA.x + u * d, BRUA.z, d > HALV ? FESTE.b + 3 : BREDDE + 3);
        this.gulvene();
    }
    /** Dekket, murene og rampene, så du kan gå på dem. */
    private gulvene() {
        const flater: Flate[] = [],
            vegger: Vegg[] = [],
            r = Math.PI / 2;
        for (let i = 0; i < FELT.lang; i++) {
            const x = -HALV + (i + 0.5) * FELT.l,
                a = bruflata(x - FELT.l / 2),
                b = bruflata(x + FELT.l / 2);
            flater.push({
                ...ute(x, 0),
                r,
                hl: BREDDE,
                hb: FELT.l / 2 + 0.02,
                y: BRUA.y + a,
                stig: b - a,
            });
        }
        for (const u of [-1, 1]) {
            const m = ute(u * (HALV + FESTE.l / 2), 0);
            flater.push({ ...m, r, hl: FESTE.b, hb: FESTE.l / 2 + 0.05, y: BRUA.y });
            flater.push({
                ...ute(u * (ENDE + 3.6), 0),
                r,
                hl: 3,
                hb: 3.7,
                y: BRUA.y - (u < 0 ? 0.95 : 0),
                stig: u < 0 ? 0.95 : -0.95,
            });
            vegger.push({
                ...m,
                r,
                hl: FESTE.b,
                hb: FESTE.l / 2,
                y0: BRUA.y - 12,
                y1: BRUA.y - 0.1,
                glatt: true,
            });
            vegger.push({
                ...ute(u * 12.6, 0),
                r: 0,
                hl: 2,
                hb: 3.6,
                y0: BRUA.y - 14,
                y1: BRUA.y - 1.2,
                glatt: true,
            });
        }
        this.s.hoyder.sett('trollbrua', { flater, vegger });
    }
    private taarer(n: number) {
        const { s } = this;
        for (const u of [-0.55, 0.55])
            s.effekter.sprut(
                SITTER.x + 2.2,
                BRUA.y + 4.7,
                SITTER.z + u,
                n,
                ['#bfe6ff', '#ffffff'],
                {
                    fart: 1.1,
                    opp: 3.4,
                    s: 0.24,
                    g: 11,
                    liv: 1.1,
                    mot: { x: 3.6, z: u * 5 },
                }
            );
    }
    private hulk = 2;
    steg(dt: number) {
        const { s, trinn: t } = this,
            j = s.jeg,
            d = L(BRUA, j);
        this.rot.visible = !s.hule && !paaOya(s.sp) && d < 340;
        if (s.hule || paaOya(s.sp)) {
            this.ko.length = 0;
            return s.lapper.fjern('brutroll');
        }
        if (d < 300) this.lag();
        if (!this.bru || !this.dukke || !this.rot.visible) return s.lapper.fjern('brutroll');
        if (d < 150) s.forbered.brua();
        this.snakk(dt);
        this.betal(dt);
        this.bru.steg(dt, j.x - BRUA.x, j.z - BRUA.z);
        const graater = t === 0 && !this.reiser && this.hopp < 0,
            naer = L(SITTER, j);
        this.graater += ((graater ? 1 : 0) - this.graater) * Math.min(1, dt * 1.6);
        if (graater && !this.prater && naer < 90 && (this.hulk -= dt) < 0) {
            this.hulk = 3.4;
            villyd(s, 'snufs', SITTER.x, SITTER.z, 1, 100);
            this.taarer(9);
            if (naer < 60) {
                this.ko.push(this.neste(SIER.graater));
                this.hulker = true;
            }
        }
        // Ferdig med å forklare. Nå er det ferie!
        if (this.reiser && !this.prater && this.sats < 0) {
            this.sats = ROLIG.matches ? 0.2 : 1.5;
            if (!ROLIG.matches) {
                // Kameraet går først ut på brua. Så kommer trollet flygende inn i bildet.
                s.trygg = Math.max(s.trygg, 7);
                s.kamera.fram = {
                    fra: new T.Vector3(BRUA.x + 3, BRUA.y + 5.2, BRUA.z + 0.5),
                    mot: new T.Vector3(UTI.x, BRUA.y - 3.5, UTI.z + 4),
                };
            }
        }
        if (this.sats >= 0 && (this.sats -= dt) < 0) {
            this.reiser = false;
            this.hopp = 0;
            this.til(TRINN.vakt);
            lyd('hopp', 1);
        }
        this.trollet(dt);
        if (this.dukke.rot.visible) s.lapper.fast(this.lapp);
        else s.lapper.fjern('brutroll');
    }
    private trollet(dt: number) {
        const { s, trinn: t } = this,
            q = this.dukke!,
            fri = this.hopp >= 0,
            borte = t === TRINN.vakt && !fri;
        q.rot.visible = !borte;
        q.badering.visible = this.reiser || fri;
        q.sol.visible = t >= TRINN.hjem;
        q.koffert.visible = t >= TRINN.hjem || this.reiser;
        if (borte) return;
        const p = { x: SITTER.x, y: BRUA.y, z: SITTER.z, r: Math.PI / 2 };
        if (fri) {
            const foer = this.hopp;
            this.hopp += dt;
            const u = klem(this.hopp / HOPP, 0, 1),
                vann = Math.max(0, vannflate(UTI.x, UTI.z)) - 1.3;
            if (u < 1) {
                p.x = bland(SITTER.x, UTI.x, u);
                p.z = bland(SITTER.z, UTI.z, u);
                p.y = bland(BRUA.y, vann, u * u) + Math.sin(u * Math.PI) * 5.5;
                p.r += u * 6.6;
            } else {
                if (foer < HOPP) {
                    lyd('hardt', 0.8);
                    villyd(s, 'plask', UTI.x, UTI.z, 1, 120);
                    s.kamera.stot(0.7);
                    s.effekter.sprut(UTI.x, vann + 1.4, UTI.z, 90, VANN, {
                        fart: 11,
                        opp: 13,
                        s: 0.7,
                        liv: 1.6,
                        g: 15,
                        sprett: false,
                        spred: 2,
                    });
                }
                const v = this.medElva((this.hopp - HOPP) * 4.6),
                    g = Math.sin(this.hopp * 2.2);
                p.x = v.x;
                p.z = v.z;
                p.y = vann + g * 0.14 - Math.max(0, 1 - (this.hopp - HOPP) * 1.4) * 2.6;
                p.r = Math.PI / 2 - 0.9 + Math.sin(this.hopp * 0.5) * 0.5;
                if (this.hopp > 4.6 && this.hopp - dt <= 4.6) {
                    s.kamera.fram = null;
                    s.tavle.nyttSted('Trollbrua', 'I natt er den din');
                }
                if (this.hopp > 26) this.hopp = -1;
            }
        }
        q.rot.position.set(p.x, p.y, p.z);
        q.rot.rotation.y = p.r;
        this.lapp.x = p.x;
        this.lapp.y = p.y + 7.2;
        this.lapp.z = p.z;
        this.lapp.rolle =
            t >= TRINN.hjem ? 'Nettopp hjemme fra ferie' : 'Har ikke hatt fri på 300 år';
        const b = this.boble;
        q.steg(dt, {
            graater: jevn(this.graater, 0, 1),
            brent: t >= TRINN.hjem ? 1 : 0,
            snakker: !!b && b.igjen > 0,
            vinker: fri || this.sats >= 0 || b?.gest === 'juble' || b?.gest === 'peke',
        });
    }
    /** Et sted `m` meter nedover elva fra der trollet hoppet uti. */
    private medElva(m: number): P {
        const { x, z } = linjene().elva;
        let i = 0;
        for (let k = 1; k < x.length; k++)
            if (Math.hypot(x[k] - UTI.x, z[k] - UTI.z) < Math.hypot(x[i] - UTI.x, z[i] - UTI.z))
                i = k;
        let a = { ...UTI };
        for (let k = i + 1; k < x.length; k++) {
            const b = { x: x[k], z: z[k] },
                l = L(a, b);
            if (l >= m) return { x: bland(a.x, b.x, m / l), z: bland(a.z, b.z, m / l) };
            m -= l;
            a = b;
        }
        return a;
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
        s.skatter.her('hule:brutroll');
    }
    /** Trollet er stort. Du går rundt. */
    skyvUt(p: P, r: number, y: number) {
        if (!this.dukke?.rot.visible || this.hopp >= 0 || y < BRUA.y - 1) return;
        for (const [q, m] of [
            [SITTER, 2.2],
            [{ x: SITTER.x + 2.6, z: SITTER.z }, 1.8],
        ] as const) {
            const d = L(q, p);
            if (d >= m + r) continue;
            const k = (m + r) / (d || 1);
            p.x = q.x + (d ? p.x - q.x : 1) * k;
            p.z = q.z + (p.z - q.z) * k;
        }
    }
    dispose() {
        this.bru?.dispose();
        this.dukke?.dispose();
        this.rot.removeFromParent();
    }
}
