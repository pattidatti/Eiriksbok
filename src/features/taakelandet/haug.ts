// Ferden på ryggen til trollungen. Reglene står i regler/haug.ts, og det du ser, i scene/rygg.ts og scene/haug.ts.
//
// Ryggen står stille i sitt eget rom, og landet tegnes fra der ungen er. `fjern` er bindeleddet: kameraet der
// borte, og hva som skal vises når. Hvor langt ungen har krabbet, er bare pynt, og styres av rommet du er i.

import * as T from 'three';
import { lyd } from './lyd';
import {
    AVSATT,
    BENKER,
    BOL,
    DRONN,
    FLETTER,
    FLETTESLAG,
    HANDA,
    HODE,
    KLOE,
    LUSNIVA,
    ORE,
    OREHULL,
    PORT,
    REISESTART,
    ROM,
    ROMTEKST,
    ROPER,
    RYKK,
    TOTTER,
    TRINN,
    TROMME,
    TVIST,
    VEDEN,
    VOKSET,
    flata,
    iGang,
    reisehoyde,
    reisemaal,
    reisevei,
    rist,
    rykket,
    tilKanten,
    trinnet,
    videre,
    type P,
} from './regler/haug';
import { romVed, type Hule } from './regler/hule';
import { aapnePorter, huskPort } from './regler/krims';
import {
    graver,
    nyttKryp,
    styrkeFor,
    tvistenRoper,
    ungeneRommer,
    type Kryp,
    type Treff,
} from './regler/kryp';
import { klem } from './regler/tall';
import { antall, legg, plassTil, ta, type Tingen } from './regler/ting';
import { felles } from './scene/bygg';
import type { Fjernt } from './scene/grafikk';
import { rikt } from './scene/grafikkbiter';
import { Haugscene } from './scene/haug';
import { ROLIG } from './scene/kamera';
import { verdenstid } from './scene/kjemper';
import type { Syn } from './scene/monstre';
import { Ryggscene } from './scene/rygg';
import type { Bruk, Spill } from './spill';
import { villyd } from './villyd';

const L = (a: P, x: number, z: number) => Math.hypot(a.x - x, a.z - z),
    STOV = ['#d8c8a8', '#b8a68a', '#efe6d4'],
    HAAR = ['#a85630', '#e08a4a', '#7a3f2c'],
    GNIST = ['#ffe27a', '#ffffff', '#ffb35c'],
    SNORR = ['#c9efb4', '#e6ffd6', '#9fd98a'],
    E = new T.Euler(),
    /** Flytter alt ut av skyggekartet. */
    UTENFOR = new T.Matrix4().set(0, 0, 0, 9, 0, 0, 0, 9, 0, 0, 0, 9, 0, 0, 0, 1);

/** Landet, sett fra ryggen. */
class Utsyn implements Fjernt {
    readonly c = new T.PerspectiveCamera();
    /** Der ungen er i landet, og hvordan den gynger når den krabber. */
    readonly p = new T.Vector3();
    readonly q = new T.Quaternion();
    private s: Spill;
    private skjult: T.Object3D[] = [];
    private sol = new T.Matrix4();
    private kask: T.Matrix4[] = [];
    constructor(s: Spill) {
        this.s = s;
    }
    /** Fra ryggen og ut i landet. */
    ut(til: T.Vector3, p: { x: number; y: number; z: number }) {
        return til.set(p.x, p.y, p.z).applyQuaternion(this.q).add(this.p);
    }
    /** Sola er regnet ut der borte. Skyggene skal falle her. */
    solaHit(l: T.DirectionalLight) {
        l.position.sub(this.p);
        l.target.position.sub(this.p);
    }
    ferdig(k: T.PerspectiveCamera) {
        const { c } = this;
        c.copy(k, false);
        this.ut(c.position, k.position);
        c.quaternion.copy(k.quaternion).premultiply(this.q);
        c.updateMatrixWorld(true);
    }
    foer(scene: T.Scene) {
        const { s } = this,
            sol = s.himmel.sol;
        this.skjult.length = 0;
        for (const o of scene.children) {
            if ((o as T.Light).isLight || o === s.himmel.kuppel || !o.visible) continue;
            this.skjult.push(o);
            o.visible = false;
        }
        s.ute.visible = true;
        this.sol.copy(sol.shadow.matrix);
        sol.shadow.matrix.copy(UTENFOR);
        this.kask = rikt.kaskM.value.map((m) => m.clone());
        for (const m of rikt.kaskM.value) m.copy(UTENFOR);
        felles.kam.value.y -= 1e4;
        felles.jeg.value.y -= 1e4;
    }
    etter() {
        const { s } = this;
        s.ute.visible = s.himmel.kuppel.visible = false;
        for (const o of this.skjult) o.visible = true;
        s.himmel.sol.shadow.matrix.copy(this.sol);
        rikt.kaskM.value.forEach((m, i) => m.copy(this.kask[i]));
        felles.kam.value.y += 1e4;
        felles.jeg.value.y += 1e4;
        // Tåka nede i dalen når ikke opp hit.
        felles.lavtaake.value.x = 0;
    }
    /** Kuppelen skal være framme igjen til neste bilde. */
    klar() {
        this.s.himmel.kuppel.visible = true;
    }
}

