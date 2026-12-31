// Natta på trollbrua. Reglene står i regler/brutroll.ts og regler/bukk.ts, og det du ser, i scene/brua.ts.
//
// Brua ligger i sitt eget rom, på nøyaktig samme sted som den gjør i landet, og landet tegnes rundt (utsyn.ts).
// Alt som skjer med brua, er porter i hula. Er dere flere, bestemmer tjeneren hvem som kommer, og hva som ryker.

import * as T from 'three';
import { lyd } from './lyd';
import type { Bruk, Spill } from './spill';
import {
    BENKEN,
    BJELLA,
    BOLGER,
    BOLGETEKST,
    BRUA,
    GRUPPER,
    HALV,
    HORNET,
    HULL,
    KLART,
    KNUST,
    PLASK,
    RINGT,
    ROPER,
    SENGA,
    SPERRET,
    SPERRINGER,
    SPRUKKET,
    TRINN,
    VEDEN,
    aapen,
    antallSperringer,
    bolgenNaa,
    bruflata,
    brukant,
    feltVed,
    feltmidte,
    elvx,
    foranHornet,
    iKamp,
    kanSperre,
    lagBrua,
    nyBolgestand,
    overElva,
    plaskeplass,
    slaatteBolger,
    stegBolger,
    videre,
    type P,
} from './regler/brutroll';
import {
    BUKKER,
    GJOR,
    HOPPTID,
    bukken,
    henger,
    hopper,
    stormer,
    type Brua,
    type Bukkeslag,
    HORNSTOT,
} from './regler/bukk';
import { nyttGanglag, gang, takt } from './regler/ganglag';
import type { Hule } from './regler/hule';
import { breddeAv, xpAv, type Kryp, type Treff } from './regler/kryp';
import { gjor, maksLiv } from './regler/spiller';
import { bland, klem, vinkel } from './regler/tall';
import { TING, antall, legg, ta, type Tingen } from './regler/ting';
import { Bruscene } from './scene/brua';
import { ROLIG } from './scene/kamera';
import type { Syn } from './scene/monstre';
import { rigg } from './scene/ridedyrmodeller';
import { Rideflokk, type Stilling } from './scene/rideflokk';
import { Utsyn } from './utsyn';
import { villyd } from './villyd';

const L = (a: P, x: number, z: number) => Math.hypot(a.x - x, a.z - z),
    FLIS = ['#a87443', '#c08c58', '#7c5033', '#e8c89a'],
    VANN = ['#ffffff', '#bfe6f2', '#7cc4dc'],
    GNIST = ['#ffe27a', '#ffffff', '#ffb35c'],
    /** Vannet, sett fra dekket. */
    ELVA = 8.1 - BRUA.y,
    /** Klokka på himmelen for hver bølge. Natta går mens dere slåss, og sola står opp når det er over. */
    KLOKKE = [19.2, 21.4, 24.6, 28.3, 29.9];

const SIKTE = new T.Vector3();
const SKLITID = 0.55,
    /** Så lenge du holder hornet for munnen. */
    BLAASETID = 0.85;
/** Det vi husker om hver bukk, så den beveger seg mykt. */
type Kropp = {
    st: Stilling;
    fase: number;
    r: number;
    y: number;
    vipp: number;
    krenk: number;
    fart: number;
};
const nyKropp = (r: number): Kropp => ({
    st: { ...nyttGanglag(), vri: 0, hale: 0 },
    fase: Math.random(),
    r,
    y: 0,
    vipp: 0,
    krenk: 0,
    fart: 0,
});
/** Noen som seiler ut over kanten og ned i elva. */
type Seil = P & { y: number; vx: number; vy: number; vz: number; t: number; vaat: boolean };
const TYNGDE = 22,
    nyttSeil = (fra: P, y: number, til: P, tid: number): Seil => ({
        x: fra.x,
        z: fra.z,
        y,
        vx: (til.x - fra.x) / tid,
        vz: (til.z - fra.z) / tid,
        vy: (ELVA - y) / tid + (TYNGDE * tid) / 2,
        t: 0,
        vaat: false,
    }),
    /** Ett steg i lufta. Svarer sant når vannet er nådd. */
    seil = (q: Seil, dt: number) => {
        if (q.y <= ELVA && q.t > 0) return true;
        q.t += dt;
        q.vy -= TYNGDE * dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.z += q.vz * dt;
        return q.y <= ELVA;
    };
/** En bukk som svømmer. `x` er hvor langt fra midten av elva. Den driver med elva, og er ganske fornøyd. */
type Svommer = { slag: Bukkeslag; x: number; z: number; t: number; b: Kropp };

export class Brutroll {
    private s: Spill;
    private h: Hule | null = null;
    private scene: Bruscene | null = null;
    private utsyn: Utsyn;
    private flokk: Rideflokk | null = null;
    private kropper = new Map<number, Kropp>();
    private svommere: Svommer[] = [];
    private seilere = new Map<number, Seil & { slag: Bukkeslag; b: Kropp }>();
    private stand = nyBolgestand();
    /** Bølgene du har slått i natt. De står også når du selv våkner ved bålet. */
    private m = { fro: -1, klart: 0, utfor: 0 };
    brua: Brua | undefined;
    constructor(s: Spill) {
        this.s = s;
        this.utsyn = new Utsyn(s);
        this.utsyn.p.set(BRUA.x, BRUA.y, BRUA.z);
    }
    get her() {
        return !!this.scene;
    }
    get fjern() {
        return this.scene ? this.utsyn : null;
    }
    /** Det som har skjedd med brua. En som er alene, forteller det til tjeneren når en venn kommer. */
    get aapnede() {
        return this.h?.porter.filter((p) => p.aapen).map((p) => p.id) ?? [];
    }
    /** Er kampen mot den store i gang? */
    get stort() {
        return !!this.h && bolgenNaa(this.h) === BOLGER && iKamp(this.h);
    }
    /** Bølgen du står i eller venter på. Null når du ikke er her. */
    get bolge() {
        return this.scene ? Math.min(BOLGER, this.slaatt + 1) : 0;
    }
    gikkInn() {
        const { s } = this,
            h = s.hule?.h;
        this.gikkUt();
        if (!h?.sted?.plan?.bru || !(s.hule!.scene instanceof Bruscene)) return;
        this.h = h;
        this.scene = s.hule!.scene;
        for (const p of h.porter) p.aapen = false;
        if (this.m.fro !== h.fro) this.m = { fro: h.fro, klart: 0, utfor: 0 };
        // Har du vunnet, er det en ny natt neste gang du kommer.
        if (this.m.klart >= BOLGER) this.m.klart = this.m.utfor = 0;
        for (let n = 1; n <= this.m.klart; n++) {
            this.straks(RINGT + n);
            this.straks(KLART + n);
        }
        this.stand = nyBolgestand();
        this.brua = lagBrua(h, (id) => this.aapne(id));
        this.flokk = new Rideflokk(this.scene.rot, s.funn.hjelp, s.hoy ? 1 : 0.5, s.hoy);
        for (const v of ['kje', 'bukk', 'bruse'] as const) this.flokk.varm(v, null);
        this.kommer = [];
        this.fallet = this.ord = null;
        this.seier = -1;
        this.hvile = 0;
        this.falne = 0;
        this.tid = s.himmel.klokke < 12 ? s.himmel.klokke + 24 : s.himmel.klokke;
        if (this.tid > KLOKKE[1] || this.tid < 15) this.tid = 18.4;
        s.jeg.gjor = null;
        if (!this.m.klart) this.om(1.2, () => this.tanke('Nå er det JEG som er trollet!'));
    }
    gikkUt() {
        if (!this.scene) return;
        this.flokk?.dispose();
        this.flokk = null;
        this.scene = this.h = null;
        this.brua = undefined;
        this.kropper.clear();
        this.svommere = [];
        this.seilere.clear();
        this.fallet = null;
        this.utsyn.klar();
        this.slippKamera();
    }

