// Turen fra øya til fastlandet, og tilbake igjen for den som vil se øya si en gang til.
//
// Øya kaller `start()` når eleven går om bord i den ferdige båten. Da skjer dette:
//   ut     båten glir fra land, og kameraet ser deg og øya som blir liten
//   skodde tåka blir tett. Mens ingen ser noe, flyttes du til elva ved byen, og landet bygges litt om gangen
//   inn    tåka letter: fjellene, byen, røyken og en kjempe langt borte. Så opp elva og inn til brygga
//   land   du hopper i land, og resten av skjermen kommer
// Et trykk etter et par sekunder går rett til tåka og videre til brygga.
//
// Båten finnes bare hos deg. De andre på øya ser at du blir borte, og de på brygga ser at du kommer.

import * as T from 'three';
import { lyd } from '../lyd';
import { bakke, linjene, vannflate } from '../regler/kart';
import { BRYGGA, OYA, OYSTED } from '../regler/oya';
import { gjor } from '../regler/spiller';
import { bland, jevn, klem, vinkel } from '../regler/tall';
import { Baat, SETE } from '../scene/baat';
import { Brygge, KANT, KAPTEIN, LIGGER, PLASS } from '../scene/brygga';
import { drei, nyRolle, type Figur } from '../scene/figur';
import { navngi } from '../scene/navnelapper';
import type { Bruk, Spill } from '../spill';
import { villyd } from '../villyd';

type Sted = { x: number; z: number; r: number };
type Tur = {
    til: 'land' | 'oya';
    fase: 'ut' | 'skodde' | 'inn' | 'land';
    /** Sekunder i denne delen av turen, og i hele. */
    t: number;
    alt: number;
    vei: T.CatmullRomCurve3;
    lengde: number;
    /** Hvor langt på veien båten er. */
    s: number;
    /** Eleven vil hoppe over resten. */
    hopp: boolean;
    klar: boolean;
    sagt: number;
};
/** Det kameraet gjør: hvor det er sett fra båten (mot babord, opp, framover), og hvor det ser. */
type Nokkel = [
    naar: number,
    x: number,
    y: number,
    z: number,
    mx: number,
    my: number,
    mz: number,
    /** 0-1: hvor mye det ser mot landet i stedet for båten. */
    land: number,
];
// prettier-ignore
const UTE: Nokkel[] = [
    [0, 3.4, 1.9, 5.6, 0, 1.05, 1, 0],
    [0.3, 4.6, 2.3, 6.2, 0, 1.2, -1, 0],
    [0.62, 7.4, 3.4, 0.5, 0, 1.6, 0.6, 0],
    [1, 3.6, 3, -8, 0, 1.7, 4, 0],
];
// prettier-ignore
const INN: Nokkel[] = [
    [0, 2.9, 2.9, -7.6, 0, 1.8, 5, 0],
    [0.1, 3.2, 4, -10, -0.5, 2.3, 7, 0.1],
    [0.27, 7, 26, -30, -2, 3, 10, 0.5],
    [0.46, 13, 47, -50, -3, 3, 12, 0.74],
    [0.64, 10, 33, -36, -3, 2.4, 8, 0.6],
    [0.86, 5.4, 7.6, -14, -2, 1.4, 3, 0.16],
    [1, 8.4, 4, -5.4, -2.6, 1.3, 1.4, 0],
];
const FART = 9,
    BREMS = 1.05,
    /** Så mange sekunder før et trykk hopper over resten. */
    VENT = 2.2,
    /** Tåka letter på så mange sekunder. */
    LETTER = 5;
/** Punktet kameraet ser mot når landet åpner seg. Da er byen til høyre og fjellene til venstre. */
const LANDET = new T.Vector3(-30, 14, -60);
const V = new T.Vector3(),
    M = new T.Vector3();
const myk = (a: number, b: number, c: number, d: number, t: number) =>
    0.5 *
    (2 * b +
        (c - a) * t +
        (2 * a - 5 * b + 4 * c - d) * t * t +
        (3 * b - a - 3 * c + d) * t * t * t);

/** Der båten ligger ved øya. Brygga der er nord på øya, og baugen peker ut mot havet. */
const oybaat = (): Sted => {
    const q = OYSTED.baat ?? { x: OYA.x - 14, z: OYA.z - 128 };
    return { x: q.x, z: q.z, r: (q as Partial<Sted>).r ?? Math.PI };
};