export type Haugmaal = { slag: 'flette' | 'bol' | 'tromme'; nr: number; x: number; z: number };
/** Det du har gjort på ryggen i dag. Det står der også når du våkner ved bålet. */
const nyttMinne = (fro: number) => ({
    fro,
    fletter: [0, 0, 0],
    bol: [false, false, false],
    voks: [false, false],
    totter: TOTTER.map(() => -99),
    rom: new Set<number>(),
    tvist: false,
});
export class Haugen {
    private s: Spill;
    private h: Hule | null = null;
    private rygg: Ryggscene | null = null;
    private scene: Haugscene | null = null;
    private utsyn: Utsyn;
    private m = nyttMinne(-1);
    /** Hvor langt sør ungen er, og hvor fort den krabber. */
    private sted = REISESTART;
    private fart = 0;
    rom = 1;
    constructor(s: Spill) {
        this.s = s;
        this.utsyn = new Utsyn(s);
    }
    /** Er du på ryggen, eller i øret? */
    get her() {
        return !!this.scene;
    }
    get inni() {
        return !!this.scene && this.s.jeg.z > 100;
    }
    /** Landet rundt ryggen. Null inne i øret og alle andre steder. */
    get fjern() {
        return this.rygg && this.s.jeg.z < 100 ? this.utsyn : null;
    }
    gikkInn(vaakner = false) {
        const { s } = this,
            h = s.hule?.h;
        this.gikkUt();
        if (!h?.sted?.plan?.rygg || !(s.hule!.scene instanceof Ryggscene)) return;
        this.h = h;
        this.rygg = s.hule!.scene;
        const c = (this.scene = new Haugscene(s.hoy));
        this.rygg.rot.add(c.rot);
        if (this.m.fro !== h.fro) this.m = nyttMinne(h.fro);
        const { m } = this;
        for (const p of h.porter) p.aapen = false;
        for (const id of aapnePorter(s.sp, h.fro)) this.apneStraks(id);
        m.fletter.forEach((n, i) => n >= FLETTESLAG && c.slaaFlette(i, true, true));
        m.bol.forEach((v, i) => v && c.knusBol(i, true));
        m.voks.forEach((v, i) => c.taVoks(i, v));
        this.kommer = [];
        this.kloer = this.tur = null;
        this.hvile = 0;
        this.intro = m.tvist ? -1 : 0;
        this.nr = -1;
        this.blaases = 0;
        this.rom = 1;
        this.sted = vaakner ? Math.max(this.sted, REISESTART) : REISESTART;
        this.reis(0);
        videre(s.sp, TRINN.rygg);
        if (m.rom.size) return;
        this.om(3.8, () => this.tanke(ROPER.vaakner));
        this.om(7.4, () => this.tanke(ROPER.snudd));
    }
    gikkUt() {
        this.scene?.dispose();
        this.rygg = this.h = this.scene = null;
        this.utsyn.klar();
        if (this.viser) this.s.kamera.fram = null;
        this.viser = false;
    }
    private viser = false;
    private kommer: { om: number; gjor: () => void }[] = [];
    private om(om: number, gjor: () => void) {
        this.kommer.push({ om, gjor });
    }
    /** Det du sier selv. */
    private tanke(tekst: string) {
        const { s } = this,
            j = s.jeg;
        s.tall.vis(tekst, j.x, j.y + 2.5, j.z, 'tale', 1, 1.8 + tekst.length * 0.05);
    }
    private rop(tekst: string, p: P, opp = 3, stor = 1.1) {
        const { s } = this;
        s.tall.vis(
            tekst,
            p.x,
            s.gulv(p.x, p.z) + opp,
            p.z,
            'tale rop',
            stor,
            1.4 + tekst.length * 0.06
        );
        villyd(s, 'mumling', p.x, p.z, 1, 60);
    }
    /** Ungen sier noe. Ropet kommer fra munnen, langt der framme. */
    private ungen(tekst: string, stor = 1.5) {
        const { s } = this,
            j = s.jeg;
        s.tall.vis(tekst, this.inni ? ORE.x : j.x * 0.4, j.y + 4.6, j.z + 7, 'tale rop', stor, 2);
    }

    /* ---------- det som er stengt ---------- */
    private apen(id: number) {
        return !!this.h?.porter.find((p) => p.id === id)?.aapen;
    }
    private apneStraks(id: number) {
        const p = this.h?.porter.find((q) => q.id === id);
        if (!p) return;
        p.aapen = true;
        if (id === PORT.filt) this.scene!.aapneFilt(true);
        else BOL.forEach((_, i) => this.knusBol(i, true));
    }
    /** Filten ryker, eller hånda legger seg ned: for deg eller for en du er sammen med. */
    aapne(id: number, fraAndre = false, foer = false) {
        const { s, h, scene } = this;
        if (!h || !scene || this.apen(id)) return;
        huskPort(s.sp, h.fro, id);
        if (!fraAndre) s.nett?.si(['port', id], true);
        if (foer) return this.apneStraks(id);
        h.porter.find((p) => p.id === id)!.aapen = true;
        s.tavle.endret();
        lyd('skatt', 0.6);
        if (id === PORT.filt) {
            scene.aapneFilt();
            lyd('knak', 1);
            lyd('puff', 1);
            s.kamera.stot(0.3);
            for (const p of FLETTER)
                s.effekter.sprut(p.x, s.gulv(p.x, p.z) + 1.8, p.z, 26, HAAR, {
                    fart: 5,
                    opp: 5,
                    s: 0.3,
                    liv: 1.3,
                    g: 4,
                });
        } else {
            BOL.forEach((_, i) => this.knusBol(i, true));
            ta(s.sp.sekk, 'kloepinne');
        }
        s.lagre?.();
    }