    /* ---------- småting ---------- */
    private kommer: { om: number; gjor: () => void }[] = [];
    private om(om: number, gjor: () => void) {
        this.kommer.push({ om, gjor });
    }
    private tanke(tekst: string, stor = 1) {
        const { s } = this,
            j = s.jeg;
        s.tall.vis(tekst, j.x, j.y + 2.5, j.z, 'tale', stor, 1.8 + tekst.length * 0.05, j);
    }
    private rop(tekst: string, p: P, opp: number, stor = 1.2) {
        const { s } = this;
        s.tall.vis(tekst, p.x, opp, p.z, 'tale rop', stor, 1.3 + tekst.length * 0.05, p);
    }
    private viser = false;
    private vis(fra: T.Vector3, mot: T.Vector3, side?: number) {
        if (ROLIG.matches) return;
        this.s.kamera.fram = { fra, mot, side };
        this.viser = true;
    }
    private slippKamera() {
        if (this.viser) this.s.kamera.fram = null;
        this.viser = false;
    }
    /** Hvor mange du har. Er sekken full, går det du trenger her, i banken, og det regnes med. */
    private eier(t: Tingen) {
        return antall(this.s.sp.sekk, t) + antall(this.s.sp.bank, t);
    }
    private har(t: Tingen) {
        return this.eier(t) > 0;
    }
    private faa(t: Tingen, n: number, navn = TING[t].navn) {
        const { s } = this,
            rest = legg(s.sp.sekk, t, n);
        if (rest) legg(s.sp.bank, t, rest);
        lyd('plukk', 1, 4);
        s.jeg.kvetsj = 0.2;
        s.tavle.si(navn, 'vanlig', t, n);
        s.tavle.endret();
    }
    /** Noe flyr til deg. Du får bare så mye som du kan bruke, så sekken ikke fylles med ragg. */
    private slipp(t: Tingen, n: number, x: number, z: number) {
        if (this.eier(t) < 6)
            this.s.effekter.slipp(t, n, x, bruflata(x) + 1, z, () => this.faa(t, n));
    }
    private get slaatt() {
        return this.h ? slaatteBolger(this.h) : 0;
    }
    private get storbukken(): Kryp | undefined {
        return this.s.fiender.liste.find((k) => k.verv === 'bruse' && k.t !== 'dod');
    }

    /* ---------- portene: planker, sperringer og bølger ---------- */
    private port(id: number) {
        const p = this.h?.porter.find((q) => q.id === id);
        if (!p || p.aapen) return false;
        return (p.aapen = true);
    }
    private straks(id: number) {
        if (!this.port(id)) return;
        const c = this.scene!,
            n = id % 100;
        if (id >= KNUST) c.knusSperring(n, 1, true);
        else if (id >= SPERRET) c.settSperring(n, true);
        else if (id >= HULL) c.fallFelt(n, true);
        else if (id >= SPRUKKET) c.sprekk(n, true);
        else if (id > KLART) this.m.klart = Math.max(this.m.klart, id - KLART);
    }
    /** Noe røk, eller noen ringte: her, eller hos en du er sammen med. */
    aapne(id: number, fraAndre = false, foer = false) {
        const { s, h, scene } = this;
        if (!h || !scene || aapen(h, id)) return;
        if (foer) return this.straks(id);
        this.port(id);
        if (!fraAndre) s.nett?.si(['port', id], true);
        s.tavle.endret();
        if (id > KLART && id < SPRUKKET) return this.vant(id - KLART);
        if (id < KLART) return this.begynner(id - RINGT);
        const n = id % 100,
            m = feltmidte(n),
            y = bruflata(m.x),
            v = klem(1.2 - L(m, s.jeg.x, s.jeg.z) / 34, 0.1, 1);
        if (id >= KNUST) {
            scene.knusSperring(n, Math.sign(this.storbukken ? Math.sin(this.storbukken.r) : 1));
            lyd('knus', v);
            lyd('knak', v);
            s.effekter.sprut(m.x, y + 0.9, m.z, 46, FLIS, { fart: 9, opp: 7, s: 0.3, liv: 1.1 });
        } else if (id >= SPERRET) {
            scene.settSperring(n);
            scene.rist(n, 0.5);
            lyd('bygg', v);
            lyd('dunk', v * 0.7);
            s.stov(m.x, y, m.z, 14);
        } else if (id >= HULL) {
            scene.fallFelt(n);
            if (aapen(h, SPERRET + n)) this.port(KNUST + n);
            scene.knusSperring(n);
            lyd('knak', v);
            lyd('tre', v);
            s.kamera.stot(0.3 * v);
            s.tall.vis('KNEKK!', m.x, y + 2, m.z, 'ord', 2, 1.2);
            s.effekter.sprut(m.x, y, m.z, 40, FLIS, {
                fart: 6,
                opp: 6,
                s: 0.28,
                spred: 2,
                liv: 1.2,
            });
            this.om(1.05, () => this.plask(m.x, m.z, 1.2, 0.6));
            // Planker som ryker, er ved. Den flyr dit det er trygt.
            this.slipp('tre', 2, m.x, 0);
            const j = s.jeg;
            if (feltVed(j.x, j.z) === n && s.kropp.over() < 0.5) this.fallUtfor(0, Math.sign(m.z));
        } else {
            scene.sprekk(n);
            lyd('knak', v * 0.8);
            s.effekter.sprut(m.x, y + 0.1, m.z, 18, FLIS, { fart: 4, opp: 3, s: 0.2, spred: 2 });
            this.hint('Plankene sprekker! Neste gang ryker de.');
        }
    }
    private hintet = new Set<string>();
    private hint(tekst: string) {
        if (this.hintet.has(tekst)) return;
        this.hintet.add(tekst);
        this.s.tavle.si(tekst);
    }

