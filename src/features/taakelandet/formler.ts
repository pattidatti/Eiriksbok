// Formlene slik du ser dem: gnisten som flyr, vinden, isen på vannet, lynet, og reisene som tar deg av sted.
// Hva de koster og når du kan dem, står i regler/trolldom.ts.

import * as T from 'three';
import { lyd } from './lyd';
import { EVNESLAG, type Evneslag } from './regler/aktiv';
import { ankomst } from './regler/baseplan';
import { bakke, vannflate, STED } from './regler/kart';
import { breddeAv, type Kryp, type Treff } from './regler/kryp';
import { sperretUte } from './regler/murer';
import { gjor } from './regler/spiller';
import { klem, vinkel } from './regler/tall';
import { TING, antall, ta } from './regler/ting';
import {
    FORMLER,
    GNISTFART,
    ISTID,
    LYNHOPP,
    LYNLANGT,
    STEINTID,
    harRuna,
    kanFormel,
    trollkraft,
    type Formel,
} from './regler/trolldom';
import type { Tryllet } from './nett/pakker';
import { Isdeler, Lynstreker } from './scene/trolldeler';
import type { Spill } from './spill';

type Sted = { x: number; y: number; z: number };
type Kule = {
    fra: Sted;
    til: () => Sted;
    t: number;
    tid: number;
    farger: string[];
    framme: () => void;
};
type Flak = { id: string; x: number; y: number; z: number; r: number; fra: number; til: number };
/** Så langt fra hverandre ligger isflakene, og så brede er de. */
const FLAKHOPP = 2,
    FLAKBREDT = 1.75;

export class Formler {
    private s: Spill;
    private klar: Partial<Record<Formel, number>> = {};
    private kuler: Kule[] = [];
    private flak: Flak[] = [];
    private flaknr = 0;
    private is: Isdeler | null = null;
    private lyn: Lynstreker | null = null;
    private steinTil = 0;
    private neste = 0;
    constructor(s: Spill) {
        this.s = s;
    }
    /** Er huden din stein akkurat nå? */
    get stein() {
        return this.s.naa < this.steinTil;
    }
    /** Formelen oppdraget vil at du skal bruke nå. Ruta dens banker. */
    puls: Formel | null = null;
    /** Oppdraget kan gi deg en reise uten rune, så ingen blir stående fast. */
    gratis: Formel | null = null;
    /** Der Hjemgang tar deg, når et oppdrag bestemmer det. Svarer den sant, er reisen tatt hånd om. */
    egenHjem: (() => boolean) | null = null;

