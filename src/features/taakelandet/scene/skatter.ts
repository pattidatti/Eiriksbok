// Samlingen i spillet: hvem som gir hva, øyeblikket når du får en ting, og det du har på deg.
// Øyeblikket: tingen stiger ut av kista i lyset, du løfter den over hodet, og så har du den på.

import * as T from 'three';
import { lyd } from '../lyd';
import { bakke } from '../regler/kart';
import { FERDIGMERKE, MESTRENE } from '../regler/prover';
import {
    SKATTER,
    antallSkatter,
    boka,
    erNy,
    fornySkatter,
    gi,
    har,
    lesPaa,
    lysetDitt,
    merkSett,
    pakkPaa,
    skatt,
    skattFra,
    taAv,
    taPaa,
    type PaaSpor,
    type Sjelden,
    type Skatteting,
} from '../regler/skatter';
import { lesUtseende } from '../regler/utseende';
import { bland, jevn, klem, vinkel } from '../regler/tall';
import type { Spill } from '../spill';
import { elevUtseende, kle, pynt } from './figur';
import { Myk } from './myk';

/** Lyset rundt tingen, og fargen skjermen kan bruke. Jo sjeldnere, jo lenger fra vanlig dagslys. */
export const SJELDENFARGE: Record<Sjelden, string> = { 1: '#ffd977', 2: '#7fdcff', 3: '#d9a6ff' };
/** Når ting skjer, i sekunder fra kista åpner seg. */
const STIGER = 0.95,
    LOFTET = 1.45,
    PAA = 2.75,
    SLUTT = 4.5,
    /** Fra nå av kan eleven trykke seg videre. */
    HOPP = 1.3,
    /** Disse sitter på ryggen. Da snur figuren seg rundt, så du får se dem. */
    BAK = new Set(['kappe', 'sekk', 'vaapen']);
type Stund = { q: Skatteting; x: number; y: number; z: number; vent: number };
const P = new T.Vector3(),
    F = new T.Vector3(),
    M = new T.Matrix4(),
    OPP = new T.Vector3(0, 1, 0);

/**
 * Siden kameraet kan stå på og se deg fritt i en stund: nærmest der det er fra før, men aldri med kista,
 * en vegg eller en søyle imellom. Svarer med vinkelen fra eleven, og hvor langt ut det er plass.
 */
export const fritt = (
    s: Pick<Spill, 'jeg' | 'kolliderer' | 'hule'>,
    kista: { x: number; z: number },
    fra: number,
    langt: number
) => {
    const j = s.jeg,
        kx = kista.x - j.x,
        kz = kista.z - j.z,
        kd = Math.hypot(kx, kz),
        kv = Math.atan2(kx, kz);
    let ut = { v: fra, d: langt },
        best = 1e9;
    for (let i = 0; i < 36; i++) {
        const v = fra + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (Math.PI / 18),
            sx = Math.sin(v),
            sz = Math.cos(v);
        let d = 0.6;
        for (; d < langt + 0.4; d += 0.3) {
            const x = j.x + sx * d,
                z = j.z + sz * d,
                p = { x, z };
            s.kolliderer(p, 0.45, j.y);
            if (Math.hypot(p.x - x, p.z - z) > 0.04) break;
            if (!s.hule && bakke(x, z) > j.y + 1) break;
            // Det som står løst på gulvet i ei hule, og er høyt nok til å dekke for deg.
            if (
                s.hule?.h.pynt.some(
                    (q) =>
                        (q.slag === 'fakkel' || (q.slag === 'sopp' && q.s > 1.1)) &&
                        Math.hypot(q.x - x, q.z - z) < 0.7
                )
            )
                break;
        }
        d = Math.min(langt, d - 0.4);
        // Helt inntil deg eller bak deg gjør ikke kista noe. Foran deg må den godt ut til siden.
        const bort = Math.abs(vinkel(v, kv)),
            dekker = kd > 0.4 && kd < langt + 1.5 ? klem((1.35 - bort) / 0.5, 0, 1) : 0,
            sum = Math.abs(vinkel(fra, v)) * 0.5 + (langt - d) * 2.2 + dekker * 9;
        if (sum < best) {
            best = sum;
            ut = { v, d: Math.max(1.9, d) };
        }
    }
    return ut;
};

