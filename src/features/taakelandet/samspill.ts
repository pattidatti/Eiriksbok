// Det dere gjør sammen: reise opp en venn som ligger nede, felle et tre i lag, og gleden når dere klarer noe
// stort. Tjeneren sier hvem som var med (`sammen` i nett/pakker.ts). Resten skjer her.

import { lyd } from './lyd';
import type { Annen } from './nett/andre';
import type { Bragd } from './nett/pakker';
import { GARDER } from './regler/gardene';
import { HENT, type Ting } from './regler/natur';
import { felte, gjor, maksLiv, paaOya } from './regler/spiller';
import { TUNG, REDSKAP } from './regler/ting';
import { FLAGG } from './nett/pakker';
import { erTre } from './scene/natur';
import type { Bruk, Spill } from './spill';

/** Så nær må du stå for å reise noen opp, og så lenge tar det, i sekunder. */
const REKKE = 2.7,
    TAR = 1.3,
    /** Er en venn nærmere enn dette, venter du på hjelp så lenge. Du kan alltid våkne ved bålet med en gang. */
    SER = 45,
    VENTER = 25,
    /** Så stor del av livet du får når noen reiser deg opp. */
    LIV = 0.45,
    /** Hogg i det samme treet innen så mange sekunder, så feller dere det sammen. */
    ILAG = 5;
const GULL = ['#ffcf4a', '#fff2b0', '#ff9fb0', '#8fe0ff'];
/** «Glad Tiur, Klok Gaupe og Lur Rev». */
export const rams = (l: string[]) =>
    l.length > 1 ? `${l.slice(0, -1).join(', ')} og ${l.at(-1)}` : (l[0] ?? '');

export class Samspill {
    private s: Spill;
    private hjelper: { a: Annen; t: number } | null = null;
    /** Du ligger nede, og noen er nær nok til å hjelpe. */
    private haaper = false;
    /** Trærne andre har hogd i, hvem det var, og når. Og de som andre har felt helt alene. */
    private hugg = new Map<string, { navn: string; naar: number }>();
    private mine = new Map<string, number>();
    private andres = new Set<string>();
    /** Treet du felte sist. Hogg dere likt, faller det hos dere begge før beskjeden fra den andre er framme. */
    private nylig: { t: Ting; naar: number; navn: string } | null = null;
    private jubel = 0;
    private juble: Annen[] = [];
    constructor(s: Spill) {
        this.s = s;
    }
    private get folk(): Annen[] {
        return [...(this.s.nett?.andre.liste.values() ?? [])];
    }
    private avstand(a: Annen) {
        return Math.hypot(a.f.x - this.s.jeg.x, a.f.z - this.s.jeg.z);
    }

    /* ---------- å reise opp en venn ---------- */
    /** Du falt. Er det noen i nærheten, får de tid til å komme bort til deg. */
    falt() {
        this.haaper = false;
        this.stopp();
        this.steg(0);
    }
    /** Den nærmeste som står på beina og kan hjelpe deg. */
    private get redning() {
        return this.folk
            .filter((a) => a.navn && !(a.flagg & FLAGG.nede) && this.avstand(a) < SER)
            .sort((a, b) => this.avstand(a) - this.avstand(b))[0];
    }
    private nede() {
        const { s } = this,
            { fall } = s.tavle.s,
            a = this.redning;
        if (!!a === this.haaper || !fall || s.nede < 0.2) return;
        this.haaper = !!a;
        if (a) {
            s.nede = Math.max(s.nede, VENTER);
            s.tavle.sett({ fall: { ...fall, hjelp: `${a.navn} kan reise deg opp.` } });
        } else {
            s.nede = Math.min(s.nede, fall.hvor ? 10 : 4);
            s.tavle.sett({ fall: { ...fall, hjelp: undefined } });
        }
    }
    /** Ligger det noen ved siden av deg? */
    bruk(): Bruk {
        if (this.hjelper) return { tekst: `Reiser opp ${this.hjelper.a.navn}`, gjor: () => {} };
        if (!this.s.nett?.oppe) return null;
        const a = this.folk
            .filter((q) => q.navn && q.flagg & FLAGG.nede && this.avstand(q) < REKKE)
            .sort((p, q) => this.avstand(p) - this.avstand(q))[0];
        return a ? { tekst: `Reis opp ${a.navn}`, gjor: () => this.hjelp(a) } : null;
    }
    private hjelp(a: Annen) {
        const { s } = this;
        this.hjelper = { a, t: 0 };
        s.kropp.stopp();
        s.jeg.slag = -1;
        s.jeg.gjor = 'hjelpe';
        lyd('puff', 0.6);
    }
    private stopp() {
        if (!this.hjelper) return;
        this.hjelper = null;
        if (this.s.jeg.gjor === 'hjelpe') this.s.jeg.gjor = null;
    }
    private hjelpVidere(dt: number) {
        const h = this.hjelper,
            { s } = this,
            j = s.jeg;
        if (!h) return;
        const { a } = h,
            d = this.avstand(a);
        // Går du, slår du eller faller du, må du begynne på nytt.
        if (s.farten > 1.6 || d > REKKE + 1 || s.nede > 0 || j.slag >= 0 || !(a.flagg & FLAGG.nede))
            return this.stopp();
        j.vilR = Math.atan2(a.f.x - j.x, a.f.z - j.z);
        j.gjor = 'hjelpe';
        const for_ = h.t;
        h.t += dt;
        if (Math.floor(for_ * 7) !== Math.floor(h.t * 7))
            s.effekter.sprut(a.f.x, a.f.y + 0.3, a.f.z, 2, ['#ffe9a8', '#ffffff'], {
                fart: 0.9,
                opp: 2.6,
                s: 0.12,
                g: -0.6,
                liv: 0.9,
                spred: 0.6,
                glo: true,
            });
        if (h.t < TAR) return;
        this.stopp();
        s.nett?.si(['opp', a.id], true);
        // Vent ikke på tjeneren med å vise det.
        a.flagg &= ~FLAGG.nede;
        this.lys(a.f);
        gjor(s.sp, 'reist');
        s.gaKamp(1);
        lyd('fro', 0.9);
    }
    private lys(p: { x: number; y: number; z: number }) {
        this.s.effekter.sprut(p.x, p.y + 0.6, p.z, 26, ['#ff9fb0', '#ffe9a8', '#ffffff'], {
            fart: 2.6,
            opp: 5,
            s: 0.16,
            g: 2,
            liv: 1.2,
            glo: true,
        });
        this.s.smellring.vis(p.x, p.y + 0.1, p.z, 2.4);
    }
    /** Noen reiste deg opp. */
    reist(fra: number) {
        const { s } = this;
        if (s.nede <= 0) return;
        const a = s.nett?.andre.liste.get(fra);
        s.reisDeg(maksLiv(s.sp) * LIV);
        this.haaper = false;
        this.lys(s.jeg);
        lyd('fro');
        s.tavle.si(`${a?.navn ?? 'En venn'} reiste deg opp!`, 'god');
    }