    bruk(f: Formel) {
        const { s } = this,
            j = s.jeg,
            q = FORMLER[f],
            { modus } = s.kropp;
        if (!kanFormel(s.sp, f) || s.naa < (this.klar[f] ?? 0) || s.bygging.valgt) return;
        if (j.rull > 0 || s.fiske.fase || s.aktive.stormer || s.nede > 0) return;
        if (!harRuna(s.sp, f) && this.gratis !== f)
            return this.nei(`Du trenger en ${RUNENAVN(f)}. Riss den ved en runestein.`);
        if (modus === 'klatre' || modus === 'sveve') return;
        if (q.lese && modus !== 'gaa') return;
        s.motvern.senk();
        // Gnist og Frostpust kan du bruke fra dyreryggen, men ikke reisene.
        if (q.lese) return this.reise(f);
        const virker = {
            gnist: () => this.gnist(),
            trollvind: () => this.trollvind(),
            frostpust: () => this.frostpust(),
            lynslag: () => this.lynslag(),
            steinham: () => this.steinham(),
            berggrep: () => this.berggrep(),
        }[f as 'gnist'];
        if (!virker()) return;
        this.ferdig(f);
    }
    private nei(t: string) {
        lyd('nei', 0.5);
        this.s.tavle.si(t, 'vanlig');
    }
    /** Formelen virket. Runa er brukt opp, og ventetida begynner. */
    private ferdig(f: Formel) {
        const { s } = this,
            q = FORMLER[f];
        if (q.rune && this.gratis !== f) ta(s.sp.sekk, q.rune);
        this.klar[f] = s.naa + q.vent;
        s.tavle.vent(f, q.vent);
        gjor(s.sp, `formel:${f}`);
        // Alene på en eng lærer du ikke noe av å kaste gnister.
        if (q.rune || s.fiender.jaget(18)) s.gaXpStille('trolldom', q.xp);
        s.tavle.endret();
    }
    private send(slag: Tryllet, x: number, z: number, y?: number) {
        const j = this.s.jeg,
            n = (v: number) => +v.toFixed(1);
        this.s.nett?.si(
            y === undefined
                ? ['f', slag, n(x), n(z), n(j.x), n(j.z)]
                : ['f', slag, n(x), n(z), n(j.x), n(j.z), n(y)],
            true
        );
    }
    private gest(x: number, z: number) {
        const j = this.s.jeg;
        j.r = j.vilR = Math.atan2(x - j.x, z - j.z);
        j.kast = 0.34;
        j.slag = -1;
        const hx = j.x + Math.sin(j.r) * 0.6,
            hz = j.z + Math.cos(j.r) * 0.6;
        return { x: hx, y: j.y + 1.5, z: hz };
    }
    /** Det formelen gjør med én fiende. Skaden følger våpenet og nivået ditt i Trolldom. */
    private treff(k: Kryp, e: Evneslag, hendt: Treff[], kraft = 1) {
        const { s } = this,
            j = s.jeg,
            y = s.gulv(k.x, k.z) + breddeAv(k) + 0.5,
            q = EVNESLAG[e];
        s.merk(k, 'trolldom');
        const gitt = s.fiender.slaa(
            k,
            trollkraft(s.sp) * q.skade * kraft,
            j.x,
            j.z,
            q.dytt,
            hendt,
            e
        );
        s.tall.vis(String(gitt), k.x, y + breddeAv(k), k.z, 'stort', 1.25);
        const farge = FORMLER[e as Formel]?.farge ?? '#ffffff';
        s.effekter.sprut(k.x, y, k.z, 12, ['#ffffff', farge], {
            fart: 4,
            opp: 4,
            s: 0.16,
            liv: 0.45,
            glo: true,
        });
    }
    private ser(k: Kryp) {
        const { s } = this,
            j = s.jeg;
        return !!s.hule || !sperretUte(j.x, j.z, k.x, k.z);
    }
    private foran(rekke: number, vidt: number) {
        const { s } = this,
            j = s.jeg;
        return s.fiender.liste.filter(
            (k) =>
                k.t !== 'dod' &&
                Math.hypot(k.x - j.x, k.z - j.z) - breddeAv(k) < rekke &&
                Math.abs(vinkel(j.r, Math.atan2(k.x - j.x, k.z - j.z))) < vidt &&
                this.ser(k)
        );
    }
    /** Snur deg mot den nærmeste foran deg, ellers dit du ser. */
    private sikt(rekke: number): Sted & { k: Kryp | null } {
        const { s } = this,
            j = s.jeg,
            k = s.aktive.maal(rekke);
        if (k) return { x: k.x, y: s.gulv(k.x, k.z) + 1, z: k.z, k };
        s.finnSikte();
        const { x, z } = s.siktpunkt,
            d = Math.hypot(x - j.x, z - j.z) || 1,
            m = Math.min(1, rekke / d),
            px = j.x + (x - j.x) * m,
            pz = j.z + (z - j.z) * m;
        return { x: px, y: s.gulv(px, pz) + 0.4, z: pz, k: null };
    }