    /* ---------- bølgene ---------- */
    private falne = 0;
    private falltid = -9;
    private rekke = 0;
    private ord: (P & { ord: string; y: number; s: number; om: number }) | null = null;
    private begynner(n: number) {
        const { s, scene } = this;
        this.falne = 0;
        scene!.ring();
        lyd('ring', 1, 3);
        villyd(s, 'bjelle', BJELLA.x, BJELLA.z, 1, 90);
        // Tripp, trapp. Du hører dem før du ser dem.
        const stor = n === BOLGER;
        for (let i = 0; i < 4; i++)
            this.om(0.8 + i * (stor ? 0.62 : 0.4), () => {
                const x = -HALV + 1 + i * 1.6;
                s.tall.vis(
                    (stor ? ROPER.gaar[i].toUpperCase() : ROPER.gaar[i]) + '...',
                    x,
                    2.4 + (i % 2) * 0.5,
                    (i % 2 ? 1 : -1) * 2.2,
                    'ord',
                    0.9 + n * 0.45,
                    1.3
                );
                lyd(stor ? 'dunk' : 'steg', stor ? 1 : 0.9);
                if (stor) {
                    s.kamera.stot(0.34);
                    for (let k = 0; k < 3; k++) scene!.rist(k * 8 + i, 1);
                }
            });
        this.om(1.5, () => {
            this.tanke(ROPER.du[n - 1], 1.1);
            s.jeg.gjor = 'peke';
            this.om(1.2, () => s.jeg.gjor === 'peke' && (s.jeg.gjor = null));
        });
        this.om(stor ? 5 : 3.8, () => {
            const k = s.fiender.liste.find((q) => q.t !== 'dod');
            if (k) this.rop(ROPER.svar[n - 1], k, stor ? 7 : 2.6, stor ? 1.8 : 1.2);
            if (stor) lyd('brol', 1);
        });
        this.om(stor ? 6.4 : 0.6, () => s.tavle.nyttSted(...BOLGETEKST[n - 1]));
        if (stor) {
            s.trygg = Math.max(s.trygg, 6.4);
            this.vis(new T.Vector3(-3, 3.2, 4.6), new T.Vector3(-HALV + 4, 2.6, 0), 0.6);
            this.om(6.2, () => this.slippKamera());
        }
    }
    private seier = -1;
    /** Du får igjen en del av livet. */
    private pust(del: number) {
        const { sp } = this.s,
            maks = maksLiv(sp);
        if (this.s.nede <= 0) sp.liv = Math.min(maks, sp.liv + Math.round(maks * del));
    }
    private vant(n: number) {
        const { s } = this;
        this.m.klart = Math.max(this.m.klart, n);
        lyd('seier', 0.7);
        if (n < BOLGER) {
            s.tavle.nyttSted(
                n === 1 ? 'Lillebukkene bader' : 'Mellombukkene bader',
                'Pust ut litt'
            );
            this.pust(0.4);
            return;
        }
        this.seier = 0;
        if (videre(s.sp, TRINN.hjem)) {
            s.lagre?.();
            s.nett?.lagre();
        }
        this.om(4.5, () => this.tanke('Brua er MIN! Hø hø hø!', 1.2));
    }