export class Skattene {
    private s: Spill;
    private ko: Stund[] = [];
    private siden: (() => void)[] = [];
    private naa: Stund | null = null;
    private t = 0;
    private paa = false;
    private slapp = false;
    /** Veien fra eleven til kameraet, og hvor langt kameraet får gå unna. */
    private mot = 0;
    private langt = 3.4;
    private glans: Myk | null = null;
    private sjekk = 1;
    /** Hvor lenge du har fulgt hvert av de store trollene, og hvor sist du tok skade. */
    private fulgt = new Map<string, number>();
    private sistLiv = 0;
    constructor(s: Spill) {
        this.s = s;
        const n = fornySkatter(s.sp);
        if (n)
            s.tavle.si(
                n > 1
                    ? `Du har alt funnet ${n} ting til samlingen din`
                    : 'Du har alt funnet en ting til samlingen din',
                'nyhet'
            );
        pynt(s.jeg, s.sp.paa);
    }
    dispose() {
        this.glans?.dispose();
    }

    /* ---------- å få en ting ---------- */
    /** Gir tingen som hører til et sted. Svarer med om den var ny. */
    fra(fra: string, x: number, y: number, z: number, vent = 0.35) {
        const q = skattFra(fra);
        return !!q && this.gi(q.id, x, y, z, vent);
    }
    /** Tingen er din med en gang. Stunden kommer når du står trygt på bakken. */
    gi(id: string, x: number, y: number, z: number, vent = 0.35) {
        const { s } = this,
            q = gi(s.sp, id);
        if (!q) return false;
        this.ko.push({ q, x, y, z, vent });
        // Tingen bygges mens lokket går opp, så ingenting hakker når den stiger fram.
        this.s.folk.stas.forbered(q);
        s.lagre?.();
        s.nett?.lagre();
        return true;
    }
    /** Foran føttene dine, når tingen ikke kommer fra en kiste. */
    her(fra: string, vent = 0.35) {
        const j = this.s.jeg;
        return this.fra(fra, j.x + Math.sin(j.r) * 1.1, j.y, j.z + Math.cos(j.r) * 1.1, vent);
    }
    /** En stund er i gang, eller rett rundt hjørnet. */
    get opptatt() {
        return !!this.naa || this.ko.length > 0;
    }
    /** Beskjeder som ellers ville lagt seg oppå tingen, kommer når stunden er over. */
    etterpaa(f: () => void) {
        if (this.opptatt) this.siden.push(f);
        else f();
    }
    /** Eleven står stille og blir sett på. Ingen kan skade deg imens. */
    get fanger() {
        return !!this.naa;
    }
    private kanStarte(vent: number) {
        const { s } = this;
        return (
            // Reiser en gård seg foran øynene dine, får den være ferdig først.
            !s.kamera.flyr &&
            !s.gardene.feirer &&
            !s.feiring.naa &&
            // Midt i en kamp venter stunden, men ikke for alltid.
            (s.fiender.fare < 0.35 || vent < -12) &&
            s.nede <= 0 &&
            s.kropp.modus === 'gaa' &&
            !s.tavle.s.vindu &&
            !s.tavle.s.flyr &&
            // Står det noe stort på skjermen, leses det først.
            ((!s.tavle.s.niva && !s.tavle.s.sted) || vent < -6) &&
            !s.bygging.valgt &&
            !s.funn.rir
        );
    }
    private start(n: Stund) {
        const { s } = this,
            j = s.jeg,
            c = s.kamera.c.position;
        this.naa = n;
        this.t = 0;
        this.paa = false;
        this.slapp = Math.hypot(s.styring.gaa.x, s.styring.gaa.y) < 0.2;
        this.langt = klem(
            Math.hypot(c.x - j.x, c.z - j.z),
            2.6,
            s.kamera.c.aspect < 1.1 ? 4.7 : 3.5
        );
        const side = fritt(s, n, Math.atan2(c.x - j.x, c.z - j.z), this.langt);
        this.mot = side.v;
        this.langt = side.d;
        s.kropp.stopp();
        // Følget går til side, så det ikke svever foran ansiktet ditt.
        j.alene = true;
        // Vennen din står ofte rett foran deg ved kista. Da er hen ute av bildet så lenge det varer.
        s.folk.skjul = (f) => {
            if (f === j) return false;
            const dx = f.x - j.x,
                dz = f.z - j.z,
                fram = dx * Math.sin(this.mot) + dz * Math.cos(this.mot);
            return (
                fram > -0.5 &&
                fram < this.langt + 1.2 &&
                Math.abs(dx * Math.cos(this.mot) - dz * Math.sin(this.mot)) < 1.3
            );
        };
        lyd('kiste');
    }
    /** Eleven vil videre: tingen kommer på med en gang, eller så er stunden over. */
    videre() {
        if (this.t < HOPP) return;
        this.t = Math.max(this.t, this.paa ? SLUTT - 0.45 : PAA);
    }
    private steget(dt: number) {
        const { s, naa } = this,
            j = s.jeg;
        if (!naa) return;
        const { q } = naa,
            for_ = this.t,
            t = (this.t += dt),
            forbi = (n: number) => for_ < n && t >= n,
            farge = SJELDENFARGE[q.sjelden];
        s.usaarbar = Math.max(s.usaarbar, 0.4);
        const gaar = Math.hypot(s.styring.gaa.x, s.styring.gaa.y);
        if (gaar < 0.2) this.slapp = true;
        else if (gaar > 0.6 && (this.slapp || t > PAA + 0.6)) this.videre();
        j.fart = 0;
        j.kvetsj *= Math.exp(-9 * dt);
        j.loft = jevn(klem((t - STIGER) / 0.4, 0, 1), 0, 1) * (1 - klem((t - PAA) / 0.22, 0, 1));
        // Først ser figuren på det som kommer opp av kista. Så snur den seg og viser det til deg.
        // Det som sitter på ryggen, viser den fram med en runde.
        const siden = t - PAA,
            snurr = BAK.has(q.spor) ? jevn(klem((siden - 0.15) / 1.25, 0, 1), 0, 1) : 0,
            vil =
                t < STIGER - 0.1
                    ? Math.atan2(naa.x - j.x, naa.z - j.z)
                    : this.mot + 0.12 + snurr * Math.PI * 2;
        j.r += vinkel(j.r, vil) * Math.min(1, dt * (t < STIGER ? 16 : 11));
        j.vilR = j.r;
        // Vingen må ut i lufta for å vises.
        j.svever = q.spor === 'vinge' && siden > 0.1 && siden < 1.35 ? 1 : 0;
        if (forbi(0.12)) lyd('fro', 0.8);
        // Mens stunden dekker for det, stiller det vanlige kameraet seg på samme side. Da slipper det å
        // svinge tilbake etterpå.
        if (forbi(1.1)) s.kamera.vend = this.mot + Math.PI;
        if (forbi(LOFTET)) {
            lyd(q.sjelden > 1 ? 'seier' : 'skatt');
            s.tavle.sett({
                skatt: {
                    id: q.id,
                    navn: q.navn,
                    // Uten vinge er dette bare stoff til en, så ingen tror de kan fly nå.
                    om:
                        q.spor === 'vinge' && !s.sp.gjort.vinge
                            ? 'Stoff til en glidevinge. Den passer når du har en.'
                            : q.om,
                    spor: q.spor,
                    sjelden: q.sjelden,
                    farge,
                    nr: antallSkatter(s.sp),
                    av: SKATTER.length,
                },
            });
            s.effekter.sprut(j.x, j.y + 2.2, j.z, 30, [farge, '#ffffff', '#ffe9a8'], {
                fart: 4.5,
                opp: 4,
                s: 0.12,
                liv: 1.2,
                g: 5,
                glo: true,
            });
        }
        if (forbi(PAA)) {
            this.paa = true;
            this.taPaa(q.id);
            if (q.spor === 'folge') j.alene = false;
            lyd(q.spor === 'hilsen' ? 'lur' : 'plukk', 1, 8);
            s.effekter.sprut(j.x, j.y + 1.2, j.z, 26, [farge, '#ffffff'], {
                fart: 5,
                opp: 3,
                s: 0.15,
                liv: 0.7,
                g: 6,
                glo: true,
            });
        }
        if (t >= SLUTT) {
            this.naa = null;
            s.folk.skjul = null;
            j.alene = false;
            j.loft = 0;
            j.svever = 0;
            s.tavle.sett({ skatt: null });
            s.usaarbar = Math.max(s.usaarbar, 1.2);
            if (q.spor === 'bygg')
                this.etterpaa(() => s.tavle.si(`${q.navn}: bygg den hjemme, under «Ute».`, 'god'));
            if (!this.ko.length) for (const f of this.siden.splice(0)) f();
        }
    }
    steg(dt: number) {
        if (this.naa) return this.steget(dt);
        const n = this.ko[0];
        if (n) {
            // Står du midt i et hopp eller en kamp med døden, venter stunden til du er trygg.
            const klar = this.s.folk.stas.forbered(n.q);
            if ((n.vent -= dt) < 0 && (klar || n.vent < -2) && this.kanStarte(n.vent))
                this.start(this.ko.shift()!);
        } else if ((this.sjekk -= dt) < 0) {
            this.sjekk = 0.5;
            this.sePaa();
        }
    }
    /** Ting du får for noe du har gjort, ikke for ei kiste du har åpnet. */
    private sePaa() {
        const { s } = this,
            g = s.sp.gjort;
        if (s.nede > 0 || s.hule) return;
        if ((g.topp ?? 0) >= 5) this.her('topper');
        if ((g.lysfro ?? 0) >= 10) this.her('lysfro');
        if (g.tattsted) this.her('tattsted');
        if (g.hjortedag) this.her('hjort');
        // Hele rekka hos en mester er klar.
        for (const m of MESTRENE) if (g[FERDIGMERKE(m)]) this.her(FERDIGMERKE(m));
        const n = antallSkatter(s.sp);
        for (const k of [8, 20, 40]) if (n >= k) this.her(`samling${k}`);
        // De store som går rundt i landet: hold følge uten å bli tråkket på.
        const skadd = s.sp.liv < this.sistLiv - 1;
        this.sistLiv = s.sp.liv;
        for (const q of s.villmark.kjemper.liste) {
            const { id } = q.k;
            if (!q.vis) continue;
            const d = s.villmark.kjemper.avstand(q);
            if (id === 'orm' && d < 24) this.her('orm');
            if (id === 'rise' && d < 15 && s.villmark.kjemper.sett < 0.4) this.her('rise');
            if (id !== 'troll1' && id !== 'troll2') continue;
            const n = d < 42 && !skadd ? (this.fulgt.get(id) ?? 0) + 0.5 : 0;
            this.fulgt.set(id, n);
            if (n >= 14) this.her(id === 'troll1' ? 'skogkall' : 'fjellmor');
        }
    }