export class Baatturen {
    private s: Spill;
    readonly baat: Baat;
    readonly brygge: Brygge;
    private vilja: Figur;
    private tur: Tur | null = null;
    /** Båten ligger ved øya, for det var dit du seilte sist. */
    private vedOya = false;
    private kr = 0;
    private lykt = new T.Vector3();
    private hilste = -99;
    private hoppet = { t: 0, x: 0, y: 0, z: 0, nede: false };

    constructor(s: Spill) {
        this.s = s;
        this.brygge = new Brygge(s.ute);
        s.hoyder.sett('brygga', this.brygge.former);
        s.natur.rydd(BRYGGA.x + 1, BRYGGA.z, 5);
        // Høye trær midt på veien ville gjemt båten for kameraet, og byen for deg som sitter i den.
        for (const [x, z] of [
            [PLASS.x + 8, PLASS.z + 11],
            [PLASS.x - 9, PLASS.z + 10],
            [BRYGGA.x + 12, BRYGGA.z + 2],
        ])
            s.natur.rydd(x, z, 4.5);
        this.baat = new Baat(s.ute, s.hoy);
        this.vilja = navngi(nyRolle('kaptein'), {
            id: 'kaptein',
            navn: 'Vilja',
            rolle: 'Kaptein',
        });
        this.fortoy();
        s.by.lykter.push(this.brygge.lykt, this.lykt);
        const trykk = () => this.vilVidere();
        window.addEventListener('pointerdown', trykk);
        window.addEventListener('keydown', trykk);
        s.rydd.push(() => {
            window.removeEventListener('pointerdown', trykk);
            window.removeEventListener('keydown', trykk);
            this.baat.dispose();
            this.brygge.dispose();
        });
    }
    /** Er eleven på sjøen akkurat nå? Da skal ingenting annet skje. */
    get paaSjoen() {
        return !!this.tur;
    }
    /** Kan turen hoppes over nå? */
    get kanHoppe() {
        const t = this.tur;
        return !!t && !t.hopp && t.alt > VENT && t.fase !== 'land';
    }
    start(til: 'land' | 'oya' = 'land') {
        const { s } = this;
        if (this.tur || s.nede > 0 || s.hule) return;
        s.funn.dyr.ri.av();
        const fra = til === 'land' ? oybaat() : PLASS;
        this.baat.synlig = true;
        this.baat.settPaa(fra.x, fra.z, fra.r);
        this.kr = fra.r;
        this.tur = {
            til,
            fase: 'ut',
            t: 0,
            alt: 0,
            ...this.veiUt(til, fra),
            s: 0,
            hopp: false,
            klar: false,
            sagt: 0,
        };
        if (til === 'land' && !s.sp.gjort.iland) {
            // Lukker eleven spillet midt på havet, står hen på brygga neste gang. Se `fornyMaal`.
            gjor(s.sp, 'seilte');
            s.lagre?.();
            s.nett?.lagre();
        }
        s.nett?.omBord();
        s.vindu(null);
        s.kropp.stopp();
        s.tavle.sett({ flyr: 'tur', bruk: '', vink: null });
        s.tall.dekket = 0.08;
        this.kamera(0);
        s.kamera.fram = { fra: V.clone(), mot: M.clone() };
        s.kamera.klipp();
        villyd(s, 'rop', fra.x, fra.z, 0.8);
    }
    private veiUt(til: Tur['til'], { x, z, r }: Sted) {
        const p = (d: number, side = 0) =>
            new T.Vector3(
                x + Math.sin(r) * d + Math.cos(r) * side,
                0,
                z + Math.cos(r) * d - Math.sin(r) * side
            );
        if (til === 'land') return lagVei([p(0), p(8), p(30, 3), p(70, -4), p(130)]);
        // Ned elva igjen. Båten snur mens den glir ut i strømmen.
        const { elva: e } = linjene(),
            i = LIGGER.punkt;
        return lagVei([
            p(0),
            new T.Vector3(e.x[i + 1], 0, e.z[i + 1]),
            ...[3, 6, 9, 12].map((k) => new T.Vector3(e.x[i + k], 0, e.z[i + k])),
        ]);
    }
    private veiInn(til: Tur['til']) {
        if (til === 'land') {
            const { elva: e } = linjene(),
                i = LIGGER.punkt,
                p = (d: number) =>
                    new T.Vector3(
                        PLASS.x - Math.sin(PLASS.r) * d,
                        0,
                        PLASS.z - Math.cos(PLASS.r) * d
                    );
            return lagVei([
                ...[12, 11, 9, 6, 4].map((k) => new T.Vector3(e.x[i + k], 0, e.z[i + k])),
                p(11),
                p(0),
            ]);
        }
        const { x, z } = oybaat(),
            ut = Math.atan2(x - OYA.x, z - OYA.z),
            p = (d: number, side = 0) =>
                new T.Vector3(
                    x + Math.sin(ut) * d + Math.cos(ut) * side,
                    0,
                    z + Math.cos(ut) * d - Math.sin(ut) * side
                );
        return lagVei([p(125, 26), p(85, 18), p(45, 9), p(14, 2), p(0)]);
    }
    /** Et trykk hvor som helst: rett til tåka, og så til brygga. */
    private vilVidere() {
        if (this.kanHoppe) this.tur!.hopp = true;
    }
    /** Båten ligger fortøyd ved brygga, eller ved øya når det var dit du seilte. */
    private fortoy() {
        const q = this.vedOya ? oybaat() : PLASS;
        this.baat.settPaa(q.x, q.z, q.r);
        this.baat.fart = 0;
        this.baat.full = 0.12;
        this.baat.oppe = 0;
    }
    private si(tekst: string, sek = 2.6) {
        const f = this.vilja;
        this.boble = this.s.tall.vis(tekst, f.x, f.y + 2.3, f.z, 'tale', 1, sek);
    }
    private boble: { x: number; y: number; z: number } | undefined;