    /* ---------- hornet og sperringene ---------- */
    private hvile = 0;
    private blaaser = 0;
    private blaas() {
        const { s } = this,
            j = s.jeg,
            hendt: Treff[] = [];
        this.hvile = HORNET.hvile;
        this.blaaser = BLAASETID;
        j.spiser = BLAASETID;
        lyd('horn', 1);
        lyd('hardt', 0.7);
        s.kamera.stot(0.3);
        s.kamera.drag(-6);
        j.kvetsj = 0.3;
        s.tall.vis('TUUUT!', j.x + Math.sin(j.r), j.y + 2.6, j.z + Math.cos(j.r), 'ord', 1.7, 0.6);
        for (let i = 0; i < 26; i++) {
            const a = j.r + (i / 25 - 0.5) * HORNET.vifte * 2;
            s.effekter.sprut(
                j.x + Math.sin(a) * 1.2,
                j.y + 1.1,
                j.z + Math.cos(a) * 1.2,
                2,
                ['#ffffff', '#ffe9b0', '#d8f0ff'],
                {
                    fart: 1.4,
                    opp: 1.4,
                    s: 0.34,
                    liv: 0.55,
                    g: 1,
                    sprett: false,
                    mot: { x: Math.sin(a) * 19, z: Math.cos(a) * 19 },
                }
            );
        }
        for (const d of [2.5, 5, 8])
            this.om(d * 0.03, () =>
                s.smellring.vis(
                    j.x + Math.sin(j.r) * d,
                    j.y + 0.12,
                    j.z + Math.cos(j.r) * d,
                    d * 0.55
                )
            );
        let n = 0;
        for (const k of s.fiender.liste) {
            if (k.t === 'dod' || L(k, j.x, j.z) - breddeAv(k) > HORNET.rekke) continue;
            if (foranHornet(j, j.r, k, breddeAv(k))) {
                n++;
                if (k.verv === 'bruse' && k.t !== 'nede')
                    this.hint('Han står støtt. Få ham til å løpe i en sperring!');
                s.fiender.slaa(k, HORNET.skade, j.x, j.z, HORNET.dytt, hendt);
            }
            // Lyden går til alle kanter: også de bak deg slutter å angripe.
            s.fiender.slaa(k, 0, j.x, j.z, HORNSTOT, hendt);
        }
        s.fiender.hendt(hendt);
        if (n) s.frys = Math.max(s.frys, 0.07);
    }
    /** Feltet rett foran deg, om det kan få en sperring. */
    private get plass() {
        const { h } = this,
            j = this.s.jeg;
        if (!h || !this.har('sperring') || antallSperringer(h) >= SPERRINGER) return -1;
        for (const d of [2.6, 1.2]) {
            const n = feltVed(j.x + Math.sin(j.r) * d, j.z + Math.cos(j.r) * d);
            if (n < 0 || !kanSperre(h, n)) continue;
            const m = feltmidte(n);
            if (Math.abs(m.x - j.x) < 0.9 && Math.abs(m.z - j.z) < 1.9) continue;
            if (this.s.fiender.liste.some((k) => k.t !== 'dod' && L(m, k.x, k.z) < 2.6)) continue;
            return n;
        }
        return -1;
    }
    /** Har du ikke ragg nok til det du skal lage nå? */
    private get manglerRagg() {
        const n = this.slaatt,
            ragg = this.eier('bukkeragg');
        if (n < 1 || n >= BOLGER) return false;
        if (!this.har('trollhorn')) return this.har('knekthorn') && ragg < 3;
        return n >= 2 && !ragg && !this.har('sperring') && !antallSperringer(this.h!);
    }
    /** Er dette det oppdraget står og venter på at du lager? */
    trenger(id: string) {
        const n = this.slaatt;
        if (!this.h || n >= BOLGER) return false;
        if (id === 'trollhorn') return n >= 1 && !this.har(id);
        return id === 'sperring' && n >= 2 && !this.har(id) && !antallSperringer(this.h);
    }
    get vakter() {
        return !!this.h && this.slaatt < BOLGER;
    }
    bruk(): Bruk {
        const { s, h, scene } = this,
            j = s.jeg;
        if (!h || !scene || this.fallet || this.sover) return null;
        // Bjella, veden og benken står tett. Det er alltid den nærmeste du bruker.
        const naermest = [BJELLA, BENKEN, ...(this.eier('tre') < 6 ? [VEDEN] : [])].sort(
                (a, b) => L(a, j.x, j.z) - L(b, j.x, j.z)
            )[0],
            ved = (p: P, d: number) => L(p, j.x, j.z) < d,
            med = (p: P, tekst: string, gjor: () => void): Bruk => ({
                tekst,
                gjor: () => {
                    s.vendMot(p);
                    gjor();
                },
            }),
            kamp = iKamp(h),
            naer = s.fiender.liste.some((k) => k.t !== 'dod' && L(k, j.x, j.z) < HORNET.rekke + 2);
        // Er de nær, er det hornet. Er de langt unna, rekker du å bygge.
        if (kamp && naer && this.har('trollhorn') && this.hvile <= 0)
            return { tekst: 'Blås i hornet!', gjor: () => this.blaas() };
        // Er du tom for ragg, har trollet spart på litt. Da står du aldri fast.
        if (ved(SENGA, 4.2) && this.manglerRagg)
            return med(SENGA, 'Se under senga', () =>
                this.faa('bukkeragg', 3, 'Trollets raggsamling')
            );
        if (!kamp) {
            if (naermest === BJELLA && ved(BJELLA, 2.8) && this.slaatt < BOLGER) {
                const mangler =
                    this.slaatt >= 1 && !this.har('trollhorn')
                        ? 'Jeg må ha noe å blåse i først.'
                        : this.slaatt >= 2 && !antallSperringer(h)
                          ? 'Jeg må sette opp en sperring først.'
                          : '';
                return med(BJELLA, 'Ring i bjella', () =>
                    mangler
                        ? (lyd('nei', 0.6), this.tanke(mangler))
                        : this.aapne(RINGT + this.slaatt + 1)
                );
            }
            if (ved(SENGA, 4.2)) {
                if (
                    this.slaatt >= 1 &&
                    this.slaatt < BOLGER &&
                    !this.har('trollhorn') &&
                    !this.har('knekthorn')
                )
                    return med(SENGA, 'Se under senga', () => {
                        this.faa('knekthorn', 1, 'Et knekt horn');
                        this.om(0.6, () => this.tanke('Det lekker. Ragg kan tette det!'));
                    });
                if (this.slaatt >= BOLGER)
                    return med(SENGA, 'Legg deg i trollsenga', () => this.legg());
            }
        }
        if (naermest === BENKEN && ved(BENKEN, 2.9))
            return med(BENKEN, 'Bruk arbeidsbenken', () => s.vindu('arbeidsbenk'));
        if (naermest === VEDEN && ved(VEDEN, 2.8))
            return med(VEDEN, 'Ta ved', () => this.faa('tre', 6 - this.eier('tre'), 'Ved'));
        const n = this.slaatt < BOLGER ? this.plass : -1;
        if (n >= 0)
            return {
                tekst: 'Sett sperringen her',
                gjor: () => {
                    if (!ta(s.sp.sekk, 'sperring')) ta(s.sp.bank, 'sperring');
                    this.aapne(SPERRET + n);
                    if (!kamp) this.hint('Stå bak den, så løper han rett i!');
                },
            };
        return null;
    }
    skyvUt(f: (x: number, z: number, m: number) => void) {
        if (!this.scene) return;
        f(BJELLA.x + 0.5, BJELLA.z - 0.5, 0.35);
        for (const u of [-0.9, 0.9]) f(BENKEN.x + u, BENKEN.z, 0.65);
        for (const u of [-1.3, 0, 1.3]) f(SENGA.x + u, SENGA.z, 1.2);
        for (const u of [-0.7, 0.7]) f(VEDEN.x + u, VEDEN.z, 0.6);
    }