    /* ---------- å felle et tre i lag ---------- */
    private treVed(x: number, z: number, d: number): Ting | null {
        let ut: Ting | null = null;
        for (const t of this.s.natur.naert(x, z, d)) {
            const q = Math.hypot(t.x - x, t.z - z);
            if (!erTre(t.slag) || q >= d) continue;
            d = q;
            ut = t;
        }
        return ut;
    }
    /** En annen svinger øksa. Treet foran hen rister hos deg også, og hugget teller hvis dere er to om det. */
    andreHugg(a: Annen) {
        const { s } = this;
        // På øya har hver sine egne trær, så en hel klasse kan hogge på likt.
        if (s.hule || paaOya(s.sp) || this.avstand(a) > 60) return;
        const v = a.f.r;
        setTimeout(() => {
            const x = a.f.x + Math.sin(v) * 1.2,
                z = a.f.z + Math.cos(v) * 1.2;
            if (this.varLikt(x, z, 1.9, a.navn)) return;
            const t = this.treVed(x, z, 1.9);
            if (!t) return;
            this.hugg.set(t.id, { navn: a.navn, naar: s.naa });
            const mitt = s.naa - (this.mine.get(t.id) ?? -99) < ILAG;
            s.natur.ryst(t, 0.2, v);
            lyd('hugg', Math.max(0, 0.7 - this.avstand(a) / 40));
            if (mitt) s.delHugg(t, REDSKAP[a.utstyr.oks].kraft * TUNG.kraft);
        }, 190);
    }
    /** Du hogde i et tre. */
    mittHugg(t: Ting) {
        this.mine.set(t.id, this.s.naa);
        if (this.mine.size > 30) this.mine.delete(this.mine.keys().next().value!);
    }
    /** Treet ditt går i bakken. Svarer med navnet på den som hogde sammen med deg. */
    mittTre(t: Ting, vei: number) {
        const { s } = this;
        if (s.nett?.naer && !paaOya(s.sp))
            s.nett.si(['tre', +t.x.toFixed(1), +t.z.toFixed(1), +vei.toFixed(2)]);
        const h = this.hugg.get(t.id);
        this.hugg.delete(t.id);
        this.nylig = { t, naar: s.naa, navn: '' };
        if (h && s.naa - h.naar < ILAG) this.felteSammen(t, h.navn);
    }
    /** Hogg en annen i treet du nettopp felte? */
    private varLikt(x: number, z: number, d: number, navn: string) {
        const n = this.nylig;
        if (!n || this.s.naa - n.naar > 2.5 || Math.hypot(n.t.x - x, n.t.z - z) > d) return false;
        if (!n.navn) this.felteSammen(n.t, navn);
        return true;
    }
    private felteSammen(t: Ting, navn: string) {
        const { s } = this,
            l = Math.min(8, s.natur.hoydeAv(t) * 0.5);
        if (this.nylig?.t.id === t.id) this.nylig.navn = navn;
        gjor(s.sp, 'felt:sammen');
        // Litt mer ved til begge to.
        s.slippTing('tre', 2, t.x, t.y + 1.2, t.z);
        s.tall.vis('Sammen!', t.x, t.y + 3.4, t.z, 'ord', 1.6, 1.8);
        s.effekter.sprut(t.x, t.y + l, t.z, 26, GULL, {
            fart: 5,
            opp: 5,
            s: 0.16,
            liv: 1.4,
            glo: true,
        });
        lyd('fro', 0.8);
        this.feir(this.folk.filter((a) => a.navn === navn));
    }
    /** En annen felte et tre. Du ser det falle, og hogde du i det, er halve æren og veden din. */
    treFalt(fra: number, x: number, z: number, vei: number) {
        const { s } = this;
        if (s.hule || paaOya(s.sp)) return;
        if (this.varLikt(x, z, 1, s.nett?.andre.liste.get(fra)?.navn ?? '')) return;
        const t = this.treVed(x, z, 1);
        if (!t) return;
        const mitt = s.naa - (this.mine.get(t.id) ?? -99) < ILAG,
            h = this.hugg.get(t.id);
        this.hugg.delete(t.id);
        this.mine.delete(t.id);
        if (!mitt) this.andres.add(t.id);
        s.natur.ryst(t, 0.6, vei);
        s.natur.fell(t, vei, s.naa + HENT[t.slag]!.tilbake);
        lyd('knak', Math.max(0, 1 - Math.hypot(x - s.jeg.x, z - s.jeg.z) / 60));
        if (!mitt) return;
        s.gaSankeXp(HENT[t.slag]!.ferdighet, HENT[t.slag]!.xp);
        felte(s.sp);
        gjor(s.sp, 'hentet');
        this.felteSammen(t, h?.navn ?? '');
    }
    /** Felte en annen dette treet uten deg? Da er veden deres. */
    erAndres(t: Ting) {
        return this.andres.delete(t.id);
    }