    /* ---------- kampen ---------- */
    private gnist() {
        const { s } = this,
            m = this.sikt(FORMLER.gnist.rekke!),
            fra = this.gest(m.x, m.z),
            st = s.stoffer,
            { k } = m;
        this.send('gnist', m.x, m.z);
        lyd('sving', 0.8);
        this.skyt(
            fra,
            () =>
                k && k.t !== 'dod'
                    ? { x: k.x, y: s.gulv(k.x, k.z) + breddeAv(k) + 0.3, z: k.z }
                    : m,
            ['#fff2a8', '#ff9a3c', '#ff5a2a'],
            () => {
                const x = k && k.t !== 'dod' ? k.x : m.x,
                    z = k && k.t !== 'dod' ? k.z : m.z;
                st.ild(x, z, 0.75);
                lyd('brann', 0.5);
                if (!k || k.t === 'dod') return;
                const hendt: Treff[] = [];
                this.treff(k, 'gnist', hendt);
                s.fiender.hendt(hendt);
            }
        );
        return true;
    }
    private trollvind() {
        const { s } = this,
            j = s.jeg,
            m = this.sikt(FORMLER.trollvind.rekke!),
            hendt: Treff[] = [];
        this.gest(m.x, m.z);
        for (const k of this.foran(FORMLER.trollvind.rekke!, 0.85))
            this.treff(k, 'trollvind', hendt);
        s.fiender.hendt(hendt);
        this.send('trollvind', m.x, m.z);
        this.vind(j, j.r);
        s.kamera.stot(0.1);
        return true;
    }
    private vind(j: Sted, r: number) {
        const { s } = this;
        for (let i = 0; i < 46; i++) {
            const a = r + (Math.random() - 0.5) * 1.5,
                d = 1 + Math.random() * 3,
                x = j.x + Math.sin(a) * d,
                z = j.z + Math.cos(a) * d;
            s.effekter.sprut(x, j.y + 0.3 + Math.random() * 1.6, z, 1, ['#ffffff', '#cfe8d8'], {
                fart: 0.6,
                opp: 0.6,
                s: 0.2,
                liv: 0.7,
                g: 0,
                mot: { x: Math.sin(a) * 13, z: Math.cos(a) * 13 },
            });
        }
        for (let d = 2; d < 9; d += 1.6)
            s.stov(j.x + Math.sin(r) * d, j.y, j.z + Math.cos(r) * d, 6);
        lyd('puff', 1);
    }
    private frostpust() {
        const { s } = this,
            j = s.jeg,
            m = this.sikt(8),
            hendt: Treff[] = [];
        this.gest(m.x, m.z);
        for (const k of this.foran(8, 0.7)) this.treff(k, 'frostpust', hendt);
        s.fiender.hendt(hendt);
        this.send('frostpust', j.x + Math.sin(j.r) * 4, j.z + Math.cos(j.r) * 4);
        this.frost(j, j.r);
        s.stoffer.is(j.x + Math.sin(j.r) * 4, j.z + Math.cos(j.r) * 4, 2);
        return true;
    }
    private frost(j: Sted, r: number) {
        const { s } = this;
        for (let i = 0; i < 40; i++) {
            const a = r + (Math.random() - 0.5) * 1.1;
            s.effekter.sprut(
                j.x + Math.sin(a) * 1.2,
                j.y + 1.1,
                j.z + Math.cos(a) * 1.2,
                1,
                ['#ffffff', '#a8ecff', '#dff6ff'],
                {
                    fart: 0.8,
                    opp: 0.4,
                    s: 0.2,
                    liv: 0.8,
                    g: 0,
                    mot: { x: Math.sin(a) * 9, z: Math.cos(a) * 9 },
                    glo: true,
                }
            );
        }
        lyd('frys', 1);
        if (!s.hule) this.frysVann(j, r);
    }
    /** Isen legger seg som ei bru framover, der det er dypt nok til at du ellers måtte svømt. */
    private frysVann(j: Sted, r: number) {
        const { s } = this;
        for (let d = 0; d <= FORMLER.frostpust.rekke!; d += FLAKHOPP) {
            const x = j.x + Math.sin(r) * d,
                z = j.z + Math.cos(r) * d,
                y = vannflate(x, z);
            if (y - bakke(x, z) < 0.25 || Math.abs(y - j.y) > 2.5) continue;
            const for_ = this.flak.find((f) => Math.hypot(f.x - x, f.z - z) < 0.9);
            if (for_) {
                for_.til = s.naa + ISTID;
                continue;
            }
            const id = `is:${this.flaknr++}`;
            this.flak.push({
                id,
                x,
                y: y + 0.06,
                z,
                r: FLAKBREDT,
                fra: s.naa + d * 0.03,
                til: s.naa + ISTID,
            });
            s.hoyder.sett(id, {
                flater: [{ x, z, r: 0, hl: FLAKBREDT, hb: FLAKBREDT, y: y + 0.06, rund: true }],
            });
            // Ligger du i vannet, løfter isen deg opp.
            const e = s.jeg;
            if (Math.hypot(e.x - x, e.z - z) < FLAKBREDT && e.y < y && e.y > y - 2.2) {
                e.y = y + 0.1;
                s.kropp.landet();
            }
        }
        if (this.flak.length) this.is ??= new Isdeler(s.scene);
    }
    private lynslag() {
        const { s } = this,
            k0 = s.aktive.maal(FORMLER.lynslag.rekke!);
        if (!k0) {
            this.nei('Ingen fiender foran deg.');
            return false;
        }
        const fra = this.gest(k0.x, k0.z),
            tatt = new Set<Kryp>(),
            hendt: Treff[] = [];
        this.lyn ??= new Lynstreker(s.scene);
        let her = new T.Vector3(fra.x, fra.y, fra.z),
            k: Kryp | null = k0;
        for (let i = 0; k && i < LYNHOPP; i++) {
            tatt.add(k);
            const der = new T.Vector3(k.x, s.gulv(k.x, k.z) + breddeAv(k) + 0.5, k.z);
            this.lyn.slaa(her, der, s.naa);
            this.treff(k, 'lynslag', hendt, 0.86 ** i);
            her = der;
            let best = LYNLANGT;
            k = null;
            for (const q of s.fiender.liste) {
                const d = Math.hypot(q.x - der.x, q.z - der.z);
                if (q.t !== 'dod' && !tatt.has(q) && d < best) {
                    best = d;
                    k = q;
                }
            }
        }
        s.fiender.hendt(hendt);
        // Det første lynet kommer ned fra himmelen også.
        if (!s.hule)
            this.lyn.slaa(new T.Vector3(k0.x + 3, s.gulv(k0.x, k0.z) + 22, k0.z - 2), her, s.naa);
        this.send('lynslag', k0.x, k0.z);
        s.kamera.stot(0.24);
        s.frys = 0.06;
        lyd('hardt', 1);
        lyd('dunk', 0.9);
        return true;
    }
    private steinham() {
        const { s } = this,
            j = s.jeg;
        this.steinTil = s.naa + STEINTID;
        this.send('steinham', j.x, j.z);
        this.steinet(j);
        return true;
    }
    private steinet(j: Sted) {
        const { s } = this;
        s.effekter.sprut(j.x, j.y + 1, j.z, 34, ['#8a837a', '#b8b0a8', '#6a645c'], {
            fart: 3,
            opp: 3,
            s: 0.26,
            liv: 0.8,
        });
        s.smellring.vis(j.x, j.y + 0.1, j.z, 2.2);
        lyd('stein', 1);
        lyd('dunk', 0.5);
    }
    private berggrep() {
        const { s } = this,
            p = s.takene.finn(FORMLER.berggrep.rekke!);
        if (!p) {
            this.nei('Stå foran et fjell eller en klippe.');
            return false;
        }
        const topp = p[p.length - 1];
        this.gest(topp.x, topp.z);
        s.takene.heng('grep', p);
        this.send('berggrep', topp.x, topp.z);
        return true;
    }