    /* ---------- det du kan slå på og bruke ---------- */
    /** Det slaget ditt treffer når ingen fiende står i veien. */
    naer(maks = 2.7): Haugmaal | null {
        const j = this.s.jeg;
        if (!this.scene) return null;
        if (this.inni)
            return L(TROMME, j.x, j.z) < TROMME.r
                ? { slag: 'tromme', nr: 0, ...this.fremfor() }
                : null;
        let best = maks,
            ut: Haugmaal | null = null;
        const se = (slag: Haugmaal['slag'], l: P[], ferdig: (i: number) => boolean) =>
            l.forEach((p, nr) => {
                const d = L(p, j.x, j.z) - (slag === 'bol' ? 1.2 : 0);
                if (d >= best || ferdig(nr)) return;
                best = d;
                ut = { slag, nr, x: p.x, z: p.z };
            });
        if (!this.apen(PORT.filt)) se('flette', FLETTER, (i) => this.m.fletter[i] >= FLETTESLAG);
        se('bol', BOL, (i) => this.m.bol[i]);
        return ut;
    }
    private fremfor(): P {
        const j = this.s.jeg;
        return { x: j.x + Math.sin(j.r), z: j.z + Math.cos(j.r) };
    }
    slaa(t: Haugmaal) {
        const { s, m } = this,
            y = s.gulv(t.x, t.z);
        s.kamera.stot(0.05);
        if (t.slag === 'tromme') return this.paaTromma();
        if (t.slag === 'bol') {
            lyd('gurgl', 0.6);
            s.effekter.sprut(t.x, y + 1, t.z, 10, ['#f0a08c', '#b34a5c'], {
                fart: 3,
                opp: 3,
                s: 0.2,
            });
            return this.hint('Bolet er for tykt. Klø det med kløpinnen!');
        }
        const n = ++m.fletter[t.nr],
            kutt = n >= FLETTESLAG;
        this.scene!.slaaFlette(t.nr, kutt);
        lyd(kutt ? 'knak' : 'hugg', 0.9);
        s.effekter.sprut(t.x, y + 1.5, t.z, kutt ? 26 : 10, HAAR, {
            fart: 4,
            opp: 4,
            s: 0.22,
            liv: 0.9,
        });
        if (!kutt) return;
        s.frys = Math.max(s.frys, 0.06);
        this.faa('trollhaar', 1);
        const igjen = m.fletter.filter((q) => q < FLETTESLAG).length;
        if (igjen) s.tall.vis(`${3 - igjen} av 3`, t.x, y + 3, t.z, 'ord', 1.3);
        else this.om(0.35, () => this.aapne(PORT.filt));
    }
    private hinttid = -99;
    private hint(tekst: string) {
        const { s } = this;
        if (s.naa - this.hinttid < 5) return;
        this.hinttid = s.naa;
        s.tavle.si(tekst);
    }
    /** Er dette det oppdraget står og venter på at du lager? */
    trenger(id: string) {
        if (id === 'gripekrok') return trinnet(this.s.sp) === TRINN.opp && !this.har(id);
        if (!this.scene || this.m.tvist) return false;
        if (id === 'kloepinne') return !this.apen(PORT.hand) && !this.har(id);
        return id === 'oerepropp' && this.apen(PORT.hand) && !this.har(id);
    }
    private har(t: Tingen) {
        return antall(this.s.sp.sekk, t) > 0;
    }
    /** Du får noe i sekken. Svarer med om det var plass. */
    private faa(t: Tingen, n: number) {
        const { s } = this;
        if (!plassTil(s.sp.sekk, t)) {
            lyd('nei');
            s.tavle.si('Sekken er full.', 'varsel');
            return false;
        }
        legg(s.sp.sekk, t, n);
        lyd('plukk', 1, 4);
        s.jeg.kvetsj = 0.2;
        s.tavle.si(
            t === 'tre' ? 'Ved' : t === 'trollhaar' ? 'Trollhår' : 'Ørevoks',
            'vanlig',
            t,
            n
        );
        s.tavle.endret();
        return true;
    }
    bruk(): Bruk {
        const { s, scene, m } = this,
            j = s.jeg;
        if (!scene || this.tur || this.blaases) return null;
        const ved = (p: P, d: number) => L(p, j.x, j.z) < d,
            med = (p: P, tekst: string, gjor: () => void): Bruk => ({
                tekst,
                gjor: () => {
                    s.vendMot(p);
                    gjor();
                },
            });
        if (this.inni) {
            if (j.z < ORE.z - 11.6 && Math.abs(j.x - ORE.x) < 4)
                return med({ x: ORE.x, z: ORE.z - 16 }, 'Klatre ut av øret', () => {
                    lyd('puff', 0.7);
                    s.flyttTil(OREHULL.x - 3.4, OREHULL.z - 0.4, -Math.PI / 2);
                    s.kamera.vipp = 0.42;
                });
            // Først kista, så ingen går hjem uten det som ligger i den.
            if (m.tvist && s.hule!.tatt.has('kH') && L(TROMME, j.x, j.z) < TROMME.r + 0.6)
                return {
                    tekst: trinnet(s.sp) < TRINN.hjem ? 'Vekk trollungen!' : 'Få ungen til å nyse',
                    gjor: () => this.vekk(),
                };
            return null;
        }
        if (ved(OREHULL, 3.3)) return med(OREHULL, 'Hopp inn i øret', () => this.innIOret());
        const b = BOL.findIndex((p, i) => !m.bol[i] && ved(p, KLOE.naer));
        if (b >= 0 && !this.kloer && this.har('kloepinne'))
            return med(BOL[b], 'Klø med pinnen', () => this.klo(b));
        if (this.haandklar && ved(HANDA, 4))
            return med(HANDA, 'Hopp opp i hånda', () => this.loft());
        for (const p of BENKER)
            if (ved(p, 2.7)) return med(p, 'Bruk arbeidsbenken', () => s.vindu('arbeidsbenk'));
        const v = VOKSET.findIndex((p, i) => !m.voks[i] && ved(p, 2.5));
        if (v >= 0)
            return med(VOKSET[v], 'Ta ørevoks', () => {
                if (!this.faa('oerevoks', 1)) return;
                m.voks[v] = true;
                scene.taVoks(v, true);
                const p = VOKSET[v];
                lyd('gurgl', 0.8);
                s.effekter.sprut(p.x, s.gulv(p.x, p.z) + 0.7, p.z, 16, ['#ffd75a', '#cf8f1c'], {
                    fart: 3,
                    opp: 3,
                    s: 0.2,
                });
            });
        const t = TOTTER.findIndex((p, i) => s.naa - m.totter[i] > 60 && ved(p, 2.1));
        if (t >= 0)
            return med(TOTTER[t], 'Napp trollhår', () => {
                if (!this.faa('trollhaar', 1)) return;
                m.totter[t] = s.naa;
                const p = TOTTER[t];
                s.effekter.sprut(p.x, s.gulv(p.x, p.z) + 0.5, p.z, 12, HAAR, {
                    fart: 3,
                    opp: 4,
                    s: 0.18,
                });
                // Au! Hele ryggen rykker litt.
                s.kamera.stot(0.12);
                if (Math.random() < 0.6) this.ungen('Au!', 1.3);
            });
        if (ved(VEDEN, 2.4) && antall(s.sp.sekk, 'tre') < 4)
            return med(VEDEN, 'Ta ved', () => void this.faa('tre', 4 - antall(s.sp.sekk, 'tre')));
        if (ved(scene.geit, 2.2))
            return med(scene.geit, 'Klapp geita', () => {
                scene.geitehopp = 1.4;
                this.rop(ROPER.geit[Math.floor(Math.random() * 3)], scene.geit, 2.3, 1.2);
                lyd('fro', 0.5);
                s.effekter.sprut(
                    scene.geit.x,
                    scene.geit.y + 1.5,
                    scene.geit.z,
                    8,
                    ['#ff7a9a', '#ffc0d0'],
                    {
                        fart: 1,
                        opp: 2.6,
                        s: 0.2,
                        g: -0.6,
                        liv: 1.2,
                        sprett: false,
                    }
                );
            });
        return null;
    }
    /** Bolene, tromma og det faste stopper deg. Det meste ligger i rommet fra før. */
    skyvUt(f: (x: number, z: number, m: number) => void) {
        if (!this.scene || this.inni) return;
        BOL.forEach((p, i) => !this.m.bol[i] && f(p.x, p.z, 1.4));
        VOKSET.forEach((p, i) => !this.m.voks[i] && f(p.x, p.z, 0.8));
        if (this.haandklar && !this.tur) f(HANDA.x, HANDA.z, 1.6);
        f(this.scene.geit.x, this.scene.geit.z, 0.6);
    }
    /** Du lander på noe som gir etter. Svarer med hvor høyt det kaster deg. */
    sprett(x: number, z: number, fart: number) {
        if (!this.scene || fart < 3) return 0;
        if (!this.inni) return Math.hypot(x + 5.2, z + 18.9) < 1.7 ? 15 : 0;
        if (L(TROMME, x, z) > TROMME.r) return 0;
        const slo = this.hvile <= 0;
        this.paaTromma();
        return slo ? 12 : 8;
    }