    /** Kalles hvert bilde. */
    steg(dt: number) {
        const { s, baat, tur } = this;
        if (tur) this.seil(tur, dt);
        else {
            // Reiser du fra øya på en annen måte, ligger båten ved byen igjen.
            if (this.vedOya && Math.hypot(s.jeg.x - OYA.x, s.jeg.z - OYA.z) > 420) {
                this.vedOya = false;
                this.fortoy();
            }
            const naer = !s.hule && this.naer(130);
            baat.synlig = naer;
            if (naer) baat.steg(dt, vannflaten);
        }
        this.mannskap(dt);
        baat.punkt(LYKTA, this.lykt);
        if (this.boble)
            Object.assign(this.boble, {
                x: this.vilja.x,
                y: this.vilja.y + 2.3,
                z: this.vilja.z,
            });
    }
    private naer(d: number) {
        const j = this.s.jeg;
        return Math.hypot(this.baat.x - j.x, this.baat.z - j.z) < d;
    }
    /** Vilja styrer når dere seiler, og står på brygga ellers. Du sitter på toften foran masta. */
    private mannskap(dt: number) {
        const { s, vilja: f, baat, tur } = this,
            j = s.jeg;
        if (tur && tur.fase !== 'land') {
            baat.punkt(SETE.styrer, V);
            Object.assign(f, { x: V.x, y: V.y, z: V.z, r: baat.r, vilR: baat.r, fart: 0 });
            f.gjor = 'sitte';
            baat.punkt(SETE.med, V);
            Object.assign(j, {
                x: V.x,
                y: V.y,
                z: V.z,
                r: baat.r,
                vilR: baat.r,
                fart: 0,
                luft: 0,
                svommer: 0,
                klatrer: 0,
                svever: 0,
                hopp: 0,
                vy: 0,
            });
            j.gjor = 'sitte';
            s.front.sett(baat.r);
            s.usaarbar = Math.max(s.usaarbar, 0.5);
            return;
        }
        const q = this.kaptein();
        f.x = q.x;
        f.z = q.z;
        f.y = s.gulv(q.x, q.z);
        const d = Math.hypot(j.x - f.x, j.z - f.z),
            ser = d < 9 && !s.hule;
        f.vilR = ser ? Math.atan2(j.x - f.x, j.z - f.z) : q.r;
        f.gjor = ser && s.naa - this.hilste < 2.6 ? 'vinke' : null;
        drei(f, dt, 5);
        if (ser && s.naa - this.hilste > 45) this.hilste = s.naa;
    }
    private kaptein(): Sted {
        if (!this.vedOya) return KAPTEIN;
        const q = this.iLandPaaOya();
        return { x: q.x + 1.6, z: q.z, r: Math.PI };
    }
    private iLandPaaOya() {
        return OYSTED.brygga ?? OYSTED.vaakne;
    }
    tegn() {
        const { s } = this;
        if (!s.hule && (this.tur || this.naer(110))) s.folk.tegn(this.vilja);
    }
    /** Det du kan gjøre ved båten når du har vært i land. */
    bruk(): Bruk {
        const { s, vilja: f } = this,
            j = s.jeg;
        if (!s.sp.gjort.iland || this.tur || Math.hypot(f.x - j.x, f.z - j.z) > 2.7) return null;
        const til = this.vedOya ? 'land' : 'oya';
        return {
            tekst: til === 'land' ? 'Seil til byen' : 'Seil til øya',
            gjor: () => {
                s.vendMot(f);
                this.start(til);
            },
        };
    }