    /* ---------- reisene ---------- */
    /** Et sted å reise til med Veihopp. Valget gjøres i et vindu. */
    private maal: number | null = null;
    private reise(f: Formel) {
        const { s } = this;
        if (this.sperretHer() && this.gratis !== f)
            return this.nei(
                s.sp.gjort.iland ? 'Herfra kan du ikke reise.' : 'Ikke før du er på fastlandet.'
            );
        if (f === 'veihopp' && this.maal === null) return s.vindu('veihopp');
        if (f === 'vennekall' && !this.venn())
            return this.nei(
                s.nett?.folge.length
                    ? 'Vennen din er nede i en hule.'
                    : 'Slå følge med en venn først.'
            );
        const til = this.maal;
        this.maal = null;
        lyd('fro', 0.5);
        s.lager.jobb({
            navn: FORMLER[f].navn,
            ikon: `formel:${f}`,
            tid: FORMLER[f].lese!,
            figur: 'trylle',
            ferdig: () => {
                this.glitter(s.jeg, FORMLER[f].farge);
                this.send(f, s.jeg.x, s.jeg.z);
                if (
                    f === 'hjemgang'
                        ? this.hjem()
                        : f === 'veihopp'
                          ? this.tilBase(til!)
                          : this.tilVenn()
                ) {
                    this.ferdig(f);
                    this.glitter(s.jeg, FORMLER[f].farge);
                    lyd('lande');
                }
            },
        });
        this.leser = f;
    }
    private leser: Formel | null = null;
    /** Rommene som er midt i en historie, kommer du ikke ut av med en formel. */
    private sperretHer() {
        const { s } = this;
        return (
            !s.sp.gjort.iland ||
            s.haug.her ||
            s.bryllup.her ||
            s.brutroll.her ||
            s.krims.her ||
            !!s.nett?.iTaaka()
        );
    }
    velgBase(i: number) {
        this.maal = i;
        this.s.vindu(null);
        this.bruk('veihopp');
    }
    /** Basene du har gått til selv. Torget i Klokkeheim er alltid med. */
    baser() {
        const { s } = this;
        return STED.filter(
            (q) =>
                (!q.i || s.sp.steder.includes(q.i)) && Math.hypot(q.x - s.jeg.x, q.z - s.jeg.z) > 60
        );
    }
    private flytt(x: number, z: number, r: number) {
        const { s } = this;
        if (s.hule) s.gaaUt(false);
        s.fiender.tom();
        s.flyttTil(x, z, r);
        s.varm();
        return true;
    }
    private hjem() {
        const { s } = this;
        if (this.egenHjem?.()) return true;
        const inn = s.hule ? s.inngang : null,
            h = s.samfunn.vaknested(inn?.x ?? s.jeg.x, inn?.z ?? s.jeg.z);
        return h ? this.flytt(h.x, h.z, h.r) : this.tilBase(0);
    }
    private tilBase(i: number) {
        const q = STED[i],
            a = i ? ankomst(i) : { x: q.x, z: q.z + 15, r: Math.PI };
        this.flytt(a.x, a.z, a.r);
        this.s.tavle.nyttSted(q.navn, '');
        return true;
    }
    private venn() {
        const { nett } = this.s;
        for (const [id] of nett?.folge ?? []) {
            const a = nett!.andre.liste.get(id);
            if (a) return a;
        }
        return null;
    }
    private tilVenn() {
        const a = this.venn();
        if (!a) {
            this.nei('Vennen din er nede i en hule.');
            return false;
        }
        this.flytt(a.x - Math.sin(a.r) * 2.2, a.z - Math.cos(a.r) * 2.2, a.r);
        this.s.tavle.si(`Du er hos ${a.navn}.`, 'god');
        return true;
    }
    private glitter(j: Sted, farge: string) {
        this.s.effekter.sprut(j.x, j.y + 1, j.z, 30, ['#ffffff', farge], {
            fart: 4,
            opp: 6,
            s: 0.2,
            liv: 1,
            glo: true,
        });
        this.s.smellring.vis(j.x, j.y + 0.1, j.z, 2.6);
    }

