// Verden rundt eleven: stedene som blir tatt og åpnet, folk på veiene, teigen, oppdragene og kartet.

import { kan } from './regler/evner';
import { hviletid, kosen } from './regler/kos';
import { naboene } from './regler/naboer';
import { sjekkFramme, type Kartflagg } from './finnfram';
import { Kartet } from './kartet';
import { lyd } from './lyd';
import { UTEN_TAVLE, ankomst } from './regler/baseplan';
import { BASER, PLASSEN, baseVed, naermesteBase, tilBasen } from './regler/baser';
import { BYRADIUS, STED, bakke, gulv, landsdel, leirplass, vannflate } from './regler/kart';
import { TEIGNAVN_A, TEIGNAVN_B } from './regler/navn';
import { jaktverdi, type Kryp } from './regler/kryp';
import { REIR, lagLeir, leirlonn, leirstorrelse } from './regler/reir';
import { KLOSS, RUTE, formene, plass, x0, z0 } from './regler/klosser';
import { AAPNINGER } from './regler/huler';
import { nykommer } from './regler/rolig';
import { LYSENE, maksLiv, gjor, naaMaal, niva } from './regler/spiller';
import {
    BYGG,
    TEIGSIDE,
    besokTeig,
    harHjem,
    hvorforIkke,
    nyTeig,
    type Hvem,
    type Teig,
} from './regler/teig';
import { skjotepris } from './regler/prover';
import { nedtraakket } from './regler/skogfolk';
import { klem } from './regler/tall';
import { antall, raadTilSekk, ta, type Tingen } from './regler/ting';
import {
    jaktVed,
    naermesteSted,
    oppdragene,
    prisPaa,
    solgtTil,
    startVerden,
    stegVerden,
    taTilbake,
    DRIVER,
    MAKSOPPDRAG,
    type Nyhet,
    type Oppdrag,
    type Tatt,
    type Verden,
} from './regler/verden';
import { GARDER, erFri, gardI } from './regler/gardene';
import type { Sone, Vegg } from './scene/by';
import { DOGN } from './scene/himmel';
import { Klossbygg } from './scene/klosser';
import { Reisende } from './scene/reisende';
import { Steder } from './scene/steder';
import { MODEN, Teiger, skiltet } from './scene/teiger';
import type { AndresTeig } from './nett/nett';
import { gardoppdrag } from './gardene';
import type { Bruk, Spill } from './spill';

/** Så mange dager går det i verden på ett døgn på himmelen, når du spiller alene. */
const TEMPO = 2,
    FOLK = 34;
type Leir = { i: number; av: number };

/** Der vogna stopper: det første stedet foran målet der bakken er slak og du ser helt fram. */
const stoppested = (
    m: { x: number; z: number },
    r: number,
    langt = [34, 27, 21, 16, 12]
): [number, number, number] => {
    const h0 = bakke(m.x, m.z);
    for (const d of langt)
        for (const v of [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05]) {
            const x = m.x + Math.sin(r + v) * d,
                z = m.z + Math.cos(r + v) * d,
                h = bakke(x, z),
                slak = [0, 1.6, 3.1, 4.7].every(
                    (a) => Math.abs(bakke(x + Math.sin(a) * 2.5, z + Math.cos(a) * 2.5) - h) < 1.1
                ),
                ser = [0.2, 0.4, 0.6, 0.8].every(
                    (u) => bakke(x + (m.x - x) * u, z + (m.z - z) * u) < h + 1.6 + (h0 + 1 - h) * u
                );
            if (slak && ser && vannflate(x, z) < h) return [x, z, Math.atan2(m.x - x, m.z - z)];
        }
    const d = langt.at(-1)!;
    return [m.x + Math.sin(r) * d, m.z + Math.cos(r) * d, r + Math.PI];
};
export class Samfunn {
    readonly w: Verden;
    readonly steder: Steder;
    readonly teiger: Teiger;
    readonly klosser: Klossbygg;
    readonly reisende: Reisende;
    readonly kart: Kartet;
    leir: Leir | null = null;
    /** Et punkt eleven har satt på kartet, som kompasset peker på. */
    merke: Kartflagg | null = null;
    private s: Spill;
    private vent = 0;
    private samlet = 0;
    private tips = '';
    /** Teigen til en annen, som du står og ser på. */
    nabo: AndresTeig | null = null;
    private kanSettes = false;