    /* ---------- kløen ---------- */
    private kloer: { nr: number; t: number; slo: boolean } | null = null;
    private get haandklar() {
        return this.apen(PORT.hand) && !this.kloer;
    }
    private klo(nr: number) {
        const { s } = this,
            p = BOL[nr];
        this.kloer = { nr, t: 0, slo: false };
        s.jeg.slag = 0;
        lyd('hugg', 0.7);
        for (let i = 0; i < 4; i++)
            this.om(i * 0.14, () => {
                lyd('sving', 0.7);
                s.effekter.sprut(p.x, s.gulv(p.x, p.z) + 1.2, p.z, 6, ['#f0a08c', '#ffd0c0'], {
                    fart: 3,
                    opp: 2,
                    s: 0.16,
                });
            });
        this.om(0.5, () => this.ungen(ROPER.klor[nr % ROPER.klor.length]));
        this.om(0.9, () => s.tall.vis('LØP!', s.jeg.x, s.jeg.y + 2.8, s.jeg.z, 'ord', 2, 1));
        // Lusa merker at noe er på gang, og kommer krypende opp.
        if (!s.fiender.speiler)
            this.om(0.7, () => {
                for (const u of [-1, 1]) {
                    const k = nyttKryp('edderkopp', p.x + u * 2.1, p.z - 1.4, styrkeFor(LUSNIVA));
                    k.sint = 20;
                    s.fiender.legg(k);
                }
            });
    }
    private knusBol(i: number, straks = false) {
        this.m.bol[i] = true;
        this.scene!.knusBol(i, straks);
    }
    private haanda(dt: number) {
        const { s, scene } = this,
            q = this.kloer;
        if (!scene) return;
        if (!q) {
            scene.settSkygge(null);
            if (this.tur) return;
            // Når du er kommet opp, trekker den seg bort så du ser.
            this.borte = klem(this.borte + (s.jeg.z > 40 ? dt : -dt) * 0.7, 0, 1);
            return scene.settHaand(
                this.haandklar && !this.inni && this.borte < 1
                    ? { ...HANDA, y: 0.1 + this.borte ** 2 * 46, r: Math.PI, krafs: 0 }
                    : null
            );
        }
        const p = BOL[q.nr],
            foer = q.t;
        q.t += dt;
        const u = klem(q.t / KLOE.tid, 0, 1),
            etter = q.t - KLOE.tid,
            opp = etter < 0 ? 26 * (1 - u ** 5) : etter < 1.3 ? 0 : (etter - 1.3) ** 2 * 26;
        scene.settSkygge(etter < 0 ? p : null, u);
        // Fra den kanten som er nærmest.
        scene.settHaand({
            ...p,
            y: opp,
            r: p.x < 0 ? 2.2 : -2.2,
            krafs: etter > 0.1 && etter < 1.3 ? 1 : 0,
        });
        if (foer < KLOE.tid && q.t >= KLOE.tid) this.smell(p, q.nr);
        if (etter > 0.1 && etter < 1.3 && Math.floor(etter * 6) !== Math.floor((etter - dt) * 6)) {
            lyd('hugg', 0.5);
            s.kamera.stot(0.06);
            s.effekter.sprut(p.x, s.gulv(p.x, p.z) + 0.4, p.z, 8, [...STOV, ...HAAR], {
                fart: 5,
                opp: 3,
                s: 0.24,
            });
        }
        if (etter < 2.3) return;
        this.kloer = null;
        if (this.m.bol.every(Boolean) && !this.apen(PORT.hand)) {
            this.aapne(PORT.hand);
            this.ungen('Takk, mamma...');
        }
    }
    private smell(p: P, nr: number) {
        const { s } = this,
            y = s.gulv(p.x, p.z),
            j = s.jeg,
            hendt: Treff[] = [];
        this.knusBol(nr);
        lyd('hardt', 1);
        lyd('dunk', 1);
        lyd('knus', 0.8);
        s.kamera.stot(0.75);
        s.frys = Math.max(s.frys, 0.08);
        s.smellring.vis(p.x, y + 0.15, p.z, KLOE.r + 1.5);
        s.tall.vis('SMASK!', p.x, y + 4, p.z, 'ord', 2.4, 1.4);
        s.effekter.sprut(p.x, y + 0.6, p.z, 60, ['#f0a08c', '#b34a5c', ...STOV], {
            fart: 10,
            opp: 7,
            s: 0.36,
            liv: 1.2,
        });
        let n = 0;
        for (const k of s.fiender.liste) {
            if (k.t === 'dod' || L(p, k.x, k.z) > KLOE.r) continue;
            n++;
            s.tall.vis(
                String(s.fiender.slaa(k, 170, p.x, p.z, 11, hendt)),
                k.x,
                y + 1.6,
                k.z,
                'stort',
                1.5
            );
        }
        s.fiender.hendt(hendt);
        if (n > 1) s.tall.vis(`${n} på en gang!`, p.x, y + 5.4, p.z, 'ord', 1.6, 1.6);
        if (L(p, j.x, j.z) < KLOE.r - 0.4) s.skadet(KLOE.skade, p.x, p.z, 13);
        const igjen = this.m.bol.filter((q) => !q).length;
        if (igjen)
            this.om(1.2, () => s.tavle.si(igjen > 1 ? 'To bol igjen.' : 'Ett bol igjen!', 'god'));
    }
    private borte = 0;
    /** Turen fra skulderen og opp på hodet, i ei hånd så stor som ei stue. */
    private tur: { t: number } | null = null;
    private loft() {
        this.tur = { t: 0 };
        if (!ROLIG.matches) {
            this.s.kamera.fram = {
                fra: new T.Vector3(-15, 17, 30),
                mot: new T.Vector3(HANDA.x, 6, HANDA.z),
            };
            this.viser = true;
        }
        this.s.kropp.stopp();
        this.s.trygg = Math.max(this.s.trygg, 5);
        lyd('lur', 0.8);
        this.ungen('Hm? En liten flue?');
    }
    private turen(dt: number) {
        const { s, scene } = this,
            q = this.tur;
        if (!q || !scene) return;
        q.t += dt;
        const j = s.jeg,
            u = klem(q.t / 4.6, 0, 1),
            e = u * u * (3 - 2 * u),
            fra = flata(HANDA.x, HANDA.z),
            til = flata(AVSATT.x, AVSATT.z),
            x = HANDA.x + (AVSATT.x - HANDA.x) * e + Math.sin(e * Math.PI) * 11,
            z = HANDA.z + (AVSATT.z - HANDA.z) * e,
            y = fra + (til - fra) * e + Math.sin(e * Math.PI) * 7;
        scene.settHaand({ x, z, y: y - flata(x, z) + 0.1, r: Math.PI, krafs: 0 });
        j.x = x;
        j.z = z;
        j.y = y + 1.9;
        s.kropp.stopp();
        j.fart = 0;
        if (this.viser) s.kamera.fram!.mot.set(x, y + 2, z);
        if (u > 0.86) this.slippKamera();
        if (u < 1) return;
        this.tur = null;
        s.flyttTil(AVSATT.x, AVSATT.z + 1.5, 0);
        s.kropp.kastOpp(7);
        lyd('puff', 0.8);
        s.stov(j.x, j.y, j.z, 12);
    }