    /* ---------- de andre ---------- */
    /** En annen elev brukte en formel, og du ser den. */
    fraAndre(slag: Tryllet, x: number, z: number, fx: number, fz: number) {
        const { s } = this,
            fra = { x: fx, y: s.gulv(fx, fz), z: fz },
            r = Math.atan2(x - fx, z - fz);
        if (slag === 'taupil') s.takene.hengFra('tau', x, z, fx, fz);
        else if (slag === 'berggrep') s.takene.hengFra('grep', x, z, fx, fz);
        else if (slag === 'gnist')
            this.skyt(
                { ...fra, y: fra.y + 1.5 },
                () => ({ x, y: s.gulv(x, z) + 0.8, z }),
                ['#fff2a8', '#ff9a3c'],
                () => s.stoffer.ild(x, z, 0.75)
            );
        else if (slag === 'trollvind') this.vind(fra, r);
        else if (slag === 'frostpust') {
            this.frost(fra, r);
            s.stoffer.is(x, z, 2);
        } else if (slag === 'lynslag') {
            this.lyn ??= new Lynstreker(s.scene);
            const y = s.gulv(x, z) + 1;
            this.lyn.slaa(new T.Vector3(x + 3, y + 22, z - 2), new T.Vector3(x, y, z), s.naa);
            lyd('hardt', klem(1 - Math.hypot(x - s.jeg.x, z - s.jeg.z) / 50, 0.1, 0.8));
        } else if (slag === 'steinham') this.steinet(fra);
        else this.glitter(fra, FORMLER[slag].farge);
    }
    private skyt(fra: Sted, til: Kule['til'], farger: string[], framme: () => void) {
        const m = til();
        this.kuler.push({
            fra,
            til,
            t: 0,
            tid: Math.max(0.1, GNISTFART * Math.hypot(m.x - fra.x, m.z - fra.z)),
            farger,
            framme,
        });
    }
    steg(dt: number) {
        const { s } = this,
            j = s.jeg;
        this.kuler = this.kuler.filter((k) => {
            k.t += dt;
            const u = Math.min(1, k.t / k.tid),
                m = k.til(),
                x = k.fra.x + (m.x - k.fra.x) * u,
                y = k.fra.y + (m.y - k.fra.y) * u,
                z = k.fra.z + (m.z - k.fra.z) * u;
            s.effekter.sprut(x, y, z, 4, k.farger, {
                fart: 0.7,
                opp: 0.5,
                s: 0.3,
                liv: 0.3,
                g: 0,
                glo: true,
            });
            if (u < 1) return true;
            s.effekter.sprut(x, y, z, 16, k.farger, {
                fart: 5,
                opp: 3,
                s: 0.2,
                liv: 0.4,
                glo: true,
            });
            k.framme();
            return false;
        });
        if (this.flak.length)
            this.flak = this.flak.filter((f) => {
                if (f.til > s.naa) return true;
                s.hoyder.sett(f.id, null);
                return false;
            });
        // Mens du leser en formel, stiger lyset opp rundt deg.
        if (this.leser && !s.tavle.s.lager) this.leser = null;
        if (s.naa < this.neste || !(this.leser || this.stein)) return;
        this.neste = s.naa + 0.07;
        const a = Math.random() * 6.283,
            r = this.leser ? 1.1 : 0.5;
        s.effekter.sprut(
            j.x + Math.sin(a) * r,
            j.y + (this.leser ? 0.1 : 0.4 + Math.random() * 1.2),
            j.z + Math.cos(a) * r,
            this.leser ? 3 : 1,
            this.leser ? ['#ffffff', FORMLER[this.leser].farge] : ['#8a837a', '#b8b0a8'],
            this.leser
                ? { fart: 0.3, opp: 3.4, s: 0.16, liv: 0.9, g: 0, glo: true }
                : { fart: 0.3, opp: 0.2, s: 0.14, liv: 0.6, g: 3 }
        );
    }
    tegn() {
        const { s } = this;
        this.is?.tegn(s.hule ? [] : this.flak, s.naa);
        this.lyn?.tegn(s.naa);
    }
    /** Hvor mange runer du har til en formel. Uten rune er det ingen tall. */
    runer(f: Formel) {
        const r = FORMLER[f].rune;
        return r ? antall(this.s.sp.sekk, r) : null;
    }
}
const RUNENAVN = (f: Formel) => TING[FORMLER[f].rune!].navn.toLowerCase();