    /* ---------- dere klarte det ---------- */
    private feir(l: Annen[], tid = 2.2) {
        const { s } = this,
            j = s.jeg;
        this.jubel = tid;
        this.juble = l.filter((a) => this.avstand(a) < 40);
        if (s.nede <= 0) {
            j.gjor ??= 'juble';
            j.kvetsj = -0.2;
        }
        for (const a of this.juble) {
            a.f.gjor = 'juble';
            // En stripe av gull fra deg til vennen din.
            for (let i = 1; i < 8; i++)
                s.effekter.sprut(
                    j.x + ((a.f.x - j.x) * i) / 8,
                    j.y + 1.6 + Math.sin((i / 8) * Math.PI) * 1.2,
                    j.z + ((a.f.z - j.z) * i) / 8,
                    3,
                    GULL,
                    { fart: 0.8, opp: 1.6, s: 0.14, g: 1, liv: 1.3, glo: true }
                );
        }
    }
    /** Tjeneren sier hvem som var med på det. */
    sammen(hva: Bragd, nr: number, med: string[], trengte: string[]) {
        const { s } = this,
            meg = s.sp.navn,
            andre = med.filter((n) => n !== meg),
            venner = this.folk.filter((a) => andre.includes(a.navn));
        if (hva === 'gard') {
            const g = GARDER[nr];
            return (
                g &&
                s.gardene.friSammen(
                    g,
                    andre,
                    trengte.filter((n) => n !== meg)
                )
            );
        }
        // Falt du rett før kjempa gjorde det, var du med likevel.
        const navn = hva === 'kjempe' ? s.kjempenFalt() : 'trollet';
        if (!andre.length) return;
        gjor(s.sp, 'sammen');
        const f = () => {
            this.feir(venner, hva === 'kjempe' ? 3.4 : 2);
            s.tavle.si(`Du og ${rams(andre)} slo ${navn} sammen!`, 'god');
            s.faPenger(hva === 'kjempe' ? 30 : 6, s.jeg.x, s.jeg.y + 1.4, s.jeg.z);
            lyd('fro');
        };
        if (hva === 'kjempe') s.skatter.etterpaa(f);
        else setTimeout(f, 900);
    }
    /** Kalles av gårdene når dere har jaget noen vekk sammen. */
    jubl(navn: string[]) {
        this.feir(
            this.folk.filter((a) => navn.includes(a.navn)),
            3
        );
    }
    steg(dt: number) {
        const { s } = this;
        if (s.nede > 0) this.nede();
        else this.haaper = false;
        this.hjelpVidere(dt);
        // Den som bøyer seg over deg, ser du at hjelper deg.
        for (const a of this.folk) {
            const hjelper = s.nede > 0 && a.fart < 0.5 && this.avstand(a) < REKKE;
            if (hjelper) a.f.gjor ??= 'hjelpe';
            else if (a.f.gjor === 'hjelpe') a.f.gjor = null;
        }
        if (this.jubel <= 0 || (this.jubel -= dt) > 0) return;
        if (s.jeg.gjor === 'juble') s.jeg.gjor = null;
        for (const a of this.juble) if (a.f.gjor === 'juble') a.f.gjor = null;
        this.juble = [];
    }
}