    /* ---------- nyset ---------- */
    private nysehint = 0;
    private nr = -1;
    private varslet = false;
    private rykk(dt: number) {
        const { s } = this,
            j = s.jeg,
            r = rykket(verdenstid.naa());
        if (this.inni || this.tur || this.rom === ROM.hale) {
            this.nr = r.nr;
            this.varslet = false;
            return;
        }
        if (r.om < RYKK.varsel && !this.varslet) {
            this.varslet = true;
            this.ungen(ROPER.nyser[0], 1.7);
            lyd('snork', 1);
            this.om(0.95, () => {
                this.ungen('AAA...', 2.1);
                lyd('snork', 1);
            });
            // Etter et par nys vet du hva du skal gjøre.
            if (++this.nysehint <= 2) this.hint('Den skal nyse! Hopp akkurat når det smeller!');
        }
        if (r.om < RYKK.varsel) s.kamera.stot(dt * 0.9 * (1 - r.om / RYKK.varsel));
        if (this.nr === r.nr) return;
        const forste = this.nr < 0;
        this.nr = r.nr;
        this.varslet = false;
        if (forste) return;
        const side = -r.side;
        this.ungen(ROPER.nyser[1], 2.6);
        lyd('hardt', 1);
        lyd('fall', 0.8);
        s.kamera.stot(0.9);
        s.kamera.dytt(side, 0.2, 0, 0.8);
        this.kast = side * 1.6;
        s.effekter.sprut(HODE.x, 2, 82, 60, SNORR, { fart: 14, opp: 8, s: 0.6, liv: 1.6, g: 6 });
        for (let i = 0; i < 26; i++) {
            const z = j.z + (Math.random() - 0.5) * 26,
                x = (Math.random() - 0.5) * 24;
            s.effekter.sprut(x, s.gulv(x, z) + 0.4, z, 2, HAAR, {
                fart: 2,
                opp: 3,
                s: 0.2,
                mot: { x: side * 11, z: 0 },
            });
        }
        if (!s.fiender.speiler) rist(s.fiender.liste, side);
        if (s.nede > 0) return;
        if (s.kropp.over() > 0.3 || j.rull > 0.04) {
            s.tall.vis('Godt hoppet!', j.x, j.y + 2.4, j.z, 'ord', 1.5, 1.2);
            return lyd('fro', 0.6);
        }
        s.kropp.dytt(side * RYKK.dytt * 2.1, 0);
        s.skadet(RYKK.skade, j.x - side, j.z, 0);
        this.sklir = 0.7;
    }
    private kast = 0;
    private sklir = 0;
    /** Sklir du helt ut på kanten, griper ungen etter deg i søvne og slenger deg inn igjen. */
    private kanten(dt: number) {
        const { s } = this,
            j = s.jeg;
        if (this.sklir <= 0) return;
        this.sklir -= dt;
        if (this.inni || tilKanten(j.x, j.z) < -0.75) return;
        this.sklir = 0;
        s.usaarbar = 0;
        s.skadet(8, j.x, j.z, 0);
        s.kropp.stopp();
        s.kropp.kastOpp(13);
        s.kropp.dytt(-Math.sign(j.x) * 9, 0);
        this.tanke('Huff! Håret reddet meg!');
        lyd('sprett', 1);
        s.effekter.sprut(j.x, j.y + 0.4, j.z, 20, HAAR, { fart: 5, opp: 6, s: 0.24 });
    }
    /** En gullgraver gikk utfor. Den seiler ut i lufta, og roper hele veien ned. */
    falt(k: Kryp, v: Syn, dt: number) {
        if (!this.scene || k.z > 100 || (tilKanten(k.x, k.z) < -1.4 && !v.utfor)) return false;
        const { s } = this;
        if (!v.utfor) {
            v.utfor = 1;
            s.tall.vis(ROPER.fall[k.id % 3], k.x, v.y + 2, k.z, 'tale rop', 1.2, 2);
            villyd(s, 'mumling', k.x, k.z, 1, 60);
            s.tall.vis('UTFOR!', k.x, v.y + 3.2, k.z, 'ord', 1.8, 1.2);
            lyd('fro', 0.5);
        }
        const l = Math.hypot(k.vx, k.vz) || 1,
            ux = l > 1 ? k.vx / l : Math.sign(k.x),
            uz = l > 1 ? k.vz / l : 0;
        k.x += ux * 8.5 * dt;
        k.z += uz * 8.5 * dt;
        k.r += dt * 9;
        v.utfor += dt;
        v.y += (6 - (v.utfor - 1) * 26) * dt;
        return true;
    }