    /* ---------- det du ser ---------- */
    /** Går inn på figuren etter at det vanlige kameraet har stilt seg. */
    kamera() {
        const { s, naa, t } = this;
        if (!naa) return;
        const j = s.jeg,
            c = s.kamera.c,
            e =
                jevn(klem(t / 0.95, 0, 1), 0, 1) *
                (1 - jevn(klem((t - SLUTT + 0.6) / 0.6, 0, 1), 0, 1)),
            hoyt = c.aspect < 1.1,
            // Lange ting over en høy hatt trenger mer plass i bildet.
            hoy =
                (j.stas.hatt || ['vaapen', 'kappe'].includes(naa.q.spor)
                    ? 1
                    : naa.q.spor === 'hatt'
                      ? 0.5
                      : 0) *
                jevn(klem((t - STIGER) / 0.5, 0, 1), 0, 1) *
                (1 - jevn(klem((t - PAA) / 0.6, 0, 1), 0, 1)),
            // Kameraet går sakte nærmere mens tingen er i lufta, og litt bakover når vingen slås ut.
            d =
                this.langt +
                (naa.q.spor === 'vinge' ? 1.5 * jevn(klem((t - PAA + 0.3) / 0.5, 0, 1), 0, 1) : 0) +
                hoy * 1.1 -
                0.35 * klem((t - LOFTET) / 1.4, 0, 1),
            // Rundt eleven, aldri rett gjennom.
            fra = Math.atan2(c.position.x - j.x, c.position.z - j.z),
            v = fra + vinkel(fra, this.mot) * e,
            l = bland(Math.hypot(c.position.x - j.x, c.position.z - j.z), d, e),
            x = j.x + Math.sin(v) * l,
            z = j.z + Math.cos(v) * l,
            // Navnet på tingen står nederst, så figuren ligger litt over midten.
            topp =
                bland(1.22, 0.86, jevn(klem((t - PAA) / 0.7, 0, 1), 0, 1)) -
                (hoyt ? 0.2 : 0) +
                hoy * 0.42;
        // Punktet kameraet så på fra før, målt fra eleven, blir med rundt.
        c.getWorldDirection(P).multiplyScalar(c.position.distanceTo(F.set(j.x, j.y + 1, j.z)));
        F.set(c.position.x + P.x - j.x, c.position.y + P.y, c.position.z + P.z - j.z);
        const dreid = v - fra,
            cs = Math.cos(dreid),
            sn = Math.sin(dreid),
            hoyde = Math.max(j.y + 1.25, s.hule ? -1e3 : bakke(x, z) + 0.45);
        c.position.set(x, bland(c.position.y, hoyde, e), z);
        P.set(
            j.x + (F.x * cs + F.z * sn) * (1 - e),
            bland(F.y, j.y + topp, e),
            j.z + (F.z * cs - F.x * sn) * (1 - e)
        );
        M.lookAt(c.position, P, OPP);
        c.quaternion.setFromRotationMatrix(M);
        c.updateMatrixWorld();
        s.kamera.bilde();
    }
    /** Tingen i lufta, og lyset rundt den. Kalles mens figurene tegnes. */
    tegn() {
        const { s, naa, t } = this;
        if (!naa) return void (this.glans && (this.glans.m.visible = false));
        const j = s.jeg,
            farge = SJELDENFARGE[naa.q.sjelden],
            u = klem(t / STIGER, 0, 1),
            opp = 1 - (1 - u) ** 3,
            til = jevn(klem((t - STIGER) / (LOFTET - STIGER), 0, 1), 0, 1),
            ned = klem((t - PAA + 0.16) / 0.16, 0, 1),
            hoyde = j.y + (s.jeg.stas.hatt ? 2.5 : 2.28) + Math.sin(t * 2.4) * 0.03 * til,
            x = bland(naa.x, j.x, til),
            z = bland(naa.z, j.z, til),
            y = bland(bland(naa.y + 0.35, naa.y + 2.1, opp), hoyde, til) - ned * 0.7,
            sprett = 1 + Math.sin(klem((t - LOFTET) / 0.3, 0, 1) * Math.PI) * 0.16,
            str = (0.25 + 0.75 * opp) * sprett * (1 - ned * 0.85),
            g = (this.glans ??= new Myk(s.scene, 24, { lys: true, kant: 0 }));
        if (ned < 1)
            // Den snurrer fort opp av kista, og roer seg når du holder den.
            s.folk.stas.utstilt(
                naa.q,
                x,
                y,
                z,
                this.mot + (1 - opp) * 9 + til * Math.sin(t * 1.5) * 0.45,
                str,
                t
            );
        g.tom();
        const lys = 1 - ned,
            inn = klem(t / 0.25, 0, 1) * lys;
        // Lyset som kommer opp av kista.
        const kista = inn * (1 - til);
        g.legg(naa.x, naa.y + 1.3, naa.z, 0.62, farge, 0.5 * kista, { glo: 1, lang: 4.2 });
        g.legg(naa.x, naa.y + 1.1, naa.z, 0.28, '#ffffff', 0.45 * kista, { glo: 1, lang: 6 });
        g.legg(naa.x, naa.y + 0.4, naa.z, 1.3, farge, 0.5 * kista, { glo: 1, lang: 0.4 });
        // Stråler som går sakte rundt bak tingen.
        for (let i = 0; i < 7; i++)
            g.legg(x, y, z, 0.13 + (i % 3) * 0.05, farge, 0.2 * inn * (0.4 + 0.6 * til), {
                glo: 1,
                r: (i / 7) * Math.PI + t * 0.35,
                lang: 11 + (i % 2) * 5,
            });
        g.legg(x, y, z, 1.25, farge, 0.42 * inn, { glo: 1 });
        const blaff = 1 - klem((t - PAA) / 0.35, 0, 1);
        if (t > PAA) g.legg(j.x, j.y + 1.2, j.z, 2.6 - blaff, '#ffffff', blaff * 0.5, { glo: 1 });
        g.ferdig();
    }

