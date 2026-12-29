// Falk på Utkikken. Han bygger vinger, og flyr selv en runde nå og da, så du ser det fra byen. Kommer du opp dit
// første gang, seiler han inn over hodet ditt og lander. Så bygger dere din vinge sammen, del for del, og til slutt
// hopper han foran deg ned gjennom ringene. Reglene står i regler/vinge.ts, verkstedet i scene/falk.ts.

import * as T from 'three';
import { paaUtkikken } from '../apning';
import { lyd } from '../lyd';
import { UTKIKKEN, bakke, vannflate } from '../regler/kart';
import { gjor } from '../regler/spiller';
import { jevn, klem } from '../regler/tall';
import { VINGEN as VINGEN_FOLGES } from '../regler/prover';
import {
    DINPLASS,
    FALKPLASS,
    FJAER,
    ORNEREIR,
    RINGENE,
    VERKSTED,
    VINGEDELER,
    VINGEN,
    fjaerene,
    giFalk,
    iVerkstedet,
    kanBygge,
    kanGi,
    kanHoppe,
    langsVeien,
    medvindNed,
    paaVeien,
    reirIgjen,
    steget,
    type Vingedel,
} from '../regler/vinge';
import { drei, nyRolle, type Figur } from '../scene/figur';
import { Falkbygg, VERKSTEDLYKT } from '../scene/falk';
import { navngi } from '../scene/navnelapper';
import type { Bruk, Spill } from '../spill';

/** Runden han flyr: ut over stupet, rundt mot vest, og inn igjen med vinden i ryggen. */
const RUNDEN = new T.CatmullRomCurve3(
    (
        [
            [25.4, 66, 309],
            [25, 66, 300],
            [14, 63.5, 266],
            [-26, 60, 232],
            [-74, 61, 254],
            [-78, 68, 310],
            [-46, 76, 352],
            [2, 78, 366],
            [38, 74, 350],
            [32, 68.4, 334],
            [24, 66.1, 327],
        ] as [number, number, number][]
    ).map((p) => new T.Vector3(...p))
);
const RUNDT = RUNDEN.getLength(),
    FLYFART = 11.5,
    /** Så lenge går det mellom hver gang han flyr. */
    HVILE: [number, number] = [70, 150],
    /** Sekunder dere bygger. */
    BYGGETID = 6,
    /** Så lenge må du ha svevd før det teller som en flytur. */
    FLOYET = 2.5,
    P = new T.Vector3();
type Gjor =
    | { t: 'jobber' }
    /** Flyr runden. `s` er hvor langt han har kommet, i meter. */
    | { t: 'flyr'; s: number }
    | { t: 'bygger'; del: Vingedel; tid: number }
    /** Prøveturen: han venter på kanten, og ligger foran deg når du har hoppet. */
    | { t: 'prover'; ute: boolean; langt: number }
    /** Seiler fra et sted til et annet: til deg etter turen, og hjem igjen. */
    | { t: 'seiler'; fra: T.Vector3; til: T.Vector3; tid: number; hele: number; hjem: boolean }
    | { t: 'hos'; tid: number };