    /* ---------- elva ---------- */
    private plask(x: number, z: number, stor = 1, v = 1) {
        const { s } = this;
        villyd(s, 'plask', x, z, v, 80);
        lyd('skvulp', v);
        s.effekter.sprut(x, ELVA + 0.2, z, Math.round(26 * stor), VANN, {
            fart: 3.4 * stor,
            opp: 9 * Math.sqrt(stor),
            s: 0.3 * stor,
            liv: 1.3,
            g: 15,
            sprett: false,
            spred: 0.7 * stor,
        });
        s.smellring.vis(x, ELVA + 0.1, z, 3.4 * stor);
    }
    /** Farten et støt ga deg, og hvor mye som er igjen av det. */
    private sklir = { t: 0, vx: 0, vz: 0 };
    /**
     * Noen stanget deg den veien. Ellers i verden får du feste med en gang, men på brua sklir du et par meter.
     * Det er det kampen handler om: står du nær kanten, er det deg som bader.
     */
    truffet(kast: number, dx: number, dz: number) {
        if (this.scene && kast > 6 && !this.fallet)
            this.sklir = { t: SKLITID, vx: dx * kast * 0.8, vz: dz * kast * 0.8 };
    }
    private skli(dt: number) {
        const { s, h, sklir: q } = this,
            j = s.jeg;
        if (q.t <= 0 || !h || this.fallet || s.nede > 0) return;
        q.t -= dt;
        const u = Math.max(0, q.t / SKLITID),
            p = { x: j.x + q.vx * u * dt, z: j.z + q.vz * u * dt };
        if (overElva(p.x) && brukant(h, p.x, p.z) > -0.45) return this.fallUtfor(q.vx, q.vz);
        s.kolliderer(p, 0.35);
        j.x = p.x;
        j.z = p.z;
        if (Math.random() < dt * 30) s.stov(j.x, j.y, j.z, 2);
    }
    /** Fallet ditt, og så turen opp igjen i gapet på gjedda. `opp` er sekunder i vannet. */
    private fallet: { q: Seil; opp: number; til: P; hoppet: boolean } | null = null;
    private fallUtfor(vx: number, vz: number) {
        const { s } = this,
            j = s.jeg;
        if (this.fallet || s.nede > 0) return;
        const side = Math.sign(vz || j.z || 1);
        this.fallet = {
            q: nyttSeil(j, j.y, plaskeplass(j.x + vx * 0.2, j.z, side), 1.25),
            opp: -1,
            // Opp på stokken igjen. Den ryker aldri.
            til: { x: klem(j.x, -HALV + 2, HALV - 2), z: 0 },
            hoppet: false,
        };
        this.sklir.t = 0;
        s.trygg = Math.max(s.trygg, 3);
        s.kropp.stopp();
        lyd('fall', 0.9);
        s.tall.vis('AAAAH!', j.x, j.y + 2.4, j.z, 'tale rop', 1.5, 1.2, j);
        this.folgFallet(side);
    }
    /** Turen til kameraet mens du er i elva. */
    private sving = { fra: new T.Vector3(), til: new T.Vector3(), t: 0 };
    /**
     * Kameraet glir ut over kanten fra der det alt står, så du ser vannet, og glir hjem igjen etterpå. Et klipp
     * eller et sprang tvers over elva kjennes som om spillet hakker.
     */
    private folgFallet(side: number) {
        const { s, sving: q } = this,
            c = s.kamera.c,
            j = s.jeg;
        q.fra.copy(c.position);
        q.til.set(q.fra.x, Math.max(q.fra.y, 6.5), side * 14);
        q.t = 0;
        const mot = c
            .getWorldDirection(new T.Vector3())
            .multiplyScalar(c.position.distanceTo(new T.Vector3(j.x, j.y, j.z)))
            .add(c.position);
        this.vis(q.fra.clone(), mot);
        // Begynner der det står, så ingenting hopper.
        if (this.viser) s.kamera.klipp();
    }
    /** Ned i elva, og opp igjen i gapet på gjedda. */
    private falling(dt: number) {
        const { s, scene, h } = this,
            f = this.fallet,
            j = s.jeg;
        if (!f || !scene || !h) return;
        s.kropp.stopp();
        j.fart = 0;
        s.trygg = Math.max(s.trygg, 0.8);
        // Du skal være i bildet hele veien ned og opp igjen.
        const syn = this.viser ? s.kamera.fram : null;
        if (syn) {
            const u = klem((this.sving.t += dt) / 1.3, 0, 1);
            syn.fra.lerpVectors(this.sving.fra, this.sving.til, u * u * (3 - 2 * u));
            syn.mot.lerp(SIKTE.set(j.x, j.y + 0.6, j.z), 1 - Math.exp(-dt * 7));
        }
        const { q, til } = f;
        if (f.opp < 0) {
            const vaat = seil(q, dt);
            j.r += dt * 9;
            j.vilR = j.r;
            j.x = q.x;
            j.y = q.y;
            j.z = q.z;
            if (!vaat) return;
            this.plask(j.x, j.z, 1.3);
            f.opp = 0;
            return;
        }
        f.opp += dt;
        const u = klem((f.opp - 0.7) / 0.95, 0, 1),
            y1 = bruflata(til.x),
            r = Math.atan2(til.x - q.x, til.z - q.z),
            y = bland(ELVA - 2.2, y1, u) + Math.sin(u * Math.PI) * 5.2;
        j.x = bland(q.x, til.x, u);
        j.z = bland(q.z, til.z, u);
        j.y = y;
        if (u > 0) {
            if (!f.hoppet) {
                // Gjedda kommer.
                f.hoppet = true;
                this.plask(q.x, q.z, 1.8);
                lyd('sprett', 1);
            }
            const slipp = klem((u - 0.6) / 0.4, 0, 1);
            scene.settGjedda({
                x: bland(j.x, q.x, slipp) - Math.sin(r) * 1.4 * (1 - slipp),
                y: y - 0.9 - slipp * slipp * 11,
                z: bland(j.z, q.z, slipp) - Math.cos(r) * 1.4 * (1 - slipp),
                r,
                vipp: bland(-1.15, 1.3, u),
            });
        }
        if (u < 1) return;
        scene.settGjedda(null);
        this.slippKamera();
        this.plask(q.x, q.z, 1);
        this.fallet = null;
        j.y = y1;
        j.r = j.vilR = r;
        s.kropp.stopp();
        s.kropp.kastOpp(5);
        s.trygg = 1.6;
        s.sp.liv = Math.max(1, s.sp.liv - Math.round(maksLiv(s.sp) * PLASK));
        lyd('gurgl', 1);
        this.tanke(ROPER.gjedda[this.gjeddenr++ % ROPER.gjedda.length]);
        s.effekter.sprut(j.x, j.y + 0.8, j.z, 24, VANN, { fart: 4, opp: 5, s: 0.2, g: 12 });
        s.tavle.endret();
    }
    private gjeddenr = 0;
    /** Svarer sant når den er tatt hånd om: bukkene seiler ut over kanten og havner i elva. */
    falt(k: Kryp, v: Syn) {
        if (!bukken(k) || !this.scene) return false;
        // Fienden selv ryddes bort før turen er over, så resten eier vi. Se `lufta`.
        v.y = ELVA - 50;
        if (this.seilere.has(k.id)) return true;
        const kropp = this.kropper.get(k.id) ?? nyKropp(k.r),
            p = plaskeplass(k.x, k.z, Math.sign(Math.abs(k.z) > 0.4 ? k.z : k.vz || 1)),
            y = this.kropper.get(k.id)?.y ?? bruflata(k.x);
        this.seilere.set(k.id, {
            ...nyttSeil(k, y, p, k.verv === 'bruse' ? 1.55 : 1.3),
            slag: k.verv as Bukkeslag,
            b: { ...kropp, vipp: 0, krenk: 0 },
        });
        return true;
    }

