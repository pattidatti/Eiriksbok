// Kameraet bak skulderen. Det følger etter når du løper, og står stille når du drar det selv.

import * as T from 'three';
import { bakke } from '../regler/kart';
import { bland, jevn, klem, vinkel } from '../regler/tall';
import type { Modus } from '../kropp';
import type { Styring } from '../styring';
import type { Hoyder } from '../regler/flater';
import type { Blikk } from './blikk';
import { Frisikt } from './frisikt';

/**
 * Det kameraet ser akkurat nå (`naa`), og det samme med god margin til sidene (`vidt`).
 * Gress, blomster og småting som ikke er i bildet, blir ikke tegnet.
 */
export const synsfelt = { klar: false, naa: new T.Frustum(), vidt: new T.Frustum() };
const SM = new T.Matrix4(),
    SP = new T.Matrix4();
const settSynsfelt = (c: T.PerspectiveCamera) => {
    synsfelt.naa.setFromProjectionMatrix(
        SM.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)
    );
    SP.copy(c.projectionMatrix);
    SP.elements[0] *= 0.55;
    SP.elements[5] *= 0.55;
    synsfelt.vidt.setFromProjectionMatrix(SM.multiplyMatrices(SP, c.matrixWorldInverse));
    synsfelt.klar = true;
};

/** Det kameraet trenger å vite om alt som står i veien. */
export type Kameraverden = {
    hoyder: Hoyder;
    skyvUt: (p: { x: number; z: number }, r: number, y: number) => void;
    /** Er punktet inne i steinene rundt åpningen til en hule? */
    iSteinen?: (x: number, y: number, z: number) => boolean;
};
/** Noen blir uvel av bilder som rister og drar seg. De har sagt fra om det i maskinen sin. */
export const ROLIG =
    typeof matchMedia === 'undefined'
        ? { matches: false }
        : matchMedia('(prefers-reduced-motion: reduce)');
const P = { x: 0, z: 0 },
    U = new T.Vector3(),
    V = new T.Vector3();
/** Tett på ser kameraet så langt foran deg, i meter. Mer enn dette, og hodet havner under bildet. */
const FORAN = 0.7;
/**
 * Så mye må synes til hver side i en filmscene, regnet som bredde delt på avstand. En Chromebook ser 0,9. På en
 * smal skjerm åpner linsa seg først, og så går kameraet litt lenger unna. Ikke mer enn `LENGST`, for bak det
 * står det ofte hus og trær.
 */
const SIDESYN = 0.45,
    LENGST = 1.35;
export type Fram = {
    fra: T.Vector3;
    mot: T.Vector3;
    /** Er det mye å se til sidene, må mer med enn `SIDESYN`. */
    side?: number;
    /** Er skjermen for smal til å få med alt, ser kameraet hit i stedet. */
    viktigst?: T.Vector3;
};
const tan = (grader: number) => Math.tan((grader * Math.PI) / 360);
/** Synsvinkelen en filmscene trenger, og hvor mange ganger lenger unna kameraet må stå. */
export const filmsyn = (aspekt: number, vid: number, side = SIDESYN) => {
    const trengs = side / aspekt,
        // En telefon som holdes høyt, tåler en mye videre linse.
        videst = bland(74, 92, klem((0.9 - aspekt) / 0.4, 0, 1)),
        syn = Math.max(vid, Math.min(videst, (Math.atan(trengs) * 360) / Math.PI)),
        unna = klem(trengs / tan(syn), 1, LENGST);
    /** Hvor mye av det som skulle vært med til sidene, som ikke får plass, 0-1. */
    const mangler = klem(1 - (tan(syn) * unna) / trengs, 0, 1);
    return { syn, unna, mangler };
};
/** Hvor stramt kameraet fjærer tilbake etter et dytt. */
const FJAER = 15;
/** Standardvinkelen og avstanden når du er ute. */
export const UTE = { vipp: 0.12, avstand: 7.4 };