export class Falk {
    readonly f: Figur;
    private s: Spill;
    private bygg: Falkbygg;
    private gjor: Gjor = { t: 'jobber' };
    private neste = 25;
    private lykt = new T.Vector3();
    constructor(s: Spill) {
        this.s = s;
        this.bygg = new Falkbygg(s.ute);
        this.f = navngi(nyRolle('falk'), { id: 'falk', navn: 'Falk', rolle: 'Bygger vinger' });
        Object.assign(this.f, FALKPLASS, { y: bakke(FALKPLASS.x, FALKPLASS.z), r: -1.6 });
        for (const q of [VERKSTED, VINGEN]) s.natur.rydd(q.x, q.z, 4.6);
        for (const r of ORNEREIR) s.natur.rydd(r.x, r.z, 4);
        const p = iVerkstedet(VERKSTEDLYKT.x, VERKSTEDLYKT.z);
        this.lykt.set(p.x, bakke(VERKSTED.x, VERKSTED.z) + VERKSTEDLYKT.y, p.z);
        s.by.lykter.push(this.lykt);
        s.rydd.push(() => this.bygg.dispose());
    }
    /** Har du lånt vingen til prøveturen? */
    laaner = false;
    /** Den ringen du skal gjennom nå. */
    private ring = 0;
    private paaRad = 0;
    /** Sekunder du har svevd på denne turen. */
    private svevd = 0;
    medvind(fart: number) {
        return this.laaner ? medvindNed(this.s.jeg, fart) : null;
    }
    /** Hvor mange ringer du er forbi, av alle. */
    get ringer() {
        return [this.ring, RINGENE.length] as const;
    }
    /** Der pila skal peke: på ham, eller på ringen du skal gjennom. */
    get punkt() {
        const q = RINGENE[this.ring];
        if (this.laaner && q) return { x: q.x, y: q.y + 1, z: q.z };
        const { x, z } = FALKPLASS;
        return { x, z, y: bakke(x, z) + 3 };
    }

    /* ---------- det du kan gjøre ---------- */
    private avstand(p: { x: number; z: number } = this.f) {
        const j = this.s.jeg;
        return Math.hypot(p.x - j.x, p.z - j.z);
    }
    bruk(): Bruk {
        const { s, f } = this,
            { t } = this.gjor;
        if (s.hule || this.laaner || (t !== 'jobber' && t !== 'hos')) return null;
        const vedVingen = t === 'jobber' && s.jeg.y > 60 && this.avstand(VINGEN) < 4.4;
        if (this.avstand() > 3.9 && !vedVingen) return null;
        const d = steget(s.sp),
            del = kanBygge(s.sp);
        return {
            tekst: !d
                ? 'Snakk med Falk'
                : kanHoppe(s.sp)
                  ? 'Prøv vingen'
                  : del
                    ? `Bygg ${VINGEDELER[del].navn.toLowerCase()}`
                    : kanGi(s.sp).length
                      ? 'Gi til Falk'
                      : d === 'hils'
                        ? 'Snakk med Falk'
                        : 'Se på vingen',
            gjor: () => {
                s.vendMot(f);
                if (!d) return this.si(this.prat());
                if (d === 'hils') {
                    gjor(s.sp, 'mott:falk');
                    s.lagre?.();
                    s.tavle.endret();
                }
                s.vindu('falk');
            },
        };
    }
    private pratet = 0;
    private prat() {
        const l = [
            'Fin vind i dag!',
            'Hold godt i bøylen.',
            'Se på ørnene. De kan alt.',
            'Vingen din er finere enn min.',
        ];
        return l[this.pratet++ % l.length];
    }
    /** Pila skal vise deg til det dere mangler. */
    folg() {
        const { s } = this;
        s.sp.gjort.folger = VINGEN_FOLGES;
        s.samfunn.folgEventyret();
        s.vindu(null);
        s.tavle.endret();
    }
    /** Alt du har i sekken som han trenger. */
    gi() {
        const { s } = this,
            l = giFalk(s.sp);
        if (!l.length) return lyd('nei');
        lyd('hugg', 0.6);
        s.nett?.lagre();
        s.tavle.endret();
        if (kanBygge(s.sp)) lyd('fro');
    }
    /** Dere bygger delen sammen. Alt er betalt på forhånd, så turen din er trygg om du lukker spillet nå. */
    byggDel() {
        const { s } = this,
            del = kanBygge(s.sp);
        if (!del || this.gjor.t === 'bygger') return;
        s.vindu(null);
        s.funn.dyr.ri.av();
        this.gjor = { t: 'bygger', del, tid: 0 };
        // Du går bort til vingen, så du ser hva dere gjør.
        const { x, z } = DINPLASS;
        s.flyttTil(x, z, Math.atan2(FALKPLASS.x - x, FALKPLASS.z - z));
        this.settHjem();
    }
    /** Prøveturen begynner: du får vingen på ryggen, og Falk løper mot kanten. */
    prov() {
        const { s } = this;
        if (!kanHoppe(s.sp)) return lyd('nei');
        s.vindu(null);
        s.funn.dyr.ri.av();
        this.laaner = true;
        this.ring = this.paaRad = this.svevd = 0;
        this.gjor = { t: 'prover', ute: false, langt: 0 };
        this.settHjem();
        s.jeg.kvetsj = -0.14;
        lyd('puff', 0.9);
        this.si('Løp og hopp! Jeg er rett foran deg.', 4);
    }
    private settHjem() {
        Object.assign(this.f, FALKPLASS, {
            y: bakke(FALKPLASS.x, FALKPLASS.z),
            fart: 0,
            svever: 0,
            luft: 0,
        });
    }
    private boble: { x: number; y: number; z: number } | undefined;
    private si(tekst: string, sek = 3) {
        const { f } = this;
        this.boble = this.s.tall.vis(tekst, f.x, f.y + 2.4, f.z, 'tale', 1, sek);
    }