    /* ---------- boka ---------- */
    /** Alt som finnes, i rekkefølge, med `har`, `paa` og `ny`. */
    get bok() {
        return boka(this.s.sp);
    }
    get antall() {
        return antallSkatter(this.s.sp);
    }
    get nye() {
        return SKATTER.filter((q) => erNy(this.s.sp, q.id)).length;
    }
    eier(id: string) {
        return har(this.s.sp, id);
    }
    taPaa(id: string) {
        const q = skatt(id);
        if (!q || !taPaa(this.s.sp, id)) return false;
        this.kledd();
        return true;
    }
    taAv(spor: PaaSpor) {
        taAv(this.s.sp, spor);
        this.kledd();
    }
    /** Hjelmen fra smia kan gjemmes, så håret synes. Den stopper like mye. */
    get hjelmGjemt() {
        return !!lesPaa(this.s.sp.paa).bar;
    }
    gjemHjelm() {
        const { sp } = this.s,
            p = lesPaa(sp.paa);
        sp.paa = pakkPaa({ ...p, bar: p.bar ? 0 : 1 });
        this.kledd();
    }
    /** Eleven har sett på tingen i boka, så den er ikke ny lenger. */
    sett(id: string) {
        merkSett(this.s.sp, id);
        this.s.tavle.endret();
    }
    /** Eleven valgte klær i speilet. Kappa derfra legger bort den fra samlingen. */
    speilet() {
        const { sp } = this.s;
        if (lesUtseende(sp.utseende)?.kappe) sp.paa = pakkPaa({ ...lesPaa(sp.paa), kappe: 0 });
        this.kledd();
    }
    private kledd() {
        const { s } = this;
        kle(s.jeg, elevUtseende(s.sp.utseende));
        pynt(s.jeg, s.sp.paa);
        s.jeg.kvetsj = 0.34;
        s.tavle.endret();
        s.nett?.lagre();
    }
    /** Fargen på lyset du bærer med deg, eller null. */
    get lys() {
        return lysetDitt(this.s.sp.paa);
    }
}