    /* ---------- øret ---------- */
    private innIOret() {
        const { s } = this;
        if (!this.har('oerepropp')) {
            lyd('nei', 0.8);
            this.rop(ROPER.tvist[0], OREHULL, 2.4);
            this.om(1.1, () => this.tanke('Så... trøtt... Jeg må ha ørepropper.'));
            s.kropp.kastOpp(6);
            return s.kropp.dytt(-9, 0);
        }
        s.trygg = Math.max(s.trygg, 2);
        lyd('hopp', 1);
        lyd('puff', 1);
        s.flyttTil(ORE.x, ORE.z - 10.5, 0);
        s.kamera.vipp = 0.72;
        s.kropp.kastOpp(5);
        s.stov(s.jeg.x, 0, s.jeg.z, 14);
        if (!this.m.tvist) this.om(0.6, () => this.rop(ROPER.tvist[0], { x: 0, z: ORE.z + 6 }, 3));
    }
    /** Sekunder til trommehinna er klar igjen. */
    private hvile = 0;
    private paaTromma() {
        const { s, scene } = this,
            hendt: Treff[] = [];
        if (!scene) return;
        if (this.hvile > 0) {
            lyd('dunk', 0.35);
            return;
        }
        this.hvile = TVIST.hvile;
        scene.drum();
        lyd('hardt', 1);
        lyd('fall', 1);
        lyd('dunk', 1);
        s.kamera.stot(0.7);
        s.frys = Math.max(s.frys, 0.08);
        s.smellring.vis(TROMME.x, 0.5, TROMME.z, TVIST.rekke);
        this.om(0.12, () => s.smellring.vis(TROMME.x, 0.5, TROMME.z, TVIST.rekke * 0.7));
        s.tall.vis('BOM!', TROMME.x, 4, TROMME.z, 'ord', 2.6, 1.2);
        for (let i = 0; i < 24; i++) {
            const a = i * 0.262;
            s.effekter.sprut(
                TROMME.x + Math.sin(a) * 4,
                0.5,
                TROMME.z + Math.cos(a) * 4,
                2,
                GNIST,
                {
                    fart: 1,
                    opp: 3,
                    s: 0.2,
                    glo: true,
                    mot: { x: Math.sin(a) * 12, z: Math.cos(a) * 12 },
                }
            );
        }
        for (const k of s.fiender.liste) {
            if (k.t === 'dod' || L(TROMME, k.x, k.z) > TVIST.rekke) continue;
            const n = s.fiender.slaa(k, k.tvist ? 12 : 30, TROMME.x, TROMME.z, DRONN, hendt);
            s.tall.vis(String(n), k.x, 2.4, k.z, 'stort', 1.4);
        }
        s.fiender.hendt(hendt);
        const k = this.tvisten;
        if (k && L(TROMME, k.x, k.z) > TVIST.rekke)
            this.hint('Lokk Øretvisten nærmere tromma først!');
    }
    private get tvisten(): Kryp | undefined {
        return this.s.fiender.liste.find((k) => k.tvist && k.t !== 'dod');
    }
    /** Drønnet veltet ham. */
    veltet(k: Kryp) {
        const { s } = this;
        lyd('ring', 0.8, 2);
        lyd('snubl', 1);
        s.tall.vis('VELTET!', k.x, 3.4, k.z, 'ord', 2.2, 1.5);
        s.effekter.sprut(k.x, 1, k.z, 30, ['#ffd75a', '#cf8f1c', ...STOV], {
            fart: 6,
            opp: 5,
            s: 0.3,
        });
        if (!this.sagt) this.om(1.6, () => this.rop(ROPER.tvist[1], k, 3.4));
        this.sagt = true;
    }
    private sagt = false;
    private intro = 0;
    private introtid = 0;
    private jordtid = 0;
    private kampen(dt: number) {
        const { s } = this,
            k = this.tvisten,
            j = s.jeg,
            K = s.kamera;
        if (!s.fiender.speiler) ungeneRommer(s.fiender.liste);
        if (!k) {
            if (this.viser && !this.tur) this.slippKamera();
            // Slo en venn ham før du kom, er han borte for deg også.
            if (!this.m.tvist && this.inni && s.hulene.inne > 3 && this.intro === -1) this.slaatt();
            return;
        }
        if (!this.inni) return;
        if (this.intro === 0 && s.nede <= 0) {
            this.intro = 1;
            this.introtid = 3.8;
            s.trygg = Math.max(s.trygg, 4.2);
            this.om(0.8, () => this.rop(ROPER.tvist[2], k, 4));
            if (!ROLIG.matches) {
                const v = Math.atan2(j.x - k.x, j.z - k.z) + 0.5;
                K.fram = {
                    fra: new T.Vector3(k.x + Math.sin(v) * 9.5, 2.5, k.z + Math.cos(v) * 9.5),
                    mot: new T.Vector3(k.x, 1.4, k.z),
                };
                this.viser = true;
            }
        }
        if (this.intro === 1) {
            if (!s.fiender.speiler) {
                k.t = 'pust';
                k.tid = 0.3;
                k.vx = k.vz = 0;
                k.ladd = 1.2;
                k.r = Math.atan2(j.x - k.x, j.z - k.z);
            }
            if ((this.introtid -= dt) < 0) {
                this.intro = -1;
                this.slippKamera();
            }
        }
        if (graver(k) && k.t === 'varsel' && (this.jordtid -= dt) < 0) {
            // En haug av voks som skyter bortover gulvet.
            this.jordtid = 0.05;
            s.effekter.sprut(k.x, 0.2, k.z, 4, ['#d98a84', '#a85c62', '#ffd75a'], {
                fart: 2.4,
                opp: 3.4,
                s: 0.34,
                liv: 0.6,
            });
            if (Math.random() < 0.3) lyd('stein', 0.35);
            s.kamera.stot(0.03);
        }
        if (s.fiender.speiler) return;
        for (const t of tvistenRoper(s.fiender.liste)) {
            s.fiender.legg(t);
            s.effekter.sprut(t.x, 0.6, t.z, 14, STOV, { fart: 3, opp: 4, s: 0.3 });
        }
    }
    private slippKamera() {
        if (this.viser) this.s.kamera.fram = null;
        this.viser = false;
    }
    /** Øretvisten er død. Nå er det bare å vekke ungen. */
    slaatt() {
        const { s } = this;
        if (!this.scene || this.m.tvist) return;
        this.m.tvist = true;
        this.slippKamera();
        this.hvile = 1.5;
        ta(s.sp.sekk, 'oerepropp');
        this.om(2.6, () => this.ungen('Mmm... det klør ikke mer...'));
        s.tavle.endret();
    }
    /** Du hopper på tromma til hele hodet drønner, og blir nyst ut av øret. */
    private blaases = 0;
    private vekk() {
        const { s } = this;
        this.blaases = 0.01;
        s.trygg = Math.max(s.trygg, 9);
        s.jeg.gjor = 'juble';
        for (const [om, v] of [
            [0.1, 1],
            [0.75, 1.3],
            [1.4, 1.7],
        ])
            this.om(om, () => {
                this.scene?.drum();
                lyd('hardt', 1);
                lyd('fall', 1);
                s.kropp.kastOpp(6 * v);
                s.kamera.stot(0.5 * v);
                s.tall.vis('BOM!', TROMME.x, 3 + v, TROMME.z, 'ord', 1.6 * v, 0.8);
                s.smellring.vis(TROMME.x, 0.5, TROMME.z, 9 * v);
            });
        this.om(2.2, () => this.ungen('A... AA...', 2.2));
        this.om(3.2, () => {
            this.ungen('ATSJOOOO!', 3.4);
            lyd('hardt', 1);
            lyd('fall', 1);
            s.kamera.stot(1.4);
            s.kropp.kastOpp(24);
            s.kropp.dytt(0, -16);
            s.effekter.sprut(TROMME.x, 1, TROMME.z, 90, SNORR, {
                fart: 14,
                opp: 14,
                s: 0.6,
                liv: 1.4,
            });
        });
        this.om(3.75, () => s.borghild.ute(trinnet(s.sp) < TRINN.hjem));
    }