    /* ---------- hvert bilde ---------- */
    steg(dt: number) {
        const { s, f } = this;
        if (s.hule || s.nede > 0 || s.baatturen.paaSjoen) this.avbryt();
        if (s.hule) return;
        this.reirene();
        const d = this.avstand(VINGEN);
        // Langt borte står han og arbeider. Ingen ser det.
        if (d > 520 && !this.laaner && this.gjor.t !== 'hos') {
            if (this.gjor.t !== 'jobber') this.settHjem();
            this.gjor = { t: 'jobber' };
            return;
        }
        const g = this.gjor;
        if (g.t === 'jobber') this.jobb(d, dt);
        else if (g.t === 'flyr') this.fly(g, dt);
        else if (g.t === 'bygger') this.byggingen(g, dt);
        else if (g.t === 'prover') this.turen(g, dt);
        else if (g.t === 'seiler') this.seil(g, dt);
        else this.hosDeg(g, dt);
        if (this.boble) Object.assign(this.boble, { x: f.x, y: f.y + 2.4, z: f.z });
        if (this.laaner) this.ringen();
    }
    /** Du ble slått ut, gikk ned i en hule eller reiste. Vingen står på stativet igjen. */
    private avbryt() {
        if (!this.laaner && this.gjor.t !== 'bygger') return;
        this.laaner = false;
        this.gjor = { t: 'jobber' };
        this.settHjem();
    }
    private vink = 0;
    private hilste = -99;
    private jobb(d: number, dt: number) {
        const { s, f } = this,
            j = s.jeg,
            oppe = d < 34 && paaUtkikken(j);
        // Første gang du kommer opp, ser du ham fly før du ser ham stå.
        if (oppe && !s.sp.gjort['sett:falk'] && !s.tavle.s.vindu) {
            s.sp.gjort['sett:falk'] = 1;
            this.gjor = { t: 'flyr', s: RUNDT * 0.68 };
            lyd('puff', 0.7);
            return;
        }
        f.svever = f.luft = 0;
        // Han landet ved stien, og går tilbake til vingen.
        const hx = FALKPLASS.x - f.x,
            hz = FALKPLASS.z - f.z,
            hd = Math.hypot(hx, hz);
        if (hd > 0.25) {
            const l = Math.min(hd, dt * 2.6),
                x = f.x + (hx / hd) * l,
                z = f.z + (hz / hd) * l;
            return this.settPaa({ x, y: s.gulv(x, z), z }, dt, false);
        }
        f.y = s.gulv(f.x, f.z);
        f.fart = 0;
        const ser = d < 13 && Math.abs(j.y - f.y) < 4;
        f.vilR = ser
            ? Math.atan2(j.x - f.x, j.z - f.z)
            : Math.atan2(VINGEN.x - f.x, VINGEN.z - f.z);
        if (ser && s.naa - this.hilste > 60) {
            this.hilste = s.naa;
            this.vink = 2.4;
        }
        this.vink -= dt;
        f.gjor = this.vink > 0 ? 'vinke' : null;
        drei(f, dt, 5);
        // Så tar han en runde, når du er et sted der du kan se det, og ikke skal snakke med ham.
        this.neste -= dt;
        if (this.neste > 0) return;
        this.neste = HVILE[0] + s.rgn() * (HVILE[1] - HVILE[0]);
        if (d > 14 && d < 420) this.gjor = { t: 'flyr', s: 0 };
    }
    private fly(g: Extract<Gjor, { t: 'flyr' }>, dt: number) {
        const { s, f } = this;
        // Et par skritt med løp først, og et par når han lander.
        const paaBakken = g.s < 9 || g.s > RUNDT - 7;
        g.s += dt * (paaBakken ? 5.5 : FLYFART);
        if (g.s >= RUNDT) {
            this.gjor = { t: 'jobber' };
            this.neste = HVILE[0] + s.rgn() * (HVILE[1] - HVILE[0]);
            this.settHjem();
            Object.assign(f, { x: RUNDEN.points.at(-1)!.x, z: RUNDEN.points.at(-1)!.z });
            if (!s.sp.gjort['mott:falk'] && this.avstand() < 30) this.si('Hei! Så du det?', 3.2);
            return;
        }
        RUNDEN.getPointAt(g.s / RUNDT, P);
        this.settPaa(P, dt, !paaBakken);
        if (paaBakken) f.y = bakke(f.x, f.z);
    }
    /** Flytter ham til et punkt, og snur ham den veien han kom. */
    private settPaa(p: { x: number; y: number; z: number }, dt: number, svever: boolean) {
        const { f } = this,
            dx = p.x - f.x,
            dz = p.z - f.z,
            l = Math.hypot(dx, dz);
        if (l > 0.001) f.vilR = Math.atan2(dx, dz);
        f.vy = klem((p.y - f.y) / Math.max(dt, 0.001), -8, 8);
        Object.assign(f, { x: p.x, y: p.y, z: p.z });
        f.fart = svever ? 0 : klem(l / Math.max(dt, 0.001) / 6, 0, 1);
        f.fase += svever ? 0 : l * 1.7;
        f.svever += ((svever ? 1 : 0) - f.svever) * Math.min(1, dt * 7);
        f.gjor = null;
        drei(f, dt, svever ? 3.5 : 9);
    }
    private byggingen(g: Extract<Gjor, { t: 'bygger' }>, dt: number) {
        const { s, f } = this,
            j = s.jeg,
            for_ = g.tid,
            staar = s.farten < 0.5 && this.avstand(VINGEN) < 5;
        g.tid += dt;
        f.gjor = 'hamre';
        f.vilR = Math.atan2(VINGEN.x - f.x, VINGEN.z - f.z);
        drei(f, dt, 6);
        if (staar) {
            j.holder = 'hammer';
            j.gjor = 'hamre';
            j.vilR = Math.atan2(VINGEN.x - j.x, VINGEN.z - j.z);
        } else if (j.gjor === 'hamre') j.gjor = null;
        // Slagene kommer annenhver gang, og flisene spretter.
        if (Math.floor(g.tid / 0.42) !== Math.floor(for_ / 0.42)) {
            const a = (Math.floor(g.tid / 0.42) % 2 ? 1 : -1) * (0.4 + s.rgn() * 1.2);
            lyd(g.del === 'ramma' ? 'hugg' : 'puff', 0.45);
            s.effekter.sprut(
                VINGEN.x,
                bakke(VINGEN.x, VINGEN.z) + 1.35,
                VINGEN.z + a,
                5,
                g.del === 'ramma' ? ['#e0b98a', '#a8744a'] : ['#ffffff', '#ffe9a8'],
                { fart: 1.8, opp: 2.6, s: 0.09, liv: 0.7, g: 8 }
            );
        }
        if (g.tid < BYGGETID) return;
        if (j.gjor === 'hamre') j.gjor = null;
        f.gjor = null;
        gjor(s.sp, `vinge:${g.del}`);
        this.gjor = { t: 'jobber' };
        this.neste = 40;
        lyd('seier', 0.9);
        s.kamera.stot(0.12);
        for (const z of [-1.6, 0, 1.6])
            s.effekter.sprut(
                VINGEN.x,
                bakke(VINGEN.x, VINGEN.z) + 1.5,
                VINGEN.z + z,
                14,
                ['#ffcf4a', '#fff2b0', '#8fe0ff'],
                { fart: 3.4, opp: 6, s: 0.14, liv: 1.3, g: 8, glo: true }
            );
        const q = VINGEDELER[g.del],
            videre = {
                ramma: 'Nå trenger den en duk',
                duken: 'Nå trenger den tre ørnefjær',
                fjaer: 'Nå er den klar til å fly',
            }[g.del];
        s.tavle.nyttSted(
            `${q.navn} er ferdig`.replace('Fjærene er', 'Fjærene sitter'),
            videre,
            'vinge'
        );
        s.gaXp('snekre', 60);
        s.lagre?.();
        s.tavle.endret();
    }