    /** De som er på vei ned. Når de treffer vannet, begynner de å svømme. */
    private lufta(dt: number) {
        for (const [id, q] of this.seilere) {
            const { slag, b } = q,
                { skala } = BUKKER[slag],
                stor = slag === 'bruse';
            if (q.vaat) {
                // Vi husker den til fienden er ryddet bort, så den ikke faller en gang til.
                if (!this.s.fiender.liste.some((k) => k.id === id)) this.seilere.delete(id);
                continue;
            }
            if (seil(q, dt)) {
                q.vaat = true;
                this.plask(q.x, q.z, stor ? 4.5 : slag === 'bukk' ? 1.9 : 1.1);
                if (stor) storplask(this.s);
                this.svommere.push({
                    slag,
                    x: q.x - elvx(q.z),
                    z: q.z,
                    t: 0,
                    b: { ...b, vipp: 0, krenk: 0, y: ELVA - skala * 1.5 },
                });
                continue;
            }
            b.fase += dt * 2.6;
            gang(b.st, rigg(slag).maal, b.fase, 3, 2);
            b.st.hale = Math.sin(q.t * 20) * 0.5;
            b.vipp = q.t * (stor ? 1.4 : 5);
            b.krenk = q.t * (stor ? 0.7 : 2);
            b.y = q.y;
            this.en(slag, b, q.x, q.z, skala);
        }
    }

    /* ---------- det bukkene gjør ---------- */
    /** Svarer sant når det var en bukk. Da er alt sagt og gjort her. */
    hendte(k: Kryp, slag: Exclude<Treff['slag'], 'treff'>) {
        const b = bukken(k),
            { s, scene } = this;
        if (!b || !scene) return false;
        const stor = k.verv === 'bruse',
            y = bruflata(k.x),
            v = klem(1.25 - L(k, s.jeg.x, s.jeg.z) / 32, 0.1, 1),
            opp = y + 2.3 * b.skala;
        switch (slag) {
            case 'varsel':
            case 'brol':
                lyd('varsel', v * (stor ? 1 : 0.45));
                if (stor) {
                    lyd('brol', 0.8);
                    if (k.slag === GJOR.stang) s.kamera.stot(0.12);
                } else if (Math.random() < 0.35) this.braek(k, opp);
                break;
            case 'slam': {
                const x = k.x + (stor ? Math.sin(k.r) * 2.4 : 0),
                    z = k.z + (stor ? Math.cos(k.r) * 2.4 : 0);
                scene.rist(feltVed(x, z));
                lyd('dunk', v);
                lyd('hardt', v * 0.6);
                s.kamera.stot((stor ? 0.5 : 0.26) * v);
                s.smellring.vis(x, y + 0.12, z, stor ? 4.6 : 2.7);
                s.stov(x, y, z, stor ? 26 : 14);
                break;
            }
            case 'svimmel':
                lyd(stor ? 'hardt' : 'blokk', v);
                lyd('ring', v, stor ? 1 : 4);
                s.kamera.stot((stor ? 0.7 : 0.15) * v);
                s.tall.vis(
                    stor ? 'SVIMMEL!' : 'BONK!',
                    k.x,
                    opp,
                    k.z,
                    'ord',
                    stor ? 2.4 : 1.5,
                    1.4
                );
                s.effekter.sprut(k.x, y + b.skala * 1.6, k.z, stor ? 40 : 14, GNIST, {
                    fart: 6,
                    opp: 5,
                    s: 0.26,
                    glo: true,
                });
                if (stor) {
                    s.frys = Math.max(s.frys, 0.12);
                    this.hint('Nå! Dytt ham utfor!');
                }
                break;
            case 'sklir':
                s.tall.vis('Oi oi oi!', k.x, opp, k.z, 'tale rop', 1.6, 1.6, k);
                lyd('snubl', v);
                this.hint('Han vakler! Dytt!');
                break;
            case 'henger':
                this.m.utfor = Math.min(2, this.m.utfor + 1);
                this.pust(0.25);
                lyd('seier', 0.4);
                lyd('fall', 1);
                s.kamera.stot(0.6);
                s.frys = Math.max(s.frys, 0.14);
                s.tall.vis('UTFOR!', k.x, y + 3, k.z, 'ord', 2.6, 1.5);
                this.om(0.7, () => this.rop(ROPER.henger[this.hang++ % 2], k, y + 2.4, 1.5));
                this.om(
                    2.7,
                    () => this.storbukken && this.rop(ROPER.bruse[this.hang % 3], k, opp, 1.6)
                );
                break;
            case 'dod':
                this.iElva(k, opp);
                break;
        }
        return true;
    }
    private hang = 0;
    private braek(k: Kryp, opp: number) {
        const { s } = this,
            l = k.verv === 'kje' ? ROPER.kje : ROPER.bukk;
        villyd(s, 'braek', k.x, k.z, 0.8, 60);
        this.rop(l[Math.floor(Math.random() * l.length)], k, opp, k.verv === 'kje' ? 0.9 : 1.15);
    }
    private iElva(k: Kryp, opp: number) {
        const { s } = this,
            stor = k.verv === 'bruse';
        this.falne++;
        this.rekke = s.naa - this.falltid < 1.6 ? this.rekke + 1 : 1;
        this.falltid = s.naa;
        const ord =
            this.rekke > 3
                ? 'BUKKEREGN!'
                : this.rekke === 3
                  ? 'TRIPPEL!'
                  : this.rekke === 2
                    ? 'DOBBEL!'
                    : 'UTFOR!';
        // Faller flere i samme smell, kommer det ett ord og ett rop, ikke en hel haug oppå hverandre.
        if (!this.ord)
            this.rop(
                stor ? ROPER.slutt : ROPER.fall[k.id % ROPER.fall.length],
                k,
                opp + (stor ? 1.4 : 0.6),
                stor ? 1.8 : 1.1
            );
        this.ord = {
            ord,
            x: k.x,
            y: opp + 2,
            z: k.z,
            s: stor ? 3 : 1.5 + this.rekke * 0.2,
            om: 0.13,
        };
        villyd(s, 'braek', k.x, k.z, 1, 80);
        lyd('fro', 0.5);
        if (stor) {
            lyd('hardt', 1);
            const u = Math.sign(k.z || 1);
            this.vis(
                new T.Vector3(elvx(u * 35), 1.2, u * 35),
                new T.Vector3(elvx(u * 9), 0.4, u * 9)
            );
            // Et klipp, så kameraet ikke flyr tvers gjennom ham.
            s.kamera.klipp();
            s.sisteSlag(k);
            s.trygg = Math.max(s.trygg, 5);
            this.om(3.9, () => this.slippKamera());
        }
        if (!k.avAndre) {
            s.gaXp('slaas', xpAv(k));
            gjor(s.sp, 'drept');
            gjor(s.sp, 'bukk');
            s.faPenger(stor ? 60 : k.verv === 'bukk' ? 3 : 1, k.x * 0.9, 1.4, 0);
        }
        // En dott med ragg henger igjen på plankene.
        if (!stor) this.slipp('bukkeragg', 1, klem(k.x, -HALV, HALV), klem(k.z, -1.2, 1.2));
        // Banneret venter til han er i vannet.
        else this.om(3.1, () => s.drepte(k));
    }