    /* ---------- hvert bilde ---------- */
    /** Det du skal gjøre akkurat nå. */
    get gjoremaal(): { tekst: string; om: string; har: number; av: number } | null {
        if (!this.scene) return null;
        const { rom, m, s } = this,
            r = (tekst: string, om = '', har = 0, av = 1) => ({ tekst, om, har, av });
        if (rom === ROM.ore)
            return m.tvist
                ? s.hule!.tatt.has('kH')
                    ? r('Vekk trollungen på trommehinna')
                    : r('Åpne den store kista')
                : r('Slå Øretvisten', 'Hopp på trommehinna når den lyser.');
        if (rom === ROM.hode)
            return this.har('oerepropp')
                ? r('Hopp inn i øret')
                : antall(s.sp.sekk, 'oerevoks') < 2
                  ? r(
                        'Ta ørevoks ved øret',
                        'Du skal lage ørepropper',
                        antall(s.sp.sekk, 'oerevoks'),
                        2
                    )
                  : antall(s.sp.sekk, 'trollhaar') < 1
                    ? r('Napp et trollhår')
                    : r('Lag ørepropper på benken');
        if (this.apen(PORT.hand)) return r('Hopp opp i den store hånda');
        if (!this.apen(PORT.filt))
            return rom === ROM.skog
                ? r(
                      'Kutt de tre flettene',
                      'Dytt tussene utfor kanten!',
                      m.fletter.filter((q) => q >= FLETTESLAG).length,
                      3
                  )
                : r('Kom deg fram til øret');
        if (!this.har('kloepinne'))
            return antall(s.sp.sekk, 'trollhaar') < 2
                ? r(
                      'Napp trollhår fra ryggen',
                      'Du skal lage en kløpinne',
                      antall(s.sp.sekk, 'trollhaar'),
                      2
                  )
                : antall(s.sp.sekk, 'tre') < 4
                  ? r(
                        'Ta ved fra vedskjulet på tunet',
                        'Du skal lage en kløpinne',
                        antall(s.sp.sekk, 'tre'),
                        4
                    )
                  : r('Lag en kløpinne på benken');
        return r(
            'Klø bolene, og løp!',
            'Hånda tar alt som står der.',
            m.bol.filter(Boolean).length,
            3
        );
    }
    /** Ungen krabber mot byen. Den er alltid like langt på vei som du er. */
    private reis(dt: number) {
        const { utsyn: u, rygg } = this,
            igjen = reisemaal(this.rom) - this.sted,
            // Er du langt foran, skynder den seg, så landet alltid stemmer.
            vil = klem(igjen / 14, 0.5, 9);
        this.fart += (vil - this.fart) * Math.min(1, dt * 0.7);
        this.sted += Math.max(0, Math.min(igjen, this.fart * dt));
        rygg!.gatt += this.fart * dt;
        this.kast *= Math.exp(-2.6 * dt);
        const f = (rygg!.gatt / 26) * Math.PI * 2,
            mye = klem(this.fart / 7, 0.2, 1);
        u.p.set(
            reisevei(this.sted) + Math.sin(f) * 0.7 * mye - this.kast * 2,
            reisehoyde(this.sted) + Math.cos(f * 2) * 0.35 * mye,
            this.sted
        );
        u.q.setFromEuler(
            E.set(
                Math.sin(f * 2 + 0.6) * 0.012 * mye,
                Math.sin(f) * 0.02 * mye,
                Math.sin(f) * 0.024 * mye + this.kast * 0.09
            )
        );
    }
    steg(dt: number, dt0: number) {
        const { s, h, rygg, scene } = this;
        if (!h || !rygg || !scene) return;
        const naa = this.kommer;
        this.kommer = [];
        for (const k of naa) {
            if ((k.om -= dt) > 0) this.kommer.push(k);
            else k.gjor();
        }
        // Et av dem kan ha tatt deg ut herfra.
        if (this.scene !== scene) return;
        const j = s.jeg,
            q = romVed(h, j.x, j.z);
        if (q.i < 100 && q.i !== this.rom && L(q, j.x, j.z) < q.r + 1 && !this.tur) {
            this.rom = q.i;
            s.tavle.endret();
            const t = ROMTEKST[q.i];
            if (t && !this.m.rom.has(q.i)) {
                s.tavle.nyttSted(...t);
                if (q.i === ROM.skog)
                    ROPER.gravere.forEach((r, i) =>
                        this.om(3.4 + i * 2.8, () => {
                            const k = s.fiender.liste.find(
                                (p) => p.t !== 'dod' && p.dyr === 'tusse' && p.z < -12
                            );
                            if (k) this.rop(r, k, 2.4);
                        })
                    );
            }
            this.m.rom.add(q.i);
        }
        this.utsyn.klar();
        s.himmel.under = this.inni ? 1 : 0;
        if (!this.inni) this.reis(dt);
        this.rykk(dt);
        this.kanten(dt);
        this.haanda(dt);
        this.turen(dt0);
        this.kampen(dt);
        this.hvile = Math.max(0, this.hvile - dt);
        TOTTER.forEach((_, i) => rygg.tott(i, klem((s.naa - this.m.totter[i] - 55) / 5, 0, 1)));
        const trengerHaar =
            iGang(s.sp) && !this.har('kloepinne') && antall(s.sp.sekk, 'trollhaar') < 2;
        scene.steg(dt, {
            jeg: j,
            klar: 1 - this.hvile / TVIST.hvile,
            tvist: s.fiender.liste.find((k) => k.tvist),
            snork: this.varslet ? 0 : 1,
            haandklar: this.haandklar && !this.tur,
            peker: [
                ...(this.rom === ROM.skog && !this.apen(PORT.filt)
                    ? FLETTER.filter((_, i) => this.m.fletter[i] < FLETTESLAG)
                    : []),
                ...(this.rom === ROM.tun && trengerHaar ? TOTTER : []),
                ...(this.har('kloepinne') && this.rom === ROM.skulder && !this.kloer
                    ? BOL.filter((_, i) => !this.m.bol[i])
                    : []),
            ],
        });
    }
}