    /* ---------- prøveturen ---------- */
    private turen(g: Extract<Gjor, { t: 'prover' }>, dt: number) {
        const { s, f } = this,
            j = s.jeg,
            { modus } = s.kropp;
        if (!g.ute) {
            // Han løper til kanten og vinker på deg.
            const kant = { x: 27.6, z: 306.6 },
                d = Math.hypot(kant.x - f.x, kant.z - f.z);
            if (d > 0.3) {
                const l = Math.min(d, dt * 6.2),
                    x = f.x + ((kant.x - f.x) / d) * l,
                    z = f.z + ((kant.z - f.z) / d) * l;
                this.settPaa({ x, y: bakke(x, z), z }, dt, false);
            } else {
                f.fart = 0;
                f.gjor = 'vinke';
                f.vilR = Math.atan2(j.x - f.x, j.z - f.z);
                drei(f, dt, 6);
            }
            // Løper du utfor uten å hoppe, gjør du det likevel. Ingen skal skli ned stupet på rumpa.
            if (modus === 'gaa' && j.z < 305 && bakke(j.x, j.z) < UTKIKKEN.topp - 1.2)
                s.kropp.hopp();
            if (j.z < 305 && (modus === 'sveve' || modus === 'luft')) {
                g.ute = true;
                g.langt = 0.02;
                lyd('puff', 0.6);
            } else if (!paaUtkikken(j)) {
                // Du gikk ned igjen. Vingen henger der til neste gang.
                this.avbryt();
                s.tavle.si('Vingen venter på deg hos Falk.');
            }
            return;
        }
        if (modus === 'sveve') this.svevd += dt;
        // Han ligger femten meter foran deg, litt til venstre. Er han for nær, flyr han fortere.
        const vil = Math.min(1, langsVeien(j.x, j.z) + 0.085);
        g.langt += klem(vil - g.langt, -0.01, 0.2) * Math.min(1, dt * 1.6);
        const p = paaVeien(g.langt);
        this.settPaa(
            {
                x: p.x + Math.cos(p.r) * 2.6,
                y: p.y + 0.6 + Math.sin(s.naa * 1.3) * 0.3,
                z: p.z - Math.sin(p.r) * 2.6,
            },
            dt,
            true
        );
        if (modus !== 'gaa' && modus !== 'svom') return;
        // Oppe på en hylle i stupet hopper du bare en gang til.
        if (this.svevd < FLOYET) {
            if (paaUtkikken(j)) return;
            this.avbryt();
            return s.tavle.si('Den slo ikke ut. Prøv en gang til hos Falk.');
        }
        this.landet();
    }
    /** Du er nede. Vingen er din, og Falk lander ved siden av deg. */
    private landet() {
        const { s } = this,
            j = s.jeg;
        this.laaner = false;
        gjor(s.sp, 'vinge');
        s.sp.gjort.landet ??= 1;
        s.nett?.lagre();
        lyd('seier', 1);
        s.kamera.stot(0.15);
        for (let i = 0; i < 3; i++)
            s.effekter.sprut(
                j.x,
                j.y + 1 + i * 0.5,
                j.z,
                18,
                ['#ffcf4a', '#fff2b0', '#ff9fb0', '#8fe0ff'],
                { fart: 5, opp: 9, s: 0.17, liv: 1.5, g: 9, glo: true }
            );
        s.gaXp('klatre', 100);
        s.tavle.nyttSted('Glidevingen er din', 'Hopp fra noe høyt, og hopp en gang til', 'vinge');
        s.tavle.endret();
        // Et tørt sted like ved deg.
        let til = { x: j.x + 2.6, z: j.z };
        for (let k = 0; k < 8; k++) {
            const a = j.r + 0.8 + k * 0.785,
                p = { x: j.x + Math.sin(a) * 2.8, z: j.z + Math.cos(a) * 2.8 };
            if (vannflate(p.x, p.z) > bakke(p.x, p.z) - 0.1) continue;
            til = p;
            break;
        }
        this.seilTil(new T.Vector3(til.x, s.gulv(til.x, til.z), til.z), false);
    }
    private seilTil(til: T.Vector3, hjem: boolean) {
        const { f } = this,
            fra = new T.Vector3(f.x, f.y, f.z);
        this.gjor = {
            t: 'seiler',
            fra,
            til,
            tid: 0,
            hele: Math.max(1.6, fra.distanceTo(til) / (hjem ? 15 : 10)),
            hjem,
        };
    }
    private seil(g: Extract<Gjor, { t: 'seiler' }>, dt: number) {
        g.tid += dt;
        const t = klem(g.tid / g.hele, 0, 1),
            u = g.hjem ? jevn(t, 0, 1) : 1 - (1 - t) ** 1.6;
        P.lerpVectors(g.fra, g.til, u);
        // På vei hjem løfter vinden ham først.
        if (g.hjem)
            P.y = Math.max(
                P.y + Math.sin(t * Math.PI) * 16,
                bakke(P.x, P.z) + 9 * Math.sin(t * Math.PI)
            );
        this.settPaa(P, dt, t < 0.96);
        if (t < 1) return;
        this.f.svever = 0;
        if (g.hjem) {
            this.gjor = { t: 'jobber' };
            return this.settHjem();
        }
        this.gjor = { t: 'hos', tid: 0 };
        this.s.stov(this.f.x, this.f.y, this.f.z, 6);
        this.si('Du fløy! Vingen er din.', 4);
    }
    private hosDeg(g: Extract<Gjor, { t: 'hos' }>, dt: number) {
        const { s, f } = this,
            j = s.jeg;
        g.tid += dt;
        if (g.tid > 4.4 && g.tid - dt <= 4.4) this.si('Nå ser du vinden også. Bruk den!', 3.6);
        f.y = s.gulv(f.x, f.z);
        f.svever = f.fart = 0;
        f.vilR = Math.atan2(j.x - f.x, j.z - f.z);
        f.gjor = g.tid < 3.4 ? 'juble' : null;
        if (g.tid < 2.4 && s.farten < 0.4) j.gjor = 'juble';
        else if (j.gjor === 'juble') j.gjor = null;
        drei(f, dt, 6);
        if (g.tid < 9 && this.avstand() < 26) return;
        if (j.gjor === 'juble') j.gjor = null;
        this.si('Vi ses på Utkikken!', 2.6);
        lyd('puff', 0.6);
        this.seilTil(
            new T.Vector3(FALKPLASS.x, bakke(FALKPLASS.x, FALKPLASS.z), FALKPLASS.z),
            true
        );
    }
    /** Lysringene. Mister du en, er det bare å ta den neste. */
    private ringen() {
        const { s } = this,
            j = s.jeg;
        for (let i = this.ring; i < Math.min(RINGENE.length, this.ring + 3); i++) {
            const q = RINGENE[i];
            if (Math.hypot(q.x - j.x, q.y - j.y - 1, q.z - j.z) > 4.2) continue;
            this.ring = i + 1;
            this.paaRad++;
            lyd('ring', 0.8, this.paaRad);
            s.effekter.sprut(q.x, q.y, q.z, 18, ['#ffe27a', '#ffffff', '#ffb35c'], {
                fart: 6,
                opp: 3,
                s: 0.16,
                g: 2,
                liv: 0.9,
                glo: true,
            });
            s.kropp.skyv(1.35);
            s.gaXpStille('klatre', 6);
            return;
        }
        // Fløy du forbi, er det den neste som lyser.
        const her = langsVeien(j.x, j.z) * 90;
        while (this.ring < RINGENE.length && her > this.ring * 10 + 16) this.ring++;
    }