    /* ---------- det du skal gjøre ---------- */
    get gjoremaal(): { tekst: string; om: string; har: number; av: number } | null {
        const { h, s } = this;
        if (!h) return null;
        const r = (tekst: string, om = '', har = 0, av = 1) => ({ tekst, om, har, av }),
            n = this.slaatt,
            ragg = this.eier('bukkeragg');
        if (iKamp(h)) {
            const k = this.storbukken;
            if (bolgenNaa(h) === BOLGER) {
                const har = k ? klem(3 - Math.ceil(k.liv / (k.maks / 3)), 0, 2) : 0;
                return k?.t === 'nede' && !henger(k)
                    ? r('Dytt ham utfor NÅ!', '', har, 3)
                    : r('Lokk ham inn i en sperring', 'Stå bak den, og hopp unna', har, 3);
            }
            const av = GRUPPER[bolgenNaa(h) - 1].flat().reduce((a, q) => a + q[1], 0);
            return s.nett?.styrt
                ? r('Dytt bukkene i elva')
                : r('Dytt bukkene i elva', '', Math.min(this.falne, av), av);
        }
        if (n >= BOLGER)
            return s.hule?.tatt.has('kH') || s.sp.gjort['kiste:brutroll'] === s.idag()
                ? r('Legg deg i trollsenga')
                : r('Åpne kista på den andre sida');
        if (n >= 1 && !this.har('trollhorn')) {
            if (!this.har('knekthorn')) return r('Se under senga', 'Trollet må da ha noe...');
            if (ragg < 3) return r('Se under senga', 'Du trenger mer ragg', ragg, 3);
            return r('Reparer hornet på benken', '3 bukkeragg');
        }
        if (n >= 2 && !antallSperringer(h)) {
            if (this.har('sperring')) return r('Sett sperringen midt på brua');
            if (this.manglerRagg) return r('Se under senga', 'Du trenger ragg');
            const tre = this.eier('tre');
            return tre < 3
                ? r('Ta ved', 'Du skal lage en sperring', tre, 3)
                : r('Lag en sperring på benken', 'Den store ser seg ikke for');
        }
        return r('Ring i bjella', n ? 'Da kommer de neste' : 'Da vet bukkene at brua er åpen');
    }

    /* ---------- senga ---------- */
    private sover = 0;
    private legg() {
        const { s } = this;
        this.sover = 0.01;
        s.trygg = Math.max(s.trygg, 6);
        lyd('puff', 0.6);
        this.vis(new T.Vector3(SENGA.x - 7, 4.2, SENGA.z - 6), new T.Vector3(SENGA.x, 1, SENGA.z));
    }
    private sove(dt: number) {
        const { s } = this,
            j = s.jeg;
        if (!this.sover) return;
        this.sover += dt;
        s.kropp.stopp();
        j.x = SENGA.x + 0.4;
        j.z = SENGA.z;
        j.y = 1.05;
        j.r = j.vilR = -Math.PI / 2;
        j.fart = 0;
        j.ned = Math.min(1, j.ned + dt * 2.4);
        if (Math.floor(this.sover * 1.4) !== Math.floor((this.sover - dt) * 1.4)) {
            lyd('snork', 0.7);
            s.tall.vis('Zzz', j.x, j.y + 1.4, j.z, 'ord', 1.2, 1.4);
        }
        if (this.sover < 3.4) return;
        this.sover = 0;
        j.ned = 0;
        this.slippKamera();
        s.brutrollet.ut();
    }

    /* ---------- hvert bilde ---------- */
    private tid = 19;
    private himmelen(dt: number) {
        const { s, h } = this,
            n = Math.min(
                KLOKKE.length - 1,
                this.slaatt + (iKamp(h!) ? 1 : 0) + (this.seier > 0 ? 1 : 0)
            ),
            igjen = KLOKKE[n] - this.tid;
        if (igjen > 0) this.tid += Math.min(igjen, dt * klem(igjen * 0.4, 0.05, 0.9));
        s.himmel.klokke = this.tid % 24;
        s.himmel.under = 0;
    }
    steg(dt: number, dt0: number) {
        const { s, h, scene } = this;
        if (!h || !scene) return;
        const naa = this.kommer;
        this.kommer = [];
        for (const k of naa) {
            if ((k.om -= dt) > 0) this.kommer.push(k);
            else k.gjor();
        }
        const j = s.jeg;
        this.utsyn.klar();
        this.himmelen(dt);
        this.hvile = Math.max(0, this.hvile - dt);
        if (this.ord && (this.ord.om -= dt) < 0) {
            const o = this.ord;
            s.tall.vis(o.ord, o.x, o.y, o.z, 'ord', o.s, 1.2);
            this.ord = null;
        }
        if (this.seier >= 0) this.seier += dt;
        if (!s.fiender.speiler) {
            for (const k of stegBolger(
                h,
                this.stand,
                s.fiender.liste,
                dt,
                s.nede > 0 ? 0 : 1,
                (id) => this.aapne(id)
            )) {
                // Måtte du begynne på nytt, er han like sliten som han var.
                if (k.verv === 'bruse') k.liv -= Math.ceil(k.maks / 3) * this.m.utfor;
                s.fiender.legg(k);
            }
        }
        this.skli(dt);
        this.falling(dt0);
        this.sove(dt0);
        for (const q of this.svommere) {
            q.t += dt;
            q.z += dt * Math.min(4.2, q.t * 2);
        }
        this.svommere = this.svommere.filter((q) => q.t < 16);
        const k = this.storbukken;
        if (k && k.t === 'nede' && !henger(k) && Math.random() < dt * 14)
            // Stjerner rundt hodet.
            s.effekter.sprut(
                k.x + Math.sin(k.r) * 2.6 + (Math.random() - 0.5) * 2,
                bruflata(k.x) + 7,
                k.z + Math.cos(k.r) * 2.6 + (Math.random() - 0.5) * 2,
                1,
                GNIST,
                { fart: 0.6, opp: 0.8, s: 0.34, g: 0, liv: 0.7, glo: true, sprett: false }
            );
        // Du kan ikke gå tvers gjennom den store.
        if (k && !stormer(k) && !henger(k) && !this.fallet && !this.sover) {
            const m = BUKKER.bruse.r * 0.8 + 0.35,
                d = L(k, j.x, j.z);
            if (d < m && d > 0.01) {
                const p = { x: k.x + ((j.x - k.x) / d) * m, z: k.z + ((j.z - k.z) / d) * m };
                s.kolliderer(p, 0.35);
                j.x = p.x;
                j.z = p.z;
            }
        }
        if (k && stormer(k)) {
            scene.rist(feltVed(k.x, k.z), 0.8);
            if (Math.random() < dt * 30) s.stov(k.x, bruflata(k.x), k.z, 5);
        }
        scene.steg(dt, j.x, j.z);
        this.blaaser = Math.max(0, this.blaaser - dt);
        scene.settHorn(j, this.blaaser > 0 ? 1 - this.blaaser / BLAASETID : 0);
        this.bukkene(dt);
    }

