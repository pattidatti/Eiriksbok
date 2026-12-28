// Verden rundt eleven: stedene som blir tatt og åpnet, folk på veiene, teigen, oppdragene og kartet.

import { TONE } from './fiender';
import { Kartet } from './kartet';
import { lyd } from './lyd';
import { BYRADIUS, LAND, STED, gulv, type Land } from './regler/kart';
import { nyttKryp, type Dyr, type Kryp } from './regler/kryp';
import { gjor, niva } from './regler/spiller';
import {
    BYGG,
    SKJOTEPRIS,
    besokTeig,
    harHjem,
    hvorforIkke,
    hvorforIkkeBygge,
    nyTeig,
    type Bygd,
    type Byggting,
    type Hvem,
    type Teig,
} from './regler/teig';
import { klem } from './regler/tall';
import { antall, legg, ta, type Tingen } from './regler/ting';
import {
    jaktVed,
    naermesteSted,
    nyVerden,
    oppdragene,
    prisPaa,
    solgtTil,
    stegVerden,
    taTilbake,
    veiene,
    DRIVER,
    type Nyhet,
    type Oppdrag,
    type Verden,
} from './regler/verden';
import type { Sone, Vegg } from './scene/by';
import { DOGN } from './scene/himmel';
import { Reisende } from './scene/reisende';
import { Steder } from './scene/steder';
import { MODEN, Teiger, skiltet } from './scene/teiger';
import type { Bruk, Spill } from './spill';

/** Så mange dager går det i verden på ett døgn på himmelen, når du spiller alene. */
const TEMPO = 2,
    FOLK = 34;
// prettier-ignore
const LEIR: Record<Land, { hvem: Dyr[]; hovding: Dyr; styrke: number; antall: number }> = {
    dal:   { hvem: ['ulv', 'ulv', 'tusse'], hovding: 'ulv', styrke: 1.1, antall: 7 },
    skog:  { hvem: ['edderkopp'], hovding: 'edderkopp', styrke: 1.5, antall: 7 },
    kyst:  { hvem: ['tusse', 'tusse', 'troll'], hovding: 'troll', styrke: 1.7, antall: 8 },
    fjell: { hvem: ['troll', 'ulv', 'ulv'], hovding: 'troll', styrke: 2, antall: 7 },
    ild:   { hvem: ['tusse', 'troll'], hovding: 'troll', styrke: 2.7, antall: 8 },
    taake: { hvem: ['edderkopp', 'troll'], hovding: 'troll', styrke: 2.2, antall: 8 },
};
type Leir = { i: number; kryp: Kryp[]; av: number };
export type Bygger = { t: Byggting | 'riv'; r: number };

export class Samfunn {
    readonly w: Verden;
    readonly steder: Steder;
    readonly teiger: Teiger;
    readonly reisende: Reisende;
    readonly kart: Kartet;
    leir: Leir | null = null;
    /** Et punkt eleven har satt på kartet, som kompasset peker på. */
    merke: { x: number; z: number } | null = null;
    bygger: Bygger | null = null;
    private sted: Bygd | null = null;
    private grunn = '';
    private s: Spill;
    private vent = 0;
    private samlet = 0;
    private tips = '';
    private kanSettes = false;