    constructor(s: Spill, w: Verden) {
        this.s = s;
        this.w = w;
        this.steder = new Steder(s.ute);
        this.teiger = new Teiger(s.ute);
        this.klosser = new Klossbygg(s.ute);
        this.reisende = new Reisende(s.ute);
        s.natur.utenGress = (x, z) =>
            this.paaGulv(x, z) || tilBasen(x, z) < PLASSEN || nedtraakket(x, z);
        // Og ingen busker midt på teigen, der huset skal stå.
        s.natur.utenBusk = (x, z) => {
            for (const { t } of this.gulvene.values())
                if (Math.hypot(x - t.x, z - t.z) < 8.5) return true;
            return this.paaGulv(x, z) || nedtraakket(x, z);
        };
        s.natur.jordene.teiger = () => this.alleTeiger;
        this.kart = new Kartet(s.sp.kart);
    }
    get alleTeiger(): Teig[] {
        const andre: Teig[] = this.s.nett
            ? [...naboene(), ...this.s.nett.teiger.values()]
            : naboene();
        return this.s.sp.teig ? [this.s.sp.teig, ...andre] : andre;
    }
    get soner(): Sone[] {
        // Kista di er bare din.
        const mine = this.teiger.soner.filter(
            (q) => q.slag !== 'kiste' || q.teig === this.s.sp.teig
        );
        return [...this.steder.plan.soner, ...mine];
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
        // På en gård du har hjulpet, kommer de ikke tilbake.
        const g = gardI(Math.floor(x / REIR + 1e-6), Math.floor(z / REIR + 1e-6), REIR);
        if (g && erFri(this.s.sp.gjort, g)) return 0;
        const i = naermesteSted(x, z);
        return i ? klem(0.25 + this.w.m[i] / 4.6, 0.35, 2.4) : 0.7;
    };
    private utsikt = 0;
    /** Se etter med en gang om noe er nytt på stedet. */
    straks() {
        this.vent = 0;
        const j = this.s.jeg;
        if (this.steder.oppdater(j.x, j.z, this.w)) {
            this.s.hoyder.sett('sted', this.steder.former);
            this.s.nyeVegger();
        }
    }
    /* ---------- tida ---------- */
    steg(dt: number) {
        const s = this.s;
        // Sammen med andre er det tjeneren som lar dagene gå.
        if (!s.nett) this.samlet += (dt / DOGN) * TEMPO;
        if (s.hule) return this.gaaFram();
        const j = s.jeg;
        s.himmel.iHus =
            this.teiger.naere.some(
                (t) => Math.max(Math.abs(t.x - j.x), Math.abs(t.z - j.z)) < 18
            ) && (s.hoyder.stotte(j.x, j.z, j.y + 24) ?? -99) > j.y + 2.3;
        this.steder.liv.steg(dt, j, s.himmel.klokke);
        this.reisende.steg(dt, this.w, j, s.himmel.klokke > 21 || s.himmel.klokke < 5);
        this.leirvakt();
        this.klosser.steg(dt);
        s.bygging.steg(dt);
        if ((this.vent -= dt) > 0) return;
        this.vent = 0.5;
        sjekkFramme(s);
        this.les();
        this.sekkraad();
        this.gaaFram();
        const nytt = this.kart.avslor(j.x, j.z, j.y);
        if (nytt) {
            gjor(s.sp, 'ruter', nytt);
            s.sp.kart = this.kart.tekst();
            // Å klatre høyt lønner seg: herfra ser du nye deler av landet.
            this.utsikt += nytt;
            if (s.kropp.modus === 'gaa') {
                if (this.utsikt >= 60 && j.y > 45) {
                    lyd('fro');
                    s.tavle.si('For en utsikt! Kartet ditt ble større.', 'god');
                }
                this.utsikt = 0;
            }
        }
        let endret = this.steder.oppdater(j.x, j.z, this.w);
        if (endret) s.hoyder.sett('sted', this.steder.former);
        if (this.visTeiger()) endret = true;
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
        if (this.s.sp.teig) besokTeig(this.s.sp.teig, w, dt);
        const k = siste ? w.nyheter.indexOf(siste) + 1 : 0;
        for (const n of w.nyheter.slice(k)) this.fortell(n);
    }
    /** Eleven har vært borte. Verden har gått videre, men ikke lenger enn tre dager. */
    varBorte(dager: number) {
        for (let d = Math.min(3, dager); d > 0; d -= 1 / 12) {
            const n = Math.min(d, 1 / 12);
            stegVerden(this.w, n, FOLK);
            if (this.s.sp.teig) besokTeig(this.s.sp.teig, this.w, n);
        }
    }
    private uleste: Nyhet[] = [];
    private sistLest = -9;
    private fortell(n: Nyhet) {
        // Nyheter sier ingenting til den som ikke har handlet ennå.
        const g = this.s.sp.gjort;
        if (!g.hule && !Object.keys(g).some((k) => k.startsWith('solgt:'))) return;
        // Og de handler bare om steder du har vært. Et navn du aldri har hørt, er bare støy.
        if (n.sted && !this.s.sp.steder.includes(n.sted)) return;
        this.uleste = [...this.uleste, n].slice(-2);
    }
    /** Priser og sekker får vente mens det skjer noe stort. */
    private opptatt() {
        const { s } = this,
            g = s.sp.gjort;
        return (
            s.kamera.flyr ||
            nykommer(s.sp) ||
            // Haugkallen er slått, og de tre lysene er ikke vist ennå.
            (!!g['kjempe:dal'] && !g.lysvist) ||
            s.gardene.feirer ||
            !!s.dagen.storre ||
            s.fiender.truer(s.jeg.x, s.jeg.z)
        );
    }
    /** Nyheter venter til eleven har tid til å lese dem. */
    private les() {
        const { s } = this,
            n = this.uleste[0];
        if (!n || s.hule || s.bygging.valgt || s.tavle.s.vindu || s.naa - this.sistLest < 9) return;
        if (this.opptatt()) return;
        this.uleste.shift();
        this.sistLest = s.naa;
        s.tavle.si(n.tekst, 'nyhet');
        if (n.slag === 'stengt') lyd('lur', 0.35);
    }
    /** Første gang du har råd til en større sekk, får du vite det. */
    private sekkraad() {
        const { s } = this,
            q = raadTilSekk(s.sp.sekk, s.sp.penger);
        if (!q || (s.sp.gjort.sekkraad ?? 0) >= q.plasser || s.tavle.s.vindu || s.bygging.valgt)
            return;
        if (this.opptatt()) return;
        s.sp.gjort.sekkraad = q.plasser;
        s.tavle.si(
            `Du har råd til en sekk med ${q.plasser} plasser. Kjøp den på torget, i markedet.`,
            'nyhet'
        );
        lyd('mynt');
    }
    /** Verden slik tjeneren sier at den er. */
    nyVerden(w: Verden) {
        const sett = new Set(this.w.nyheter.map((n) => n.tekst));
        Object.assign(this.w, w);
        for (const n of w.nyheter) if (!sett.has(n.tekst)) this.fortell(n);
        this.vent = 0;
        this.s.tavle.endret();
    }
    /* ---------- leirene ---------- */
    private leirvakt() {
        const s = this.s,
            w = this.w,
            j = s.jeg,
            L = this.leir;
        if (L) {
            const p = leirplass(L.i),
                d = Math.hypot(p.x - j.x, p.z - j.z),
                bo = `L${L.i}`,
                kryp = s.fiender.liste.filter((k) => k.bo === bo);
            if (!w.stengt[L.i] || d > 150) {
                if (!s.nett?.styrt) s.fiender.fjern(kryp);
                this.leir = null;
                this.krever = null;
                s.tavle.sett({ sjef: null });
                // Er vi flere, sier tjeneren fra når den siste er slått.
                if (!w.stengt[L.i] && this.felles && d < 70) this.vant(L.i);
                return;
            }
            if (this.krever && this.krever.til < s.naa) this.krev(L.i);
            if (!kryp.length && w.leir[L.i] > 0 && !this.krever && !s.nett?.styrt && s.nede <= 0)
                this.fyllLeir(L.i);
            const igjen = kryp.length
                ? kryp.filter((k) => k.t !== 'dod' && k.liv > 0).length
                : Math.round(w.leir[L.i] * L.av);
            s.tavle.sett({
                sjef:
                    d < 62
                        ? { navn: `Leiren ved ${STED[L.i].navn}`, liv: igjen, maks: L.av }
                        : null,
            });
            return;
        }
        const i = this.steder.i;
        if (
            i > 0 &&
            w.stengt[i] &&
            s.nede <= 0 &&
            Math.hypot(leirplass(i).x - j.x, leirplass(i).z - j.z) < 95
        ) {
            this.leir = { i, av: leirstorrelse(i) };
            if (!s.nett?.styrt && !s.fiender.liste.some((k) => k.bo === `L${i}`)) this.fyllLeir(i);
        }
    }
    private fyllLeir(i: number) {
        for (const k of lagLeir(i, this.w.leir[i])) this.s.fiender.legg(k);
    }
    /** Du slo den siste alene. Si fra til tjeneren til den svarer. */
    private krever: { til: number } | null = null;
    private krev(i: number) {
        this.krever = { til: this.s.naa + 4.2 };
        this.s.nett?.si(['leir', i, 0], true);
    }
    /** Spiller du sammen med andre akkurat nå? */
    private get felles() {
        return !!this.s.nett?.oppe;
    }
    private vant(i: number) {
        const s = this.s,
            p = leirplass(i),
            lonn = leirlonn(i);
        this.leir = null;
        if (!this.felles) taTilbake(this.w, i, 'Du');
        gjor(s.sp, 'tattsted');
        gjor(s.sp, 'befridd');
        s.tavle.sett({ sjef: null });
        this.steder.lettRoyken(p);
        lyd('seier');
        s.kamera.stot(0.2);
        s.tavle.nyttSted(
            'Leiren er borte',
            `Veien til ${STED[i].navn} er trygg, takket være ${s.nett?.naer ? 'dere' : 'deg'}`
        );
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
        s.gaKamp(15);
        this.vent = 0;
        this.sjekkOppdrag();
        s.lagre?.();
    }
    drepte(k: Kryp) {
        const { nett, hule, fiender } = this.s,
            w = this.w,
            ved = hule ? 0 : naermesteSted(k.x, k.z);
        // Tavlene ute i landet teller bare de som holdt til der.
        if (ved) gjor(this.s.sp, `jaktet:${ved}`);
        // Er vi flere her, holder tjeneren regnskapet.
        if (!hule && !nett?.styrt) {
            const n = jaktverdi(k) * (k.dyr === 'troll' ? 2.5 : 1);
            jaktVed(w, ved, n);
            nett?.si(['jakt', ved, +n.toFixed(1)]);
            const L = this.leir;
            if (L && k.bo === `L${L.i}`) {
                const igjen = fiender.liste.filter(
                    (q) => q !== k && q.bo === k.bo && q.t !== 'dod' && q.liv > 0
                ).length;
                w.leir[L.i] = igjen / L.av;
                if (igjen) nett?.si(['leir', L.i, igjen / L.av], true);
                else if (this.felles) this.krev(L.i);
                else this.vant(L.i);
            }
        }
        this.sjekkOppdrag();
    }
    /* ---------- prisene ---------- */
    pris(t: Tingen) {
        return prisPaa(this.w, t);
    }
    solgte(t: Tingen, n: number) {
        const g = DRIVER[t];
        if (!g) return;
        solgtTil(this.w, g, n);
        this.s.nett?.si(['solgt', g, n]);
    }
    /* ---------- oppdragene ---------- */
    /** De du har tatt. Den første i lista er den pila viser vei til. */
    get mine(): Tatt[] {
        return (this.s.sp.oppdragene ??= []);
    }
    /** Alt som henger på tavla og som du ikke har gjort. */
    oppdrag() {
        const { sp } = this.s,
            // Hver base har sin egen tavle. Leser du den et annet sted, er det tavla i Byen.
            her = Math.max(0, baseVed(this.s.jeg.x, this.s.jeg.z)),
            // Gårdene ligger i Dalen, så det er bare folk der som spør om dem.
            gard = her < 3 ? this.s.gardene.neste : null;
        return [
            ...(gard ? [gardoppdrag(gard)] : []),
            ...oppdragene(
                this.w,
                niva(sp, 'slaas'),
                her,
                BASER.map((b) => b.i).filter((i) => sp.gjort[`her:${i}`])
            ),
        ].filter(
            (o) => !sp.gjort[`opp:${o.id}`] && !(o.slag === 'jakt' && UTEN_TAVLE.includes(her))
        );
    }
    /** Ta et oppdrag, eller la pila vise vei til et du alt har. Ingenting forsvinner av det. */
    /** Oppdraget pila viser vei til nå. Er ett ferdig, er det eventyret ditt som gjelder igjen. */
    get fulgt(): Tatt | undefined {
        return this.s.sp.gjort.ifred ? undefined : this.mine[0];
    }
    taOppdrag(o: Oppdrag) {
        const { sp } = this.s,
            har = this.mine.find((q) => q.o.id === o.id);
        if (!har && this.mine.length >= MAKSOPPDRAG) {
            lyd('nei');
            return this.s.tavle.si('Du har fem oppdrag. Gjør ferdig ett av dem først.');
        }
        const ny = har ?? { o, fra: o.slag === 'jakt' ? this.jaktet(o) : 0 };
        sp.oppdragene = [ny, ...this.mine.filter((q) => q !== har)];
        sp.gjort.ifred = 0;
        this.merke = null;
        lyd('mynt');
        this.s.tavle.endret();
        this.sjekkOppdrag();
    }
    slippOppdrag(o: Oppdrag) {
        this.s.sp.gjort.ifred = 1;
        this.s.sp.oppdragene = this.mine.filter((q) => q.o.id !== o.id);
        lyd('klikk');
        this.s.tavle.endret();
    }
    /** Følg eventyret ditt igjen. Oppdragene har du fortsatt. */
    folgEventyret() {
        this.s.sp.gjort.ifred = 1;
        this.merke = null;
        lyd('klikk');
        this.s.tavle.endret();
    }
    /** Så mange monstre du har slått, og bare rundt stedet når oppdraget gjelder ett sted. */
    private jaktet(o: Oppdrag) {
        return this.s.sp.gjort[o.sted ? `jaktet:${o.sted}` : 'drept'] ?? 0;
    }
    /** Hvor langt du er kommet i oppdraget. Det du alt har i sekken, teller. */
    framdrift(a: Tatt | undefined = this.fulgt) {
        const { sp } = this.s;
        if (!a) return 0;
        if (a.o.slag === 'lever') return Math.min(a.o.n, this.harTilOppdrag(a.o.ting!));
        if (a.o.slag === 'jakt') return Math.min(a.o.n, this.jaktet(a.o) - a.fra);
        if (a.o.slag === 'reis') return sp.gjort[`her:${a.o.sted}`] ? 1 : 0;
        if (a.o.slag === 'gard') return sp.gjort[`gard:${a.o.gard}`] ? 1 : 0;
        return this.w.stengt[a.o.sted!] ? 0 : 1;
    }
    sjekkOppdrag() {
        for (const a of [...this.mine])
            if (a.o.slag !== 'lever' && this.framdrift(a) >= a.o.n) this.ferdigOppdrag(a.o);
    }
    /** Du har sett hva som henger på tavla. */
    lesTavla() {
        const g = this.s.sp.gjort;
        if (g.tavlelest) return;
        g.tavlelest = 1;
        this.s.tavle.endret();
    }
    /** Det du har i sekken og i banken til sammen. */
    harTilOppdrag(t: Tingen) {
        return antall(this.s.sp.sekk, t) + antall(this.s.sp.bank, t);
    }
    lever(o: Oppdrag) {
        const { sekk, bank } = this.s.sp,
            t = o.ting!,
            fraSekk = Math.min(o.n, antall(sekk, t));
        if (this.harTilOppdrag(t) < o.n) return lyd('nei');
        ta(sekk, t, fraSekk);
        ta(bank, t, o.n - fraSekk);
        this.solgte(o.ting!, o.n);
        this.ferdigOppdrag(o);
    }
    private ferdigOppdrag(o: Oppdrag) {
        const s = this.s,
            j = s.jeg;
        s.sp.gjort[`opp:${o.id}`] = 1;
        gjor(s.sp, 'oppdrag');
        if (this.mine[0]?.o.id === o.id) s.sp.gjort.ifred = 1;
        s.sp.oppdragene = this.mine.filter((q) => q.o.id !== o.id);
        s.faPenger(o.lonn, j.x, j.y + 1.5, j.z);
        for (let k = 0; k < 3; k++)
            s.effekter.sprut(j.x, j.y + 1 + k * 0.4, j.z, 14, ['#ffcf4a', '#fff2b0', '#8fe0ff'], {
                fart: 4.5,
                opp: 8,
                s: 0.17,
                liv: 1.5,
                glo: true,
            });
        s.tavle.si(`${o.tekst}: ferdig! Du fikk ${o.lonn} kobber.`, 'god');
        lyd('niva', 0.8);
        s.lagre?.();
    }
    /** Punktet kompasset peker på: merket på kartet, eller stedet for oppdraget du følger. */
    peiling() {
        if (this.merke) return this.merke;
        return this.oppdragssted(this.fulgt?.o);
    }
    /** Stedet et oppdrag gjelder, så det kan merkes på kartet. */
    oppdragssted(o?: Oppdrag): { x: number; z: number; navn: string } | null {
        if (o?.gard) return GARDER.find((g) => g.id === o.gard) ?? null;
        if (!o?.sted) return null;
        const { navn, x, z } = STED[o.sted];
        // Er du der alt, er det monstrene pila skal finne, ikke basen.
        if (o.slag === 'jakt' && Math.hypot(x - this.s.jeg.x, z - this.s.jeg.z) < 800) return null;
        return o.slag === 'sted' ? { navn, ...leirplass(o.sted) } : { navn, x, z };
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
        lyd('mynt');
        this.s.tavle.endret();
    }
    /* ---------- skyss ---------- */
    skyss() {
        const j = this.s.jeg,
            fylt = this.s.sp.sekk.filter((p) => p).length;
        const steder = STED.filter(
            (q) =>
                (!q.i || this.s.sp.steder.includes(q.i)) && Math.hypot(q.x - j.x, q.z - j.z) > 120
        ).map((q) => ({ i: q.i, navn: q.navn, x: q.x, z: q.z }));
        // Når Haugkallen er slått, kjører kusken deg også nesten fram til de andre kjempene.
        const g = this.s.sp.gjort;
        for (const h of AAPNINGER)
            if (h.sjef && (g['kjempe:dal'] || g[`kjempe:${h.id}`]))
                steder.push({ i: -1, navn: h.navn, x: h.x, z: h.z });
        // Det fiolette lyset også.
        const taake = STED.find((q) => q.navn === LYSENE[2].sted)!;
        if (g['kjempe:dal'] && !steder.some((q) => q.i === taake.i))
            steder.push({ i: taake.i, navn: taake.navn, x: taake.x, z: taake.z });
        return steder.map((q) => ({
            ...q,
            // Kusken kjører alltid, men tar dobbelt betalt for å kjøre forbi en monsterleir.
            farlig: q.i > 0 && !!this.w.stengt[q.i],
            pris:
                Math.max(2, Math.round(Math.hypot(q.x - j.x, q.z - j.z) / 450)) *
                    (q.i > 0 && this.w.stengt[q.i] ? 2 : 1) +
                Math.ceil(fylt / 2),
        }));
    }
    reis({ i, navn, x, z, pris }: ReturnType<Samfunn['skyss']>[number]) {
        const s = this.s;
        if (s.sp.penger < pris) return lyd('nei');
        s.sp.penger -= pris;
        s.vindu(null);
        s.fiender.tom();
        if (i < 0) {
            // Vogna stopper et stykke unna, med hula rett foran deg.
            const h = AAPNINGER.find((q) => q.navn === navn)!;
            s.flyttTil(...stoppested(h, h.r));
        } else if (i) {
            const p = ankomst(i);
            s.flyttTil(p.x, p.z, p.r);
        } else s.flyttTil(x, z + 15, Math.PI);
        s.varm();
        this.vent = 0;
        lyd('rull');
        s.tavle.nyttSted(navn, 'Skyssen er framme');
    }
    /** I Dalen kan du dra rett til en du går sammen med. Ellers må du gå. Tom tekst betyr at det går. */
    hvorforIkkeDra(id: number): string {
        const s = this.s,
            j = s.jeg,
            a = s.nett?.andre.liste.get(id);
        if (s.hule) return 'Du må ut av hula først.';
        if (!a) return 'Nede i en hule.';
        if (!s.sp.gjort.iland) return 'Først må du over til fastlandet.';
        if (landsdel(a.x, a.z) !== 'dal') return 'Langt unna. Dit må du gå selv.';
        if (landsdel(j.x, j.z) !== 'dal') return 'Gå tilbake til Dalen først.';
        if (Math.hypot(a.x - j.x, a.z - j.z) < 25) return 'Rett ved deg.';
        if (s.nede > 0 || s.fiender.jaget(22)) return 'Kom deg unna monstrene først.';
        return '';
    }
    draTil(id: number) {
        const s = this.s,
            a = s.nett?.andre.liste.get(id);
        if (!a || this.hvorforIkkeDra(id)) return lyd('nei');
        s.vindu(null);
        s.fiender.tom();
        s.flyttTil(a.x - Math.sin(a.r) * 2.2, a.z - Math.cos(a.r) * 2.2, a.r);
        s.varm();
        this.vent = 0;
        s.effekter.sprut(s.jeg.x, s.jeg.y + 1, s.jeg.z, 22, ['#fff6da', '#ffcf4a', '#8fe0ff'], {
            fart: 4,
            opp: 5,
            s: 0.2,
            liv: 1,
            glo: true,
        });
        lyd('lande');
        s.tavle.si(`Du er hos ${a.navn}.`, 'god');
    }
    /* ---------- teigen ---------- */
    kjopSkjote() {
        const sp = this.s.sp,
            pris = skjotepris(sp);
        if (sp.penger < pris || sp.skjote || sp.teig) return lyd('nei');
        sp.penger -= pris;
        sp.skjote = true;
        gjor(sp, 'skjote');
        lyd('niva');
        this.s.feiring.start(
            'Et stykke land er ditt',
            'Finn et sted du liker utenfor byen',
            'skilt:tomt'
        );
        this.s.nett?.lagre();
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
            this.tips = hvorforIkke(p.x, p.z, this.alleTeiger);
            this.kanSettes = !this.tips;
            this.teiger.kant(p, this.kanSettes);
        }
        // Bare når det er dette du skal nå. Ellers er det mas.
        const naa = naaMaal(s.sp)?.sted === 'ledig';
        // Viser knappen seg fram på samme plass, er det den som gjelder akkurat da.
        s.tavle.sett({ tips: this.tips && naa && !s.tavle.s.vink ? this.tips : '' });
    }
    private letesist = { x: 1e9, z: 0, n: -1, p: null as { x: number; z: number } | null };
    /** Nærmeste sted der teigen din kan ligge. Er du alt på et slikt sted, trengs ingen pil. */
    ledig() {
        if (this.kanSettes) return null;
        const { x, z } = this.s.jeg,
            m = this.letesist;
        // Letingen tar tid når mange bor her. Pila kan peke på samme tomt mens du går dit.
        if (Math.hypot(m.x - x, m.z - z) < 50 && m.n === this.alleTeiger.length) return m.p;
        this.letesist = { x, z, n: this.alleTeiger.length, p: null };
        for (let d = 10; d < 500 && !this.letesist.p; d += 9)
            for (let a = 0; a < 6.28; a += 9 / d) {
                const X = Math.round(x + Math.sin(a) * d),
                    Z = Math.round(z + Math.cos(a) * d);
                if (Math.hypot(X, Z) < BYRADIUS + 16) continue;
                // Litt plass til alle kanter, så du treffer selv om du ikke går helt fram til pila.
                if (
                    [
                        [0, 0],
                        [3, 0],
                        [-3, 0],
                        [0, 3],
                        [0, -3],
                    ].some(([u, v]) => hvorforIkke(X + u, Z + v, this.alleTeiger))
                )
                    continue;
                this.letesist.p = { x: X, z: Z };
                break;
            }
        return this.letesist.p;
    }
    /** Tjeneren har noe nytt om teigen din. */
    minTeig(t: Teig) {
        const g = this.s.sp.teig;
        if (!g) return this.flyttInn(t);
        const { kasse, kjent, besok, hvem, pris } = t;
        Object.assign(g, { kasse, kjent, besok, hvem, pris });
        this.s.tavle.endret();
    }
    private ryddet = new Map<string, string>();
    private gulvene = new Map<string, { t: Teig; r: Set<string> }>();
    /** Ligger det et gulv her? Da skal det ikke vokse gress. */
    paaGulv = (x: number, z: number) => {
        for (const { t, r } of this.gulvene.values()) {
            if (Math.abs(x - t.x) > TEIGSIDE / 2 || Math.abs(z - t.z) > TEIGSIDE / 2) continue;
            if (r.has(`${Math.floor((x - x0(t)) / RUTE)},${Math.floor((z - z0(t)) / RUTE)}`))
                return true;
        }
        return false;
    };
    nyteiger() {
        this.vent = 0;
    }
    visTeiger() {
        const { x, z } = this.s.jeg,
            { hoyder, natur } = this.s,
            ting = this.teiger.vis(this.alleTeiger, x, z),
            hus = this.klosser.vis(
                this.teiger.naere.filter((t) => Math.hypot(t.x - x, t.z - z) < 460),
                x,
                z
            );
        if (!ting && !hus) return false;
        const her = new Set<string>();
        for (const t of this.teiger.naere) {
            const navn = `teig:${t.x},${t.z}`,
                l = this.klosser.klosser(t),
                f = formene(t, l);
            her.add(navn);
            hoyder.sett(navn, {
                flater: f.flater,
                vegger: [...f.vegger!, ...this.teiger.former(t)],
            });
            // Trær og gress skal ikke vokse inn i husene.
            const n = `${t.klosser ?? ''}|${t.bygg.length}`;
            if (this.ryddet.get(navn) === n) continue;
            this.ryddet.set(navn, n);
            const q = skiltet(t);
            natur.rydd(q.x, q.z, 1.6);
            // Midt på teigen er det åpent, så det er plass til et hus med en gang.
            natur.rydd(t.x, t.z, 6.5);
            for (const b of t.bygg) natur.rydd(b.x, b.z, Math.max(BYGG[b.t].l, BYGG[b.t].b) / 2);
            const gulvene = new Set<string>();
            for (const k of l) {
                const p = plass(t, k);
                if (KLOSS[k.t].sort === 'rute') gulvene.add(`${k.i},${k.j}`);
                natur.rydd(p.x, p.z, 2);
            }
            this.gulvene.set(navn, { t, r: gulvene });
            // Fri vei fram til porten.
            if ('fast' in t) natur.rydd(t.x, t.z + TEIGSIDE / 2 + 6, 7);
            natur.glemGress(t.x, t.z, TEIGSIDE);
        }
        for (const n of this.gulvene.keys())
            if (!her.has(n)) {
                this.gulvene.delete(n);
                this.ryddet.delete(n);
                hoyder.sett(n, null);
            }
        return true;
    }
    /** Du har trykket på hammeren én gang her, og blitt spurt om det er her du vil bo. */
    private spurt: { x: number; z: number; tid: number } | null = null;
    /** Hammeren mens du er et annet sted enn hjemme. */
    vilBygge() {
        const { s } = this,
            t = s.sp.teig;
        if (t) {
            this.merke = { x: t.x, z: t.z };
            lyd('klikk');
            return s.tavle.si('Du bygger hjemme. Følg pila dit.');
        }
        if (this.kanSettes) {
            // Du bestemmer selv hvor. Ett trykk viser tomta, og det neste tar den.
            const f = this.spurt,
                j = s.jeg;
            if (f && s.naa - f.tid < 8 && Math.hypot(f.x - j.x, f.z - j.z) < 5) {
                this.spurt = null;
                return this.slaNed();
            }
            this.spurt = { x: j.x, z: j.z, tid: s.naa };
            lyd('klikk');
            return s.tavle.si('Vil du bo akkurat her? Trykk en gang til.');
        }
        lyd('nei');
        s.tavle.si(this.tips || 'Gå litt lenger ut fra byen først.', 'varsel');
    }
    private slaNed() {
        const en = (l: string[]) => l[Math.floor(Math.random() * l.length)];
        this.settTeig(en(TEIGNAVN_A) + en(TEIGNAVN_B));
    }
    settTeig(navn: string) {
        const s = this.s,
            x = Math.round(s.jeg.x),
            z = Math.round(s.jeg.z);
        if (!s.sp.skjote || hvorforIkke(x, z, this.alleTeiger)) return lyd('nei');
        if (!s.nett) return this.flyttInn(nyTeig(x, z, navn));
        s.vindu(null);
        if (!this.felles) return s.tavle.si('Vent til du er sammen med de andre igjen.', 'varsel');
        s.nett.lagre();
        s.nett.si(['teig', x, z, navn], true);
    }
    private flyttInn(t: Teig) {
        const s = this.s;
        s.sp.skjote = false;
        s.sp.teig = t;
        gjor(s.sp, 'teig');
        this.teiger.kant(null);
        this.kanSettes = false;
        s.vindu(null);
        lyd('seier');
        s.kamera.stot(0.15);
        const q = skiltet(t);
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
        s.tavle.nyttSted(t.navn, 'Her bor du nå');
        this.vent = 0;
        s.lagre?.();
        // Rett over i byggingen, så eleven ser hva teigen er til. Mangler det ved, viser pila til skogen først.
        if (s.sp.gjort['bygd:telt'] || s.bygging.raad('telt'))
            setTimeout(() => {
                if (!s.bygging.valgt && s.bygging.hjemme)
                    s.bygging.begynn(s.sp.gjort['bygd:telt'] ? 'gulv' : 'telt');
            }, 1300);
    }
    settHvem(hvem: Hvem, pris?: number) {
        const t = this.s.sp.teig;
        if (!t) return;
        t.hvem = hvem;
        if (pris) t.pris = klem(pris, 1, 9);
        this.s.nett?.si(['hvem', hvem, t.pris], true);
        lyd('klikk');
        this.s.tavle.endret();
    }
    tomKassa() {
        const s = this.s,
            t = s.sp.teig,
            n = Math.floor(t?.kasse ?? 0);
        if (!t || !n) return lyd('nei');
        if (s.nett) return s.nett.si(['kasse'], true);
        t.kasse -= n;
        s.faPenger(n, s.jeg.x, s.jeg.y + 1.4, s.jeg.z);
    }
    /** Den nærmeste basen du har vært på, eller hjemme hvis det er nærmere. I Byen er det vertshuset, og da er svaret tomt. */
    vaknested(x: number, z: number) {
        const t = this.s.sp.teig,
            { base, d: langt } = naermesteBase(x, z, this.s.sp.steder);
        if (!t || !harHjem(t) || Math.hypot(t.x - x, t.z - z) > langt)
            return base.i
                ? { ...ankomst(base.i), y: undefined, hvor: `ved bålet ${base.paa}` }
                : null;
        const h = t.bygg.find((b) => ['seng', 'telt', 'hytte', 'hus'].includes(b.t))!,
            d = h.t === 'seng' ? 0 : BYGG[h.t].b / 2 + 1.4;
        return {
            x: h.x + Math.sin(h.r) * d,
            z: h.z + Math.cos(h.r) * d,
            r: h.r,
            y: h.y,
            hvor: 'hjemme',
        };
    }
    /* ---------- det du kan gjøre der du står ---------- */
    bruk(): Bruk {
        const s = this.s,
            j = s.jeg;
        if (s.bygging.valgt) return null;
        for (const q of this.teiger.soner) {
            if (q.slag !== 'teig' || Math.hypot(q.x - j.x, q.z - j.z) > q.r) continue;
            const min = q.teig === s.sp.teig;
            if (q.nr === undefined)
                return {
                    tekst: `Se på ${q.teig.navn}`,
                    gjor: () => {
                        this.nabo = q.teig;
                        s.vindu(min ? 'teig' : 'nabo');
                    },
                };
            if (!min) continue;
            const b = q.teig.bygg[q.nr];
            if (this.w.dag - (b.tid ?? 0) < MODEN) continue;
            return {
                tekst: 'Høst urtene',
                gjor: () => {
                    b.tid = this.w.dag;
                    for (let k = 0; k < (kan(s.sp, 'rikavling') ? 12 : 6); k++)
                        s.slippTing('urt', 1, b.x, gulv(b.x, b.z) + 0.5, b.z);
                    s.gaXp('dyrke', 30);
                    gjor(s.sp, 'host');
                    lyd('plukk');
                },
            };
        }
        const kl = s.himmel.klokke,
            sent = kl > 17.5 || kl < 5.5,
            // Senga og teltet. Et telt er nok til den første natta.
            seng =
                (sent || s.sp.liv < maksLiv(s.sp) || (s.sp.gjort.hvile ?? 0) < 60) &&
                s.sp.teig?.bygg.some(
                    (b) =>
                        (b.t === 'seng' || (b.t === 'telt' && sent)) &&
                        Math.hypot(b.x - j.x, b.z - j.z) < (b.t === 'seng' ? 2.2 : 3.2) &&
                        Math.abs((b.y ?? j.y) - j.y) < 1.5
                );
        if (seng && !s.dagen.lytter)
            return {
                tekst: sent ? 'Sov' : 'Hvil deg',
                gjor: () => {
                    const tid = hviletid(kosen(s.sp.teig!)),
                        under = `Du lærer fortere i ${tid / 60} minutter`;
                    if (sent) s.dagen.sov('God morgen', under, tid);
                    else s.sov(kl, 'Uthvilt', under, tid);
                },
            };
        // Hinden og det første treet først. Hammeren virker likevel for den som har hastverk.
        if (this.kanSettes && naaMaal(s.sp)?.sted === 'ledig')
            return { tekst: 'Bo her', gjor: () => this.slaNed() };
        return null;
    }
    tegn() {
        this.steder.tegn(this.s.kamera.c);
        this.steder.liv.tegn(this.s.folk, this.s.himmel.klokke);
        this.teiger.tegn(this.w.dag);
        this.reisende.tegn(this.s.folk);
    }
    dispose() {
        this.steder.dispose();
        this.teiger.dispose();
        this.klosser.dispose();
        this.reisende.dispose();
    }
}
/** En verden for den som spiller alene. */
export const egenVerden = () => startVerden(Math.floor(Math.random() * 1e6) + 1, FOLK);