    /* ---------- ørnereirene ---------- */
    private reirene() {
        const { s } = this,
            j = s.jeg;
        for (const r of ORNEREIR) {
            if (Math.hypot(r.x - j.x, r.z - j.z) > 2.1) continue;
            if (s.sp.gjort[`fjaer:${r.id}`] || Math.abs(bakke(r.x, r.z) - j.y) > 3) continue;
            s.sp.gjort[`fjaer:${r.id}`] = 1;
            const n = Math.min(FJAER, fjaerene(s.sp)),
                y = bakke(r.x, r.z) + 0.9;
            s.effekter.sprut(r.x, y, r.z, 26, ['#ffffff', '#ffe9a8', '#8fe0ff'], {
                fart: 3.6,
                opp: 6,
                s: 0.15,
                liv: 1.4,
                g: 6,
                glo: true,
            });
            lyd('fro');
            s.gaXp('klatre', 30);
            const g = s.sp.gjort;
            s.tavle.nyttSted(
                'Ei ørnefjær',
                g.vinge
                    ? 'Den er for fin til å la ligge'
                    : g['mott:falk']
                      ? `Du har ${n} av ${FJAER} til vingen`
                      : 'Falk på Utkikken vil se denne',
                'vinge'
            );
            s.lagre?.();
            s.tavle.endret();
        }
    }
    /** Det nærmeste reiret du ikke har vært ved. */
    get reiret() {
        const j = this.s.jeg,
            [r] = reirIgjen(this.s.sp).sort(
                (a, b) => Math.hypot(a.x - j.x, a.z - j.z) - Math.hypot(b.x - j.x, b.z - j.z)
            );
        return r ? { x: r.x, z: r.z, y: bakke(r.x, r.z) + 3.4 } : null;
    }
    tegn() {
        const { s } = this,
            g = this.gjor,
            { gjort } = s.sp,
            d = this.avstand(VINGEN),
            steg = steget(s.sp),
            del = steg && steg in VINGEDELER ? (steg as Vingedel) : null;
        // Når din er ferdig, henger den på ryggen din. Da står hans egen på stativet.
        this.bygg.vingen(
            gjort.vinge ? { 'vinge:ramma': 1, 'vinge:duken': 1, 'vinge:fjaer': 1 } : gjort,
            d,
            g.t === 'bygger' ? g.del : del,
            g.t === 'bygger' ? klem(g.tid / BYGGETID, 0.01, 1) : 0,
            this.laaner || (!!gjort.vinge && g.t !== 'jobber'),
            gjort.vinge ? (this.f.f.kappe ?? this.f.f.kjole) : (s.jeg.f.kappe ?? s.jeg.f.kjole)
        );
        this.bygg.ringene(this.laaner ? this.ring : -1);
        this.bygg.reirene(s.jeg.x, s.jeg.z, s.kamera.c.position, (id) => !!gjort[`fjaer:${id}`]);
        if (this.avstand() < 430) s.folk.tegn(this.f);
    }
}