    constructor(s: Spill, w: Verden) {
        this.s = s;
        this.w = w;
        this.steder = new Steder(s.ute);
        this.teiger = new Teiger(s.ute);
        this.reisende = new Reisende(s.ute);
        this.kart = new Kartet(s.sp.kart);
    }
    get alleTeiger(): Teig[] {
        return this.s.sp.teig ? [this.s.sp.teig] : [];
    }
    get soner(): Sone[] {
        return [...this.steder.plan.soner, ...this.teiger.soner];
    }
    get vegger(): Vegg[] {
        return [...this.steder.plan.vegger, ...this.teiger.vegger];
    }
    get lykter() {
        return [...this.steder.plan.lykter, ...this.teiger.lykter];
    }
    get baal() {
        return [...this.steder.plan.baal, ...this.teiger.baal];
    }
    /** Hvor mange reir det er her. Følger hvor mange monstre stedet har. */
    trykkVed = (x: number, z: number) => {
        const i = naermesteSted(x, z);
        return i ? klem(0.25 + this.w.m[i] / 4.6, 0.35, 2.4) : 0.7;
    };
    /* ---------- tida ---------- */
    steg(dt: number) {
        const s = this.s;
        this.samlet += (dt / DOGN) * TEMPO;
        if (s.hule) return this.gaaFram();
        const j = s.jeg;
        this.reisende.steg(dt, this.w, j, s.himmel.klokke > 21 || s.himmel.klokke < 5);
        this.leirvakt();
        if (this.bygger) this.visBygging();
        if ((this.vent -= dt) > 0) return;
        this.vent = 0.5;
        this.gaaFram();
        const nytt = this.kart.avslor(j.x, j.z, j.y);
        if (nytt) {
            gjor(s.sp, 'ruter', nytt);
            s.sp.kart = this.kart.tekst();
        }
        let endret = this.steder.oppdater(j.x, j.z, this.w);
        if (this.teiger.vis(this.alleTeiger, j.x, j.z)) endret = true;
        if (endret) s.nyeVegger();
        this.sjekkSkjote();
    }
    /** Lar verden gå videre, og forteller det som skjedde. */
    gaaFram(minst = 0.004) {
        if (this.samlet < minst) return;
        const w = this.w,
            siste = w.nyheter.at(-1),
            dt = this.samlet;
        this.samlet = 0;
        stegVerden(w, dt, FOLK);
        for (const t of this.alleTeiger) besokTeig(t, w, dt);
        const k = siste ? w.nyheter.indexOf(siste) + 1 : 0;
        for (const n of w.nyheter.slice(k)) this.fortell(n);
    }
    /** Eleven har vært borte. Verden har gått videre, men ikke lenger enn tre dager. */
    varBorte(dager: number) {
        for (let d = Math.min(3, dager); d > 0; d -= 1 / 12)
            (stegVerden(this.w, Math.min(d, 1 / 12), FOLK),
                this.alleTeiger.forEach((t) => besokTeig(t, this.w, Math.min(d, 1 / 12))));
    }
    private fortell(n: Nyhet) {
        this.s.tavle.si(n.tekst, 'nyhet');
        if (n.slag === 'stengt') lyd('lur', 0.35);
    }
    /* ---------- leirene ---------- */
    private leirvakt() {
        const s = this.s,
            w = this.w,
            j = s.jeg;
        if (this.leir) {
            const L = this.leir,
                p = STED[L.i],
                igjen = L.kryp.filter((k) => k.t !== 'dod' && k.liv > 0).length,
                d = Math.hypot(p.x - j.x, p.z - j.z);
            if (!w.stengt[L.i]) {
                this.leir = null;
                s.tavle.sett({ sjef: null });
                return;
            }
            w.leir[L.i] = igjen / L.av;
            if (!igjen) return this.vant(L.i);
            if (d > 150 || !s.fiender.liste.some((k) => L.kryp.includes(k))) {
                s.fiender.fjern(L.kryp);
                this.leir = null;
                s.tavle.sett({ sjef: null });
                return;
            }
            s.tavle.sett({
                sjef: d < 62 ? { navn: `Leiren ved ${p.navn}`, liv: igjen, maks: L.av } : null,
            });
        } else {
            const i = this.steder.i;
            if (
                i > 0 &&
                w.stengt[i] &&
                s.nede <= 0 &&
                Math.hypot(STED[i].x - j.x, STED[i].z - j.z) < 95
            )
                this.fyllLeir(i);
        }
    }
    private fyllLeir(i: number) {
        const s = this.s,
            p = STED[i],
            land = p.land as Land,
            L = LEIR[land],
            av = L.antall + 1,
            n = Math.max(1, Math.round(av * this.w.leir[i])),
            kryp: Kryp[] = [];
        for (let k = 0; k < n; k++) {
            const a = (k / n) * 6.283 + 0.7,
                d = k ? 9 + (k % 3) * 4 : 3.4,
                hov = k === 0,
                q = nyttKryp(
                    hov ? L.hovding : L.hvem[k % L.hvem.length],
                    p.x + Math.sin(a) * d,
                    p.z + Math.cos(a) * d,
                    L.styrke * (hov ? (L.hovding === 'troll' ? 1.7 : 3.4) : 1)
                );
            if (hov) q.stor = L.hovding === 'troll' ? 1.35 : 1.75;
            q.tone = TONE[land];
            kryp.push(s.fiender.legg(q));
        }
        this.leir = { i, kryp, av };
    }
    private vant(i: number) {
        const s = this.s,
            p = STED[i],
            lonn = 40 + LAND[p.land as Land].niva * 3;
        this.leir = null;
        taTilbake(this.w, i, 'Du');
        gjor(s.sp, 'tattsted');
        s.tavle.sett({ sjef: null });
        s.tavle.nyttSted(`${p.navn} er fri`, 'Veien er åpen igjen, takket være deg');
        lyd('seier');
        s.kamera.stot(0.3);
        const y = gulv(p.x, p.z);
        for (let k = 0; k < 6; k++)
            s.effekter.sprut(
                p.x + Math.sin(k) * 6,
                y + 1 + k * 0.6,
                p.z + Math.cos(k) * 6,
                22,
                ['#ffcf4a', '#8fe0ff', '#ff8a3c', '#ffffff', '#9fdc7a'],
                { fart: 7, opp: 10, s: 0.24, liv: 1.9, glo: true }
            );
        s.faPenger(lonn, p.x, y + 2, p.z);
        s.slippTing('gullskaal', 1, p.x, y + 1.5, p.z);
        s.gaXp('slaas', 60 + LAND[p.land as Land].niva * 8);
        this.vent = 0;
        this.sjekkOppdrag();
        s.lagre?.();
    }
    drepte(k: Kryp) {
        if (!this.s.hule)
            jaktVed(this.w, naermesteSted(k.x, k.z), k.styrke * (k.dyr === 'troll' ? 2.5 : 1));
        this.sjekkOppdrag();
    }
    /* ---------- prisene ---------- */
    pris(t: Tingen) {
        return prisPaa(this.w, t);
    }
    solgte(t: Tingen, n: number) {
        const g = DRIVER[t];
        if (g) solgtTil(this.w, g, n);
    }
    /* ---------- oppdragene ---------- */
    oppdrag() {
        const sp = this.s.sp;
        return oppdragene(this.w, niva(sp, 'slaas')).filter((o) => !sp.gjort[`opp:${o.id}`]);
    }
    taOppdrag(o: Oppdrag | null) {
        const sp = this.s.sp;
        sp.oppdrag = o && { o, fra: o.slag === 'jakt' ? (sp.gjort.drept ?? 0) : 0 };
        lyd(o ? 'mynt' : 'klikk');
        this.s.tavle.endret();
    }
    /** Hvor langt du er kommet i oppdraget. */
    framdrift() {
        const sp = this.s.sp,
            a = sp.oppdrag;
        if (!a) return 0;
        if (a.o.slag === 'lever') return Math.min(a.o.n, antall(sp.sekk, a.o.ting!));
        if (a.o.slag === 'jakt') return Math.min(a.o.n, (sp.gjort.drept ?? 0) - a.fra);
        return this.w.stengt[a.o.sted!] ? 0 : 1;
    }
    sjekkOppdrag() {
        const a = this.s.sp.oppdrag;
        if (a && a.o.slag !== 'lever' && this.framdrift() >= a.o.n) this.ferdigOppdrag(a.o);
    }
    lever(o: Oppdrag) {
        if (!ta(this.s.sp.sekk, o.ting!, o.n)) return lyd('nei');
        this.solgte(o.ting!, o.n);
        this.ferdigOppdrag(o);
    }
    private ferdigOppdrag(o: Oppdrag) {
        const s = this.s,
            j = s.jeg;
        s.sp.gjort[`opp:${o.id}`] = 1;
        gjor(s.sp, 'oppdrag');
        if (s.sp.oppdrag?.o.id === o.id) s.sp.oppdrag = null;
        s.faPenger(o.lonn, j.x, j.y + 1.5, j.z);
        s.tavle.si(`Oppdraget er ferdig. Du fikk ${o.lonn} kobber.`, 'god');
        lyd('niva', 0.6);
    }
    /** Punktet kompasset peker på når de første målene er gjort. */
    peiling() {
        if (this.merke) return this.merke;
        const o = this.s.sp.oppdrag?.o;
        return o?.sted ? STED[o.sted] : null;
    }
    /* ---------- kartet ---------- */
    get usolgt() {
        return (this.s.sp.gjort.ruter ?? 0) - (this.s.sp.gjort.rutersolgt ?? 0);
    }
    get kartlonn() {
        return Math.floor(this.usolgt / 10);
    }
    selgKart() {
        const sp = this.s.sp,
            n = this.kartlonn;
        if (!n) return lyd('nei');
        sp.gjort.rutersolgt = (sp.gjort.rutersolgt ?? 0) + n * 10;
        sp.penger += n;
        this.s.gaXp('klatre', n * 2);
        lyd('mynt');
        this.s.tavle.endret();
    }
    /* ---------- skyss ---------- */
    skyss() {
        const j = this.s.jeg,
            v = veiene(this.w),
            byen = Math.hypot(j.x, j.z) < BYRADIUS + 10,
            fylt = this.s.sp.sekk.filter((p) => p).length;
        return STED.filter(
            (q) =>
                (q.i
                    ? this.w.hus[q.i] >= 2 &&
                      !this.w.stengt[q.i] &&
                      this.s.sp.steder.includes(q.i) &&
                      !!v[q.i]
                    : !byen) && Math.hypot(q.x - j.x, q.z - j.z) > 120
        ).map((q) => ({
            i: q.i,
            navn: q.navn,
            pris:
                Math.max(2, Math.round(Math.hypot(q.x - j.x, q.z - j.z) / 450)) +
                Math.ceil(fylt / 2),
        }));
    }
    reis(i: number, pris: number) {
        const s = this.s,
            q = STED[i];
        if (s.sp.penger < pris) return lyd('nei');
        s.sp.penger -= pris;
        s.vindu(null);
        s.fiender.tom();
        const a = i ? 0.9 : Math.PI;
        s.flyttTil(q.x + Math.sin(a) * (i ? 13 : 0), q.z + (i ? Math.cos(a) * 13 : 15), Math.PI);
        s.varm();
        this.vent = 0;
        lyd('rull');
        s.tavle.nyttSted(q.navn, 'Skyssen er framme');
    }
    /* ---------- teigen ---------- */
    kjopSkjote() {
        const sp = this.s.sp;
        if (sp.penger < SKJOTEPRIS || sp.skjote || sp.teig) return lyd('nei');
        sp.penger -= SKJOTEPRIS;
        sp.skjote = true;
        gjor(sp, 'skjote');
        lyd('niva');
        this.s.vindu(null);
        this.s.tavle.nyttSted('Skjøtet er ditt', 'Finn et sted du liker, og sett ned teigen');
    }
    /** Mens du har et skjøte i lomma, viser bakken om teigen kan ligge der du står. */
    private sjekkSkjote() {
        const s = this.s,
            j = s.jeg;
        if (!s.sp.skjote || Math.hypot(j.x, j.z) < BYRADIUS + 12) {
            if (this.tips || this.kanSettes) this.teiger.kant(null);
            this.tips = '';
            this.kanSettes = false;
        } else {
            const p = { x: Math.round(j.x), z: Math.round(j.z) };
            this.tips = hvorforIkke(p.x, p.z);
            this.kanSettes = !this.tips;
            this.teiger.kant(p, this.kanSettes);
        }
        s.tavle.sett({ tips: this.tips && `Teigen: ${this.tips}` });
    }
    settTeig(navn: string) {
        const s = this.s,
            x = Math.round(s.jeg.x),
            z = Math.round(s.jeg.z);
        if (!s.sp.skjote || hvorforIkke(x, z)) return lyd('nei');
        s.sp.skjote = false;
        s.sp.teig = nyTeig(x, z, navn.trim().slice(0, 24) || 'Teigen min');
        gjor(s.sp, 'teig');
        this.teiger.kant(null);
        this.kanSettes = false;
        s.vindu(null);
        lyd('seier');
        s.kamera.stot(0.15);
        const q = skiltet(s.sp.teig);
        s.natur.rydd(q.x, q.z, 1.6);
        for (let k = 0; k < 4; k++)
            s.effekter.sprut(
                q.x,
                gulv(q.x, q.z) + 1 + k * 0.4,
                q.z,
                16,
                ['#ffcf4a', '#9fdc7a', '#ffffff'],
                { fart: 5, opp: 8, s: 0.18, liv: 1.4, glo: true }
            );
        s.tavle.nyttSted(s.sp.teig.navn, 'Her bor du nå');
        this.vent = 0;
        s.lagre?.();
    }
    paaTeigen() {
        const t = this.s.sp.teig,
            j = this.s.jeg;
        return !!t && Math.abs(t.x - j.x) < 24 && Math.abs(t.z - j.z) < 24;
    }
    /** Har du kiste hjemme, brukes det som ligger der også. */
    har(t: Tingen) {
        const sp = this.s.sp;
        return (
            antall(sp.sekk, t) +
            (sp.teig?.bygg.some((b) => b.t === 'kiste') ? antall(sp.bank, t) : 0)
        );
    }
    kanLage(t: Byggting) {
        const v = BYGG[t],
            sp = this.s.sp;
        return (
            niva(sp, 'snekre') >= v.niva &&
            (!v.krever || !!sp.gjort[v.krever]) &&
            v.koster.every(([q, n]) => this.har(q) >= n)
        );
    }
    begynnBygg(t: Bygger['t'] | null) {
        this.bygger = t && { t, r: this.bygger?.r ?? 0 };
        this.sted = null;
        if (!t) {
            this.teiger.skygge(null);
            this.teiger.kant(null);
        } else this.teiger.kant(this.s.sp.teig);
        this.s.tavle.sett({ bygger: t, vindu: null });
        this.s.styring.sperret = false;
        lyd('klikk');
    }
    vri() {
        if (!this.bygger) return;
        this.bygger.r = (this.bygger.r + Math.PI / 4) % (Math.PI * 2);
        lyd('klikk');
    }
    private visBygging() {
        const s = this.s,
            j = s.jeg,
            t = s.sp.teig,
            b = this.bygger!;
        if (!t || Math.max(Math.abs(t.x - j.x), Math.abs(t.z - j.z)) > 30)
            return this.begynnBygg(null);
        if (b.t === 'riv') {
            let d = 3.4;
            this.sted = null;
            for (const q of t.bygg) {
                const a =
                    Math.hypot(q.x - j.x - Math.sin(j.r) * 1.6, q.z - j.z - Math.cos(j.r) * 1.6) -
                    Math.max(BYGG[q.t].l, BYGG[q.t].b) / 2;
                if (a < d) {
                    d = a;
                    this.sted = q;
                }
            }
            this.teiger.skygge(this.sted, false);
            this.grunn = this.sted ? '' : 'Gå bort til det du vil rive.';
        } else {
            const v = BYGG[b.t],
                d = Math.max(v.l, v.b) / 2 + 1.6;
            // Rutenettet følger teigen, så murer og gjerder møtes.
            const r = (q: number, o: number) => Math.round((q - o) * 2) / 2 + o;
            this.sted = {
                t: b.t,
                x: r(j.x + Math.sin(j.r) * d, t.x),
                z: r(j.z + Math.cos(j.r) * d, t.z),
                r: b.r,
            };
            this.grunn = this.kanLage(b.t) ? hvorforIkkeBygge(t, this.sted) : 'Du mangler noe.';
            this.teiger.skygge(this.sted, !this.grunn);
        }
        s.tavle.sett({ tips: this.grunn });
    }
    settNed() {
        const s = this.s,
            t = s.sp.teig,
            q = this.sted,
            b = this.bygger;
        if (!b || !t || !q || this.grunn)
            return void (this.grunn && s.tavle.si(this.grunn, 'varsel'), lyd('nei'));
        const v = BYGG[q.t],
            y = gulv(q.x, q.z);
        if (b.t === 'riv') {
            t.bygg.splice(t.bygg.indexOf(q), 1);
            for (const [k, n] of v.koster)
                if (legg(s.sp.sekk, k, n))
                    s.tavle.si('Sekken er full, så noe gikk tapt.', 'varsel');
            this.sted = null;
            lyd('knak');
        } else {
            for (const [k, n] of v.koster) {
                const iSekk = Math.min(n, antall(s.sp.sekk, k));
                ta(s.sp.sekk, k, iSekk);
                if (n > iSekk) ta(s.sp.bank, k, n - iSekk);
            }
            t.bygg.push({ ...q, tid: this.w.dag });
            s.natur.rydd(q.x, q.z, Math.max(v.l, v.b) / 2);
            gjor(s.sp, `bygd:${q.t}`);
            if (v.benk) gjor(s.sp, 'benkbygd');
            s.gaXp('snekre', v.xp);
            lyd('fall');
            lyd('hugg');
            // Står det noe der eleven er, skyves eleven ut av seg selv.
            if (!this.kanLage(q.t)) this.begynnBygg(null);
        }
        s.kamera.stot(0.12);
        s.effekter.sprut(q.x, y + 0.4, q.z, 26, ['#d8c8a8', '#f0d2a0', '#ffffff'], {
            fart: 5,
            opp: 4,
            s: 0.26,
            spred: Math.max(v.l, v.b) / 2,
        });
        this.vent = 0;
        this.teiger.vis(this.alleTeiger, s.jeg.x, s.jeg.z);
        s.nyeVegger();
        s.tavle.endret();
        s.lagre?.();
    }
    settHvem(hvem: Hvem, pris?: number) {
        const t = this.s.sp.teig;
        if (!t) return;
        t.hvem = hvem;
        if (pris) t.pris = klem(pris, 1, 9);
        lyd('klikk');
        this.s.tavle.endret();
    }
    tomKassa() {
        const s = this.s,
            t = s.sp.teig,
            n = Math.floor(t?.kasse ?? 0);
        if (!t || !n) return lyd('nei');
        t.kasse -= n;
        s.faPenger(n, s.jeg.x, s.jeg.y + 1.4, s.jeg.z);
    }
    /** Hjemme, hvis du falt nærmere teigen enn byen. */
    vaknested(x: number, z: number) {
        const t = this.s.sp.teig;
        if (!t || !harHjem(t) || Math.hypot(t.x - x, t.z - z) > Math.hypot(x, z)) return null;
        const h = t.bygg.find((b) => b.t === 'telt' || b.t === 'hytte' || b.t === 'hus')!,
            d = BYGG[h.t].b / 2 + 1.4;
        return { x: h.x + Math.sin(h.r) * d, z: h.z + Math.cos(h.r) * d, r: h.r };
    }
    /* ---------- det du kan gjøre der du står ---------- */
    bruk(): Bruk {
        const s = this.s,
            j = s.jeg;
        if (this.bygger)
            return {
                tekst: this.bygger.t === 'riv' ? 'Riv' : 'Sett ned',
                gjor: () => this.settNed(),
            };
        for (const q of this.teiger.soner) {
            if (q.slag !== 'teig' || Math.hypot(q.x - j.x, q.z - j.z) > q.r) continue;
            if (q.nr === undefined)
                return { tekst: `Se på ${q.teig.navn}`, gjor: () => s.vindu('teig') };
            const b = q.teig.bygg[q.nr];
            if (this.w.dag - (b.tid ?? 0) < MODEN) continue;
            return {
                tekst: 'Høst urtene',
                gjor: () => {
                    b.tid = this.w.dag;
                    for (let k = 0; k < 6; k++)
                        s.slippTing('urt', 1, b.x, gulv(b.x, b.z) + 0.5, b.z);
                    s.gaXp('dyrke', 30);
                    lyd('plukk');
                },
            };
        }
        if (this.kanSettes) return { tekst: 'Sett teigen din her', gjor: () => s.vindu('sett') };
        return null;
    }
    tegn() {
        this.steder.tegnRoyk(this.w);
        this.teiger.tegn(this.w.dag);
        this.reisende.tegn(this.s.folk);
    }
    dispose() {
        this.steder.dispose();
        this.teiger.dispose();
        this.reisende.dispose();
    }
}
/** Verden har levd en stund før du kom, så det er noe å lese på tavla. */
export const startVerden = () => {
    const w = nyVerden(Math.floor(Math.random() * 1e6) + 1);
    for (let i = 0; i < 26 * 12; i++) stegVerden(w, 1 / 12, FOLK);
    return w;
};