    /* ---------- turen ---------- */
    private seil(tur: Tur, dt: number) {
        const { s, baat } = this;
        tur.t += dt;
        tur.alt += dt;
        if (tur.fase === 'ut') {
            baat.oppe = 1;
            baat.full = bland(0.12, 0.95, jevn(tur.t, 0.4, 3));
            this.flytt(tur, dt, 7 * jevn(tur.t, 0.3, 4.5));
            const fra = tur.hopp ? 0 : 5.4;
            s.himmel.skodde = Math.max(s.himmel.skodde, jevn(tur.t, fra, fra + 2.9));
            if (tur.hopp) s.himmel.skodde = Math.min(1, s.himmel.skodde + dt * 1.6);
            this.kamera(klem(tur.t / 8.3, 0, 1));
            if (tur.til === 'land') this.prat(tur, 1.2, 1, 'Hold deg fast! Nå seiler vi.');
            if (s.himmel.skodde >= 1) this.iSkodda(tur);
        } else if (tur.fase === 'skodde') {
            // Ingen ser noe nå. Da kan landet bygges, litt i hvert bilde.
            const j = s.jeg,
                igjen = s.terreng.oppdater(j.x, j.z, 9, 1.6);
            s.natur.oppdater(j.x, j.z, 5);
            this.flytt(tur, dt, tur.hopp ? 0 : 3.4);
            this.kamera(0);
            tur.klar = igjen < 1 || tur.t > 9;
            if (tur.til === 'land' && !tur.hopp)
                this.prat(tur, 0.5, 2, 'Se godt fram. Snart letter tåka.');
            if (tur.klar && tur.t > (tur.hopp ? 0.9 : 2.8)) {
                tur.fase = 'inn';
                tur.t = 0;
                if (tur.til === 'land') this.landIsikte(tur);
            }
        } else if (tur.fase === 'inn') {
            const rest = tur.lengde - tur.s,
                videre = tur.hopp && rest > 1;
            // Hopper du over nå, kommer det en ny tåkedott, og bak den ligger brygga.
            s.himmel.skodde = videre
                ? Math.min(1, s.himmel.skodde + dt * 1.6)
                : 1 - jevn(tur.t, 0, tur.hopp ? 1.8 : LETTER);
            const mal = Math.min(FART, Math.sqrt(2 * BREMS * Math.max(0, rest)) + 0.12);
            baat.oppe = rest > 16 ? 1 : 0;
            baat.full = bland(0.12, 0.95, jevn(rest, 14, 46));
            this.flytt(tur, dt, Math.min(mal, baat.fart + dt * 2.6));
            this.kamera(klem(tur.s / tur.lengde, 0, 1));
            if (videre) {
                if (s.himmel.skodde >= 1) this.iSkodda(tur);
                return;
            }
            if (tur.til === 'land') {
                this.prat(tur, 2.2, 3, 'Der er Dalen! Og byen.');
                if (this.kjempe) this.prat(tur, 5, 4, 'Ser du kjempen? Hold deg unna den.');
            }
            if (tur.lengde - tur.s < 0.1 && s.himmel.skodde < 0.4) this.iLand(tur);
        } else {
            const h = this.hoppet,
                j = s.jeg,
                til = this.maalet(tur.til);
            s.himmel.skodde = Math.max(0, s.himmel.skodde - dt * 0.7);
            h.t = Math.min(1, h.t + dt / 0.75);
            if (h.t < 1) {
                // Et hopp opp på kanten av brygga.
                const k = tur.til === 'land' ? KANT : { ...til, y: s.gulv(til.x, til.z) };
                j.x = bland(h.x, k.x, h.t);
                j.z = bland(h.z, k.z, h.t);
                j.y = bland(h.y, k.y, h.t) + Math.sin(h.t * Math.PI) * 0.8;
                j.luft = Math.sin(h.t * Math.PI);
                j.fart = 0;
            } else {
                // Og så noen skritt innover.
                const x = til.x - j.x,
                    z = til.z - j.z,
                    d = Math.hypot(x, z) || 1,
                    l = Math.min(d, dt * 3.1);
                if (!h.nede) this.nede(tur);
                j.luft = 0;
                j.x += (x / d) * l;
                j.z += (z / d) * l;
                j.y = Math.max(s.gulv(j.x, j.z), s.hoyder.stotte(j.x, j.z, j.y + 0.5) ?? -99);
                j.fart = 0.6;
                j.fase += dt * 10;
                if (d < 0.1) this.framme(tur);
            }
            j.vilR = Math.atan2(til.x - h.x, til.z - h.z);
            drei(j, dt, 7);
            baat.fart = 0;
            baat.steg(dt, vannflaten);
        }
    }
    private prat(tur: Tur, naar: number, nr: number, tekst: string) {
        if (tur.sagt >= nr || tur.t < naar || tur.hopp) return;
        tur.sagt = nr;
        this.si(tekst);
    }
    private flytt(tur: Tur, dt: number, fart: number) {
        const { baat } = this;
        tur.s = Math.min(tur.lengde, tur.s + fart * dt);
        const u = tur.s / tur.lengde,
            p = tur.vei.getPointAt(u, V),
            f = baat.r;
        baat.x = p.x;
        baat.z = p.z;
        const q = tur.vei.getTangentAt(Math.min(1, u + 0.02), V),
            sist = tur.fase === 'inn' && tur.lengde - tur.s < 9,
            vil = sist ? (tur.til === 'land' ? PLASS.r : oybaat().r) : Math.atan2(q.x, q.z);
        baat.r += vinkel(baat.r, vil) * Math.min(1, dt * (sist ? 1.6 : 1.1));
        baat.fart = fart;
        baat.steg(dt, vannflaten, dt > 0 ? vinkel(f, baat.r) / dt : 0);
        this.kr += vinkel(this.kr, baat.r) * Math.min(1, dt * 0.8);
    }
    /** Mens tåka er tett: båten og eleven flyttes til den andre sida av havet. */
    private iSkodda(tur: Tur) {
        const { s, baat } = this;
        tur.fase = 'skodde';
        tur.t = 0;
        Object.assign(tur, this.veiInn(tur.til), { s: 0 });
        if (tur.hopp) tur.s = tur.lengde;
        const p = tur.vei.getPointAt(tur.s / tur.lengde),
            q = tur.vei.getTangentAt(tur.s / tur.lengde),
            r = tur.hopp ? this.liggeplass(tur.til).r : Math.atan2(q.x, q.z);
        baat.settPaa(p.x, p.z, r);
        this.kr = r;
        if (tur.hopp) baat.oppe = 0;
        baat.steg(tur.hopp ? 3 : 0, vannflaten);
        this.mannskap(0);
        // Uten andre elever går klokka bare for deg. Kommer du om natta, har dere seilt til det ble lyst.
        const h = s.himmel;
        if (!s.nett && (h.klokke > 18.5 || h.klokke < 6.5)) h.klokke = 7.6;
        this.kamera(0);
        s.kamera.hopp();
        s.grafikk.hopp();
    }
    private liggeplass(til: Tur['til']): Sted {
        return til === 'land' ? PLASS : oybaat();
    }
    private maalet(til: Tur['til']): Sted {
        if (til === 'land') return { x: BRYGGA.x, z: BRYGGA.z, r: Math.PI / 2 };
        const q = this.iLandPaaOya();
        return { x: q.x, z: q.z, r: 0 };
    }
    /** Det første du ser av landet: en kjempe som går langs åsene bak byen. */
    private kjempe = false;
    private landIsikte(tur: Tur) {
        const { s } = this;
        if (tur.hopp) return;
        s.tavle.sett({ flyr: 'land' });
        lyd('seier', 0.6);
        this.kjempe = !!s.villmark.kjemper.gaaRute('troll', KJEMPEVEI, {
            snill: true,
            straks: true,
            stor: 3,
            fart: 5,
        });
    }
    private iLand(tur: Tur) {
        const { s } = this,
            j = s.jeg;
        tur.fase = 'land';
        tur.t = 0;
        this.hoppet = { t: 0, x: j.x, y: j.y, z: j.z, nede: false };
        j.gjor = null;
        s.kamera.vend = this.maalet(tur.til).r;
        lyd('hopp');
    }
    /** Føttene er på brygga. Første gang er det nå resten av skjermen kommer: kartet, pengene og klokka. */
    private nede(tur: Tur) {
        const { s } = this,
            forste = tur.til === 'land' && !s.sp.gjort.iland;
        this.hoppet.nede = true;
        s.tall.dekket = 0;
        lyd('steg');
        s.stov(s.jeg.x, s.jeg.y, s.jeg.z, 5);
        if (forste) {
            gjor(s.sp, 'iland');
            gjor(s.sp, 'landet');
            this.fortoy();
            lyd('niva');
        }
        s.tavle.endret();
        // Kameraet glir selv inn bak ryggen fra der det er.
        s.kamera.fram = null;
        this.forste = forste;
    }
    private forste = false;
    private framme(tur: Tur) {
        const { s } = this,
            til = this.maalet(tur.til);
        this.tur = null;
        s.himmel.skodde = 0;
        this.vedOya = tur.til === 'oya';
        this.fortoy();
        s.kropp.stopp();
        s.jeg.x = til.x;
        s.jeg.z = til.z;
        s.jeg.y = s.gulv(til.x, til.z);
        s.jeg.luft = 0;
        s.trygg = 1.5;
        s.front.sett(til.r);
        s.sp.x = til.x;
        s.sp.z = til.z;
        if (this.forste) {
            this.forste = false;
            this.hilste = s.naa;
            this.si('Ta kartet mitt! Byen er rett der.', 4);
        }
        s.nett?.iLand();
        s.nett?.lagre();
        s.lagre?.();
        s.tavle.endret();
    }
    /** Der kameraet står nå, regnet ut fra båten. `u` er hvor langt du har kommet i denne delen. */
    private kamera(u: number) {
        const { s, baat, tur } = this,
            nk = tur!.fase === 'ut' ? UTE : INN,
            neste = nk.findIndex((k) => k[0] > u),
            i = neste < 1 ? nk.length - 2 : neste - 1,
            a = nk[Math.max(0, i - 1)],
            b = nk[i],
            c = nk[i + 1],
            d = nk[Math.min(nk.length - 1, i + 2)],
            t = klem((u - b[0]) / (c[0] - b[0]), 0, 1),
            v = (k: number) =>
                myk(a[k] as number, b[k] as number, c[k] as number, d[k] as number, t),
            S = Math.sin(this.kr),
            C = Math.cos(this.kr),
            // En smal skjerm ser mindre til sidene, og må stå lenger unna.
            ut = 1 + klem(1.2 - s.kamera.c.aspect, 0, 0.8) * 0.55,
            sted = (x: number, y: number, z: number, p: T.Vector3) =>
                p.set(baat.x + C * x + S * z, baat.y + y, baat.z - S * x + C * z);
        sted(v(1) * ut, v(2) * ut, v(3) * ut, V);
        V.y = Math.max(V.y, bakke(V.x, V.z) + 1.1, vannflaten(V.x, V.z) + 0.7);
        sted(v(4), v(5), v(6), M);
        const l = klem(v(7), 0, 1);
        if (l > 0 && tur!.til === 'land') {
            // Se mot landet med samme avstand som til båten, så blikket svinger og ikke hopper.
            const n = M.distanceTo(V),
                w = LANDET.clone().sub(V).setLength(n).add(V);
            M.lerp(w, l);
        }
        const f = s.kamera.fram;
        if (f) {
            f.fra.copy(V);
            f.mot.copy(M);
        }
    }
}
/** Lykta i masta, sett fra båten. */
const LYKTA = { x: 0, y: 1.6, z: 3.2 };
/** Kjempen går bak byen, fra vest mot øst, så langt unna at den bare er en skygge i disen. */
const KJEMPEVEI: [number, number][] = [
    [-125, -275],
    [-20, -262],
    [90, -275],
    [200, -310],
    [330, -360],
];
const vannflaten = (x: number, z: number) => vannflate(x, z);
const lagVei = (p: T.Vector3[]) => {
    const vei = new T.CatmullRomCurve3(p, false, 'centripetal');
    return { vei, lengde: vei.getLength() };
};