    /* ---------- bukkene, tegnet ---------- */
    private en(slag: Bukkeslag, b: Kropp, x: number, z: number, s: number, skjelv = 0) {
        b.st.vipp += b.vipp;
        this.flokk!.legg(slag, null, { x: x + skjelv, y: b.y, z, r: b.r, s }, b.st, null, b.krenk);
    }
    private bukkene(dt: number) {
        const { s, flokk } = this,
            t = s.naa;
        if (!flokk) return;
        flokk.tom();
        const her = new Set<number>();
        for (const k of s.fiender.liste) {
            const q = bukken(k);
            if (!q) continue;
            her.add(k.id);
            const slag = k.verv as Bukkeslag,
                stor = slag === 'bruse',
                m = rigg(slag).maal,
                syn = s.fiender.syn.get(k.id),
                b = this.kropper.get(k.id) ?? nyKropp(k.r);
            this.kropper.set(k.id, b);
            const gulv = bruflata(k.x),
                doed = k.t === 'dod',
                hopp = hopper(k),
                fart = k.fart * q.fart;
            if (doed) continue;
            b.fart += (fart - b.fart) * Math.min(1, dt * 8);
            b.fase += (takt(b.fart, m) / q.skala) * dt * (stor ? 1.2 : 1);
            b.r += vinkel(b.r, k.r) * Math.min(1, dt * 12);
            let vilY = gulv,
                vipp = 0,
                krenk = 0,
                luft: number | null = null,
                fort = 14;
            if (hopp) {
                const u = klem(1 - k.tid / HOPPTID, 0, 1);
                vilY = gulv + Math.sin(u * Math.PI) * 3.6;
                luft = Math.cos(u * Math.PI) * 9;
                fort = 60;
            }
            gang(b.st, m, b.fase, b.fart / Math.sqrt(q.skala), luft);
            b.st.vri = 0;
            b.st.hale = 0.25 * Math.sin(t * 9 + k.id);
            if (k.t === 'varsel') {
                // Den senker hornene og skraper med klauven.
                const u = klem(1 - k.tid / q.varsel, 0, 1);
                b.st.nikk = 0.95 * Math.min(1, u * 3);
                if (k.slag === GJOR.tramp) {
                    vipp = -0.75 * Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.85);
                    b.st.nikk = -0.2;
                } else if (k.slag === GJOR.stang) {
                    b.st.bein[0] = Math.sin(t * 16) * 0.65;
                    b.st.kne[0] = 0.5 + 0.4 * Math.cos(t * 16);
                    vipp = 0.09;
                } else b.st.loft = -0.13 * Math.sin(u * Math.PI);
            } else if (stormer(k)) b.st.nikk = 1.05;
            else if (k.t === 'nede') {
                if (henger(k)) {
                    // Bare framklauvene er igjen på kanten.
                    vilY = gulv - (stor ? 4.6 : 1);
                    b.r = Math.atan2(-0.001, -Math.sign(k.z || 1));
                    vipp = -1.05;
                    b.st.bein[2] = Math.sin(t * 13) * 0.8;
                    b.st.bein[3] = -Math.sin(t * 13) * 0.8;
                } else {
                    krenk = Math.sin(t * 3.4) * (k.slag === GJOR.vakler ? 0.22 : 0.13);
                    b.st.nikk = 0.5 + Math.sin(t * 5) * 0.25;
                    b.st.vri = Math.sin(t * 3.1) * 0.5;
                    if (k.slag === GJOR.vakler) vipp = 0.2 + Math.sin(t * 7) * 0.12;
                }
            } else if ((k.glir ?? 0) > 0) {
                // Et skikkelig dytt letter dem fra plankene.
                if (!stor) vilY = gulv + Math.max(0, k.glir! - 0.3) * 2.6;
                vipp = -0.3;
                b.st.bein[0] = b.st.bein[1] = -0.6;
                b.st.bein[2] = b.st.bein[3] = -0.35;
            } else if (k.t === 'jag' && b.fart < 0.4) b.st.nikk += 0.12 * Math.sin(t * 2 + k.id);
            const f = Math.min(1, dt * fort);
            b.y += (vilY - b.y) * f;
            b.vipp += (vipp - b.vipp) * Math.min(1, dt * 9);
            b.krenk += (krenk - b.krenk) * Math.min(1, dt * 9);
            if (syn) syn.y = b.y;
            // Et treff synes: den skjelver og blåser seg opp et øyeblikk.
            const slo = k.truffet > 0;
            this.en(
                slag,
                b,
                k.x,
                k.z,
                q.skala * (slo ? 1.09 : 1),
                slo ? Math.sin(t * 90) * 0.07 : 0
            );
        }
        for (const id of this.kropper.keys()) if (!her.has(id)) this.kropper.delete(id);
        this.lufta(dt);
        for (const q of this.svommere) {
            const m = rigg(q.slag).maal,
                { skala } = BUKKER[q.slag],
                // De små dukker ned et øyeblikk, og så kommer de opp og svømmer.
                dykk = Math.max(0, 1 - q.t * 1.1);
            q.b.fase += dt * 1.1;
            gang(q.b.st, m, q.b.fase, 2, null, true);
            q.b.vipp = 0;
            q.b.r += vinkel(q.b.r, 0.15 * Math.sin(q.t)) * Math.min(1, dt * 2);
            q.b.y = ELVA - skala * (0.98 + dykk * 1.6) + Math.sin(q.t * 2.4) * 0.1 * skala;
            this.en(q.slag, q.b, elvx(q.z) + q.x, q.z, skala * klem((16 - q.t) / 1.5, 0.001, 1));
        }
        flokk.ferdig();
    }
}
const storplask = (s: Spill) => {
    lyd('hardt', 1);
    lyd('lande', 1);
    s.kamera.stot(1.1);
    s.tall.vis('PLASK!', s.jeg.x * 0.5, 2.6, s.jeg.z * 0.5, 'ord', 3.4, 1.8);
};