export class Kamera {
    readonly c = new T.PerspectiveCamera(56, 16 / 9, 0.25, 16000);
    vend = Math.PI;
    vipp = UTE.vipp;
    avstand = UTE.avstand;
    /** Hvor høyt fjellet rundt rommene er. Bare i ei hule. */
    private fjell: ((x: number, z: number) => number) | null = null;
    private over = 0;
    private nyhule = false;
    /** Litt lenger unna når noe stort er i nærheten. */
    ekstra = 0;
    private lagt = 0;
    private naa = 7.4;
    /** Så bratt må kameraet se ned for å komme over bakken bak deg. */
    private maa = -9;
    /** Når eleven sist valgte hvor høyt kameraet står. */
    private valgt = -9;
    /** Hvor langt over hodet ditt kameraet ser. */
    private hode = 0.9;
    private ut = { x: 0, z: 0 };
    private mal = new T.Vector3();
    private rist = 0;
    private spark = 0;
    private start = true;
    /** Synsvinkelen opp og ned. Høyere på smale skjermer, så du ser nok til sidene. */
    vid = 56;

    private bygger = false;
    /** Lenger unna og litt høyere når du bygger, så du ser det du lager. */
    byggesyn(paa: boolean) {
        this.bygger = paa;
        if (paa) this.vipp = Math.max(this.vipp, 0.56);
    }
    /** Små støt i bildet når noe treffer. */
    stot(n: number) {
        this.rist = Math.min(0.6, this.rist + n);
    }
    drag(n: number) {
        this.spark = n;
    }
    private skjov = new T.Vector3();
    private skjovfart = new T.Vector3();
    /**
     * Et dytt i én retning: `n` meter ut, og så rolig tilbake uten å svinge. Det forteller hvilken vei
     * slaget gikk, og er snillere mot øynene enn risting.
     */
    dytt(x: number, y: number, z: number, n: number) {
        const v = n * FJAER * Math.E * (ROLIG.matches ? 0.2 : 1);
        this.skjovfart.x += x * v;
        this.skjovfart.y += y * v;
        this.skjovfart.z += z * v;
        this.skjovfart.clampLength(0, 0.4 * FJAER * Math.E);
    }
    hopp() {
        this.start = true;
        this.frisikt.nullstill();
        this.vippet = false;
    }
    /** Eleven har valgt selv hvor høyt kameraet skal se. */
    private vippet = false;
    private senk = 0;
    /* ---------- speilet ---------- */
    /** Eleven velger klær: kameraet går nær og ser på figuren forfra. */
    speil = false;
    /** Uten vindu foran, som når du feirer noe: da står figuren midt i bildet, sett fra denne kanten. */
    midt: number | null = null;
    private forfra = 0;
    private seForfra(p: { x: number; y: number; z: number; r: number }, iHule: boolean) {
        const c = this.c,
            e = jevn(this.forfra, 0, 1),
            hoyt = c.aspect < 1.1,
            fra = c.quaternion.clone(),
            d = hoyt ? 5 : 3.3,
            // Figuren snur seg mot kameraet. Der er det alltid fri sikt, også ved en bod eller en vegg.
            v = this.midt ?? this.vend + Math.PI + 0.12,
            // Vinduet dekker nederste del på en smal skjerm og høyre del på en bred.
            ned = hoyt && this.midt === null ? 1.05 : 0,
            ut = hoyt || this.midt !== null ? 0 : 0.62 * Math.min(1.7, c.aspect);
        const mx = p.x - Math.cos(v) * -ut,
            mz = p.z + Math.sin(v) * -ut;
        c.position.lerp(
            new T.Vector3(
                mx + Math.sin(v) * d,
                Math.max(
                    p.y + 1.25 - ned * 0.6,
                    iHule ? -1e3 : bakke(mx + Math.sin(v) * d, mz + Math.cos(v) * d) + 0.4
                ),
                mz + Math.cos(v) * d
            ),
            e
        );
        const m = new T.Matrix4().lookAt(
            c.position,
            new T.Vector3(mx, p.y + (this.midt === null ? 1 : 1.5) - ned, mz),
            new T.Vector3(0, 1, 0)
        );
        c.quaternion.copy(fra.slerp(new T.Quaternion().setFromRotationMatrix(m), e));
    }
    /* ---------- innflygingen ---------- */
    private flukt: {
        u: number;
        fart: number;
        venter: boolean;
        side?: number;
        p: T.Vector3[];
        mot: T.Vector3[];
    } | null = null;
    /** Så langt fra midten av skjermen midten av bildet skal ligge, i deler av bredden og høyden. Mens
     * boka er åpen, er verden et bilde på den ene sida, og `hoyde` er hvor stor del av skjermen det tar. */
    utsnitt: { x: number; y: number; hoyde: number } | null = null;
    get flyr() {
        return !!this.flukt || !!this.fram;
    }
    /** Kameraet kommer flygende over landet, og lander bak eleven. Underveis ser det på `mot`, ett punkt
     * etter det andre. */
    fly(
        p: [number, number, number][],
        mot: [number, number, number] | [number, number, number][],
        tid: number,
        /** Står i ro på det første punktet til noen sier `gaa`. */
        venter = false,
        /** Så mye må synes til sidene underveis. Se `Fram`. */
        side?: number
    ) {
        const l = (typeof mot[0] === 'number' ? [mot] : mot) as [number, number, number][];
        this.flukt = {
            u: 0,
            fart: 1 / tid,
            venter,
            side,
            p: p.map((k) => new T.Vector3(...k)),
            mot: l.map((k) => new T.Vector3(...k)),
        };
    }
    gaa() {
        if (this.flukt) this.flukt.venter = false;
    }
    fremme() {
        this.flukt = null;
        this.hopp();
    }
    /** Eleven rørte skjermen: gjør resten av turen kort, men ikke brå. */
    landNaa() {
        const f = this.flukt;
        if (f && !f.venter) f.fart = Math.max(f.fart, (1 - f.u) / 0.8);
    }
    private flyvei(dt: number) {
        const f = this.flukt!,
            c = this.c;
        if (!f.venter) f.u = Math.min(1, f.u + dt * f.fart);
        const u = f.u,
            e = u * u * u * (u * (u * 6 - 15) + 10),
            // En myk bue gjennom punktene.
            bue = (v: T.Vector3[], t: number) => {
                const l = v.map((q) => q.clone());
                for (let n = l.length - 1; n > 0; n--)
                    for (let k = 0; k < n; k++) l[k].lerp(l[k + 1], t);
                return l[0];
            },
            // Rett foran der kameraet skal ende.
            fram = c.getWorldDirection(new T.Vector3()).multiplyScalar(60).add(c.position),
            slutt = c.quaternion.clone();
        c.position.copy(bue([...f.p, c.position], e));
        if (f.venter && !ROLIG.matches) {
            // Mens du velger, står ikke bildet helt stille.
            const t = performance.now() / 1000;
            c.position.x += Math.sin(t * 0.21) * 2.4;
            c.position.y += Math.sin(t * 0.3) * 0.7;
        }
        const mot = bue([...f.mot, fram], e);
        if (f.side) this.unna(mot, f.side, jevn(u, 0, 0.25) * (1 - jevn(u, 0.7, 0.95)));
        c.lookAt(mot);
        c.quaternion.slerp(slutt, jevn(u, 0.86, 1));
        if (u >= 1) this.flukt = null;
    }
    /** Noe skal vises fram: kameraet står her og ser dit, til du tar det bort. Går mykt inn og ut. */
    fram: Fram | null = null;
    private sistFram: Fram | null = null;
    /** Synsvinkelen filmscenen vil ha, og hvor mye den bestemmer nå. */
    private film = { syn: 56, e: 0 };
    /** Flytter kameraet så langt fra `mot` at alt får plass på denne skjermen. `e` er hvor mye, 0-1. */
    private unna(mot: T.Vector3, side: number | undefined, e: number) {
        const { position: p, aspect } = this.c,
            { syn, unna, mangler } = filmsyn(aspect, this.vid, side);
        this.film.syn = syn;
        this.film.e = e;
        if (unna <= 1 || !e) return mangler;
        p.sub(mot)
            .multiplyScalar(1 + (unna - 1) * e)
            .add(mot);
        // Ikke ned i bakken, og ikke inn i fjellet rundt ei hule.
        p.y = Math.max(p.y, this.fjell ? this.fjell(p.x, p.z) + 0.9 : bakke(p.x, p.z) + 1.1);
        return mangler;
    }
    private framme = 0;
    /** Rett dit, uten å gli. Brukes når det står noe i veien, som et seil. */
    klipp() {
        this.framme = 1;
    }
    private visFram(dt: number) {
        if (this.fram) this.sistFram = this.fram;
        this.framme = klem(this.framme + dt * (this.fram ? 0.4 : -0.55), 0, 1);
        const v = this.sistFram;
        if (!v || !this.framme) return;
        const e = jevn(this.framme, 0, 1),
            c = this.c,
            fra = c.quaternion.clone();
        U.copy(c.position);
        c.position.copy(v.fra);
        const mangler = this.unna(v.mot, v.side, 1);
        this.film.e = e;
        c.position.lerpVectors(U, V.copy(c.position), e);
        V.copy(v.mot);
        if (v.viktigst) V.lerp(v.viktigst, jevn(mangler, 0, 0.2));
        c.lookAt(V);
        c.quaternion.copy(fra.slerp(c.quaternion, e));
    }
    oppdater(
        dt: number,
        s: Styring,
        p: { x: number; y: number; z: number; r: number; fart: number },
        verden: Kameraverden,
        hule: ((x: number, z: number) => number) | null,
        modus: Modus = 'gaa',
        o: Blikk | null = null,
        /** Farten bortover, i meter i sekundet, og hvor mye du stuper. */
        fart = 0,
        stup = 0,
        /** Musa og tastene styrer. Da bestemmer eleven, og front.ts svinger kameraet inn bak ryggen. */
        selv = false
    ) {
        const na = performance.now() / 1000,
            svever = modus === 'sveve',
            klatrer = modus === 'klatre',
            rolig = ROLIG.matches,
            // 0 på en bred skjerm, 1 på en telefon som holdes høyt.
            hoy = klem((1.25 - this.c.aspect) / 0.7, 0, 1),
            kamp = o?.kamp ?? 0,
            stor = o?.stor ?? 0,
            inne = !!o?.iHus,
            /** Flere på en gang: da må du se hele flokken. */
            mange = o?.sikt.mange ?? 0,
            stig = (o?.stigning ?? 0) * (1 - (o?.utsikt ?? 0));
        if (Math.abs(s.blikk.y) > 0.5) this.valgt = na;
        if (Math.abs(s.blikk.y) > 1) this.vippet = true;
        this.vipp = klem(this.vipp + s.blikk.y * 0.0042, hule ? 0.35 : -0.42, 1.25);
        this.avstand = klem(this.avstand * Math.exp(s.blikk.zoom * 0.0011), 3.6, hule ? 11 : 15);
        s.blikk.y = s.blikk.zoom = 0;
        const urort = na - s.sistDratt;
        const slaass = kamp > 0.3 && !svever && !klatrer,
            // Med trackpad er det tungt å se rundt mens du slår. Da holder kameraet den du slåss mot foran
            // deg, så lenge du står eller slår. Går eller snur du deg, bestemmer du.
            hjelp =
                slaass &&
                s.trackpad &&
                !s.venstre &&
                !s.hoyre &&
                !s.snu &&
                (s.holdSlag || Math.hypot(s.gaa.x, s.gaa.y) < 0.1);
        if (selv && !klatrer && !hjelp) {
            // Ingenting: front.ts svinger det.
        } else if (slaass) {
            // I kamp holder kameraet dem foran deg, også når du har rullet forbi. Midten er din. Men
            // løper du din vei, rører det seg ikke. Ellers ville «fram» plutselig bli mot dem.
            const { x, y } = s.gaa,
                l = Math.hypot(x, y),
                lyst = o!.slaar || l < 0.2 ? 1 : 0.6 * jevn(Math.abs(x) / l, 0.75, 1),
                d = vinkel(this.vend, o!.mot),
                over = Math.abs(d) - 0.6;
            if (over > 0 && urort > 0.7) {
                this.vend += Math.sign(d) * over * Math.min(1, dt * 2.8 * kamp * lyst);
                if (s.trackpad) s.blikketLeder = true;
            }
        } else if ((p.fart > 0.3 || svever || klatrer) && urort > (klatrer ? 0.6 : 1.1)) {
            // Følg etter når eleven løper, og ikke har rørt blikket på en stund. Går du mot kameraet
            // eller rett til siden, blir det stående, så du ikke mister retningen.
            const d = vinkel(this.vend, p.r),
                f = svever ? 1 : jevn(Math.cos(d), -0.25, 0.45);
            this.vend += d * f * Math.min(1, dt * 1.25 * (0.35 + Math.abs(Math.sin(d))));
        }
        /* Hvor bratt ser kameraet ned? Lavt ute, så himmelen og trekronene fyller bildet. */
        if (!hule && !this.bygger) {
            const vil = svever
                    ? bland(0.24, 0.62, stup)
                    : klatrer
                      ? -0.02
                      : inne
                        ? 0.42
                        : bland(0.1, 0.17, hoy) +
                          0.05 * (o?.by ?? 0) +
                          kamp * (0.18 + 0.07 * Math.min(stor, 1.6)) +
                          (o?.utsikt ?? 0) * 0.04 -
                          stig * (stig > 0 ? 0.22 : 0.45),
                gaar =
                    p.fart > 0.3 ||
                    svever ||
                    klatrer ||
                    kamp > 0.3 ||
                    inne ||
                    (o?.utsikt ?? 0) > 0.2;
            // Har du valgt en vinkel selv, får den stå en stund. Med musa blir den til du sier noe annet.
            // To fingre glir lett litt opp eller ned, så der retter den seg igjen.
            const fast = selv && !s.trackpad && this.vippet && !svever && !klatrer && !inne;
            if (gaar && !fast && na - this.valgt > (kamp > 0.3 || svever || klatrer ? 1.4 : 4))
                this.vipp = bland(this.vipp, vil, Math.min(1, dt * (svever || kamp ? 1.1 : 0.7)));
        }
        const f = this.start ? 1 : Math.min(1, dt * 13);
        this.mal.x = bland(this.mal.x, p.x, f);
        this.mal.z = bland(this.mal.z, p.z, f);
        // Små hopp får ikke kameraet til å hoppe med.
        const vilY = p.y + 1.55,
            fy = modus === 'luft' && Math.abs(vilY - this.mal.y) < 1.7 ? 3 : 9;
        this.mal.y = bland(this.mal.y, vilY, this.start ? 1 : Math.min(1, dt * fy));
        this.lagt = bland(
            this.lagt,
            this.ekstra +
                (svever ? 2.8 : 0) +
                (this.bygger ? 2.4 : 0) +
                (hule ? kamp * 0.8 : kamp * 1.1) +
                stor * (hule ? 2 : 2.6) +
                mange * 1.8 +
                (o?.utsikt ?? 0) * 3 -
                (inne ? this.avstand * 0.42 : 0),
            this.start ? 1 : Math.min(1, dt * 1.8)
        );
        const vil = Math.max(2.4, this.avstand + this.lagt),
            sx = -Math.sin(this.vend),
            sz = -Math.cos(this.vend),
            m = this.mal;
        let fri = vil,
            maa = -9;
        if (!hule) {
            // Bakken bak deg: kameraet løfter seg akkurat nok til å se over den. Er det en bergvegg, må
            // det nærmere i stedet.
            for (let k = 1; k <= 14; k++) {
                const d = (vil * k) / 14,
                    krav = Math.atan2(bakke(m.x + sx * d, m.z + sz * d) + 0.55 - m.y, d);
                if (krav > 0.85) {
                    fri = Math.max(0.6, d - vil / 14);
                    break;
                }
                maa = Math.max(maa, krav);
            }
        }
        this.maa =
            this.start || maa < this.vipp
                ? Math.max(maa, this.vipp)
                : bland(Math.max(this.maa, this.vipp), maa, Math.min(1, dt * 7));
        // I kamp løfter det seg også til det ser over dem som står bak deg, og over en vegg. Retningen
        // rører det ikke. Den er din.
        const loftes = Math.max(this.vipp, this.maa, svever || klatrer ? -9 : (o?.sikt.over ?? 0));
        this.overVegg = bland(
            this.overVegg,
            hule || inne || kamp < 0.25 ? 0 : this.finnOver(verden, loftes, fri),
            this.start ? 1 : Math.min(1, dt * 3)
        );
        const fs = this.frisikt,
            { valg } = fs,
            fast = loftes + this.overVegg,
            bratt = Math.max(0, (valg.sok ? this.finnOpp(verden, fast, valg) : valg.vipp) - fast);
        this.bratt = bland(this.bratt, bratt, Math.min(1, dt * (bratt > this.bratt ? 24 : 4)));
        const vipp = loftes + this.overVegg + this.bratt,
            cv = Math.cos(vipp),
            uy = Math.sin(vipp),
            ux = sx * cv,
            uz = sz * cv;
        // Så husene, steinene og de tykke stammene.
        if (!hule && !inne) {
            fri = this.friVei(verden, this.vend, vipp, fri);
            this.finnPlass(
                dt,
                verden,
                vipp,
                fri,
                urort > 0.7 && !s.venstre && !s.hoyre && Math.hypot(s.gaa.x, s.gaa.y) < 0.2
            );
        }
        this.forst = fri;
        fri = valg.fritt ? fs.naer : Math.min(fri, fs.naer);
        this.naa =
            fri < this.naa || valg.fritt
                ? bland(this.naa, fri, Math.min(1, dt * (fs.paa ? 30 : 16)))
                : bland(this.naa, fri, Math.min(1, dt * 2.6));
        if (this.start) this.naa = fri;
        // På en smal skjerm ligger byggeklossene midt på. Da ser kameraet lavere, så du står over dem.
        this.senk = bland(
            this.senk,
            this.bygger && this.c.aspect < 0.7 ? 2.1 : 0,
            Math.min(1, dt * 4)
        );
        const c = this.c,
            n = this.naa,
            // Tett inntil en vegg ser kameraet over hodet ditt, ikke rett inn i nakken.
            tett = hule || inne ? 0 : (1 - klem((n - 1.4) / 2.2, 0, 1)) ** 2;
        let loft = valg.loft ? tett * 1.5 : 0;
        while (
            loft > 0.2 &&
            verden.hoyder.sperrer(
                m.x + ux * n,
                m.y + uy * n + loft,
                m.z + uz * n,
                m.y,
                m.y + 0.5,
                0.35
            )
        )
            loft -= 0.4;
        c.position.set(m.x + ux * n, m.y + uy * n + Math.max(0, loft), m.z + uz * n);
        if (!hule) this.utAv(dt, verden, inne || !!valg.fritt);
        this.start = false;
        // Ute ser kameraet litt over hodet ditt. Da står du lavt i bildet med landet over deg.
        this.hode = bland(
            this.hode,
            hule || this.bygger || inne
                ? 0.35
                : (svever ? 0.1 : bland(1.05, 0.35, hoy)) * (1 - 0.35 * kamp) +
                      stor * 0.75 +
                      // Ser du oppover, ser du trekronene.
                      Math.max(0, -0.1 - this.vipp) * n * 1.7,
            Math.min(1, dt * 3.5)
        );
        // Utenfor veggen i ei hule holder kameraet seg over fjellet. Inni det er det bare mørkt.
        const oppe = hule && this.fjell ? this.fjell(c.position.x, c.position.z) + 0.9 : -1e9;
        this.over = bland(
            this.over,
            Math.max(0, oppe - c.position.y),
            this.nyhule ? 1 : Math.min(1, dt * 6)
        );
        this.nyhule = false;
        c.position.y += this.over;
        c.lookAt(
            m.x - sx * tett * FORAN,
            m.y + this.hode * klem(n / 5, 0.35, 1) - this.senk,
            m.z - sz * tett * FORAN
        );
        this.film.e = 0;
        if (this.flukt) this.flyvei(dt);
        this.visFram(dt);
        this.forfra = klem(this.forfra + (this.speil ? dt : -dt) * 2.4, 0, 1);
        if (!this.forfra) this.midt = null;
        if (this.forfra) this.seForfra(p, !!hule);
        // En fjær som er akkurat så stiv at den ikke svinger forbi.
        const { skjov, skjovfart: sf } = this,
            du = Math.min(dt, 0.04);
        sf.addScaledVector(skjov, -FJAER * FJAER * du).multiplyScalar(Math.exp(-2 * FJAER * du));
        skjov.addScaledVector(sf, du);
        c.position.add(skjov);
        if (this.rist > 0.002) {
            const t = na * 43,
                k = rolig ? 0.25 : 1;
            c.position.x += Math.sin(t) * this.rist * 0.35 * k;
            c.position.y += Math.sin(t * 1.3 + 2) * this.rist * 0.35 * k;
            c.rotation.z += Math.sin(t * 0.9) * this.rist * 0.04 * k;
            this.rist *= Math.exp(-9 * dt);
        }
        this.spark *= Math.exp(-7 * dt);
        const vanlig =
            this.vid +
            (rolig
                ? 0
                : klem((fart - 3) / 9, 0, 1) * 7 +
                  (svever ? 4 + stup * 7 : 0) +
                  (o?.utsikt ?? 0) * 4 +
                  this.spark) +
            (inne ? 8 : 0);
        const syn = bland(vanlig, this.film.syn, this.film.e);
        if (Math.abs(c.fov - syn) > 0.05) {
            c.fov = bland(c.fov, syn, Math.min(1, dt * 5));
            c.updateProjectionMatrix();
        }
        if (this.utsnitt) this.skyvBildet(this.utsnitt);
        c.updateMatrixWorld();
        settSynsfelt(c);
    }
    /** Bildet ligger der boka har hullet sitt, og glir ut på hele skjermen når turen begynner. */
    private skyvBildet({ x, y, hoyde }: { x: number; y: number; hoyde: number }) {
        const f = this.flukt,
            c = this.c,
            a = f?.venter ? 1 : f ? 1 - jevn(f.u, 0, 0.12) : 0;
        if (a) {
            // I et lavt bilde går kameraet litt lenger ut, ellers mister kjempen hodet.
            const ser = Math.tan((c.fov * Math.PI) / 360) * hoyde,
                z = 1 + Math.max(0, 0.36 / ser - 1) * a,
                A = c.aspect;
            return c.setViewOffset(
                A,
                1,
                A * (0.5 - (0.5 + x * a) * z),
                0.5 - (0.5 + y * a) * z,
                A * z,
                z
            );
        }
        c.clearViewOffset();
        this.utsnitt = null;
    }
    /** Hvor langt bak deg kameraet kan stå når det ser denne veien, før noe stenger. */
    private friVei({ hoyder, iSteinen }: Kameraverden, vend: number, vipp: number, vil: number) {
        const m = this.mal,
            ux = -Math.sin(vend) * Math.cos(vipp),
            uy = Math.sin(vipp),
            uz = -Math.cos(vend) * Math.cos(vipp);
        let y0 = m.y;
        for (let d = 0.4; d < vil; d += 0.35) {
            const y = m.y + uy * d;
            const x = m.x + ux * d,
                z = m.z + uz * d;
            if (hoyder.sperrer(x, y, z, y0, m.y + 0.5) || iSteinen?.(x, y, z))
                return Math.max(0.25, d - 0.5);
            y0 = y;
        }
        return vil;
    }
    private overVegg = 0;
    /** Sørger for at du synes, uansett hva som er tegnet mellom deg og linsa. */
    private frisikt = new Frisikt();
    private bratt = 0;
    /** Den laveste vinkelen med fri vei, eller rett ned. */
    private finnOpp(v: Kameraverden, fra: number, { naer, vipp }: { naer: number; vipp: number }) {
        for (let a = Math.max(fra, vipp); a < 1.5; a += 0.12)
            if (this.friVei(v, this.vend, a, naer) >= naer) return a;
        return 1.5;
    }
    /** Så langt unna ville kameraet stått uten den regelen. */
    private forst = 7.4;
    /** `ser` er om hodet ditt var synlig i bildet. Null betyr at vi ikke vet noe nytt. */
    saaDeg(dt: number, ser: boolean | null, p: { x: number; z: number }) {
        if (!this.bakDeg) this.frisikt.nullstill();
        else this.frisikt.steg(dt, ser, p, this.vend, this.naa, this.forst);
    }
    /** Kameraet står bak deg, og viser ikke fram noe annet. */
    get bakDeg() {
        return !this.flukt && !this.fram && !this.framme && !this.forfra && !this.speil;
    }
    /** Står du med ryggen mot et gjerde eller et hus i kamp, ser kameraet over det. Svarer med hvor mye brattere. */
    private finnOver(v: Kameraverden, vipp: number, vil: number) {
        const nok = Math.min(vil, 5);
        if (this.friVei(v, this.vend, vipp, vil) >= nok) return 0;
        for (let a = 0.2; vipp + a < 1.15; a += 0.2)
            if (this.friVei(v, this.vend, vipp + a, nok) >= nok) return a;
        return 0;
    }
    private plass: number | null = null;
    /** Står du stille med ryggen mot en vegg, går kameraet rolig til siden, dit det er plass. */
    private finnPlass(dt: number, v: Kameraverden, vipp: number, fri: number, stille: boolean) {
        if (!stille || (this.plass === null && fri > 2.4)) return void (this.plass = null);
        this.plass ??=
            [0.6, -0.6, 1.1, -1.1, 1.75, -1.75, 2.3, -2.3]
                .map((a) => this.vend + a)
                .find((a) => this.friVei(v, a, vipp, 4.5) >= 4.5) ?? this.vend;
        const d = vinkel(this.vend, this.plass);
        this.vend += Math.sign(d) * Math.min(Math.abs(d), dt * klem(Math.abs(d) * 2.4, 0.1, 1.5));
        if (Math.abs(d) < 0.02) this.plass = null;
    }
    /** Linsa står aldri inni noe: ikke i berget, ikke i en stein og ikke i en stamme. */
    private utAv(dt: number, verden: Kameraverden, inne: boolean) {
        const q = this.c.position,
            u = this.ut;
        if (!inne) {
            P.x = q.x;
            P.z = q.z;
            verden.skyvUt(P, 0.6, q.y - 0.3);
            const f = this.start ? 1 : Math.min(1, dt * 9);
            u.x = bland(u.x, P.x - q.x, f);
            u.z = bland(u.z, P.z - q.z, f);
            q.x += u.x;
            q.z += u.z;
            verden.skyvUt(q, 0.3, q.y - 0.3);
        }
        const { x, z } = q;
        q.y = Math.max(
            q.y,
            bakke(x, z) + 0.45,
            Math.max(bakke(x + 0.7, z), bakke(x - 0.7, z), bakke(x, z + 0.7), bakke(x, z - 0.7)) +
                0.12
        );
    }
    /** Inn i ei hule, eller ut igjen. */
    iHule(fjell: ((x: number, z: number) => number) | null) {
        this.fjell = fjell;
        this.nyhule = true;
        // Var noe i ferd med å vises fram, hører det til på den andre siden. Ble kameraet stående der, så du bare svart.
        this.fram = this.sistFram = this.flukt = null;
        this.framme = 0;
    }
    /** Noen har flyttet kameraet etterpå: det vi ser, må regnes ut på nytt. */
    bilde() {
        settSynsfelt(this.c);
    }
}
