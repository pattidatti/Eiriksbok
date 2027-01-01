// Kroppen til eleven: gå, hoppe, falle, klatre, sveve og svømme.
// Bakken er et høydekart. Alt annet du kan stå på eller klatre i, ligger i `Hoyder`.

import { lyd } from './lyd';
import { UTKIKKEN, bakke as jord, bruVed, vannflate, veiVed } from './regler/kart';
import { borgVed, borgloft } from './regler/borgplan';
import { motAapningen, vedMunning } from './regler/munning';
import { vedKlatrevei } from './regler/klatreveier';
import { TRINN } from './regler/flater';
import { gulvI } from './regler/hule';
import { kan } from './regler/evner';
import { GANGFART, type Dyreevne } from './regler/ridedyr';
import { HANSKER, KAPPE, STOVLER, SLIPP, TUNG, klatrepust } from './regler/ting';
import { gjor, maksLiv, niva, paaOya } from './regler/spiller';
import { bland, klem, vinkel } from './regler/tall';
import { drei } from './scene/figur';
import { gangtakt } from './scene/gang';
import type { Spill } from './spill';

/** Bakken der den er det du går på: i borgene ligger dekk, terrasser og ramper oppå den. */
const bakke = (x: number, z: number) => jord(x, z) + borgloft(x, z);

export type Modus = 'gaa' | 'luft' | 'klatre' | 'sveve' | 'svom';
const TYNGDE = 24,
    HOPP = 8.6,
    SLAGTID = 0.42,
    /** Brattere enn dette går du ikke. Da klatrer du. */
    BRATT = 1.12,
    /** De første turene slår vingen seg ut selv når du faller. Etterpå vet du hvordan. */
    LAERT = 3,
    /** Så høyt over bakken kan du lukke vingen uten å slå deg. */
    LAVT = 3.4,
    /** Så nær treet eller steinen står du når du slår, og så lenge prøver figuren å komme dit. */
    NAER = 1.9,
    GAATID = 1.2;

/** Det dyret du rir på, gjør med farten og spranget ditt. */
export type Ritt = {
    /** Ganget med farten og spranget til fots. */
    fart: number;
    spenst: number;
    /** Meter i sekundet i vannet. */
    svom: number;
    evne?: Dyreevne;
};
export class Kropp {
    readonly v = { x: 0, z: 0 };
    vy = 0;
    modus: Modus = 'gaa';
    /** Pusten: brukes når du klatrer og svever, og kommer tilbake når du står. */
    pust = 1e9;
    /** Helt tom for pust. Da må du hvile litt før du kan klatre igjen. */
    slapp = false;
    /** Dyret du rir på, eller null når du går selv. */
    ritt: Ritt | null = null;
    private hviler = 0;
    private s: Spill;
    private sidenBakke = 0;
    private vilHoppe = 0;
    private dytter = 0;
    private klatret = 0;
    private fallFra = 0;
    private hoppet = false;
    private vindtid = 0;
    constructor(s: Spill) {
        this.s = s;
    }
    get maks() {
        const sp = this.s.sp;
        // Lysfrøene deles ikke ut lenger, men den som fant noen, beholder pusten de ga.
        return (
            (78 + niva(sp, 'klatre') * 1.6 + Math.floor((sp.gjort.lysfro ?? 0) / 5) * 14) *
            (1 + KAPPE[sp.utstyr.kappe].pluss)
        );
    }
    /** Bakken, brua eller gulvet i hula. `y` er føttene: ei bru over hodet teller ikke. */
    private grunn(x: number, z: number, y: number) {
        const h = this.s.hule;
        if (h) return gulvI(h.h, x, z);
        // Under isbjørnen fryser vannet, så flata er like god som bakken.
        const g =
                this.ritt?.evne === 'fryser' ? Math.max(bakke(x, z), vannflate(x, z)) : bakke(x, z),
            b = bruVed(x, z);
        return b !== null && b > g - 0.6 && b < y + TRINN ? b : g;
    }
    /** Det høyeste du kan stå på akkurat her. */
    stotte(x: number, z: number, y: number) {
        const g = this.grunn(x, z, y);
        if (this.s.hule) return g;
        const f = this.s.hoyder.stotte(x, z, y + TRINN);
        return f !== null && f > g ? f : g;
    }
    /** Er du høyt over bakken? */
    over() {
        const j = this.s.jeg;
        return j.y - this.stotte(j.x, j.z, j.y);
    }
    stopp() {
        this.v.x = this.v.z = this.vy = 0;
        this.modus = 'gaa';
        this.stuper = false;
        this.fallFra = 0;
        this.vilHoppe = 0;
    }
    /** Dyttes bakover av et slag. */
    dytt(x: number, z: number) {
        this.v.x += x;
        this.v.z += z;
        if (this.modus === 'klatre' || this.modus === 'sveve') this.slipp();
    }
    /** Rulleknappen når du ikke står på bakken: slipp taket, eller lukk vingen like over bakken. */
    slippTaket() {
        if (this.modus === 'klatre') this.slipp();
        else if (this.modus === 'sveve' && this.over() < LAVT) this.lukk();
    }
    private slipp() {
        this.modus = 'luft';
        this.vy = Math.min(this.vy, 0);
        this.fallFra = this.s.jeg.y;
        this.sidenBakke = 0.2;
    }
    private lukk() {
        this.slipp();
        this.lukket = true;
        lyd('puff', 0.4);
    }
    /** Har du en vinge? På prøveturen låner du den av Falk. */
    get harVinge() {
        return !!this.s.sp.gjort.vinge || this.s.falk.laaner;
    }
    /** Hoppknappen. Hva den gjør, kommer an på hvor du er. */
    hopp() {
        const { modus } = this,
            s = this.s,
            j = s.jeg;
        if (j.rull > 0) return;
        if (modus === 'sveve') {
            if (kan(s.sp, 'vindkast') && this.blaast < (kan(s.sp, 'medvind') ? 3 : 1)) {
                this.blaast++;
                this.vy = 9;
                this.v.x *= 1.25;
                this.v.z *= 1.25;
                s.stov(j.x, j.y, j.z, 10);
                s.kamera.drag(7);
                return lyd('puff', 1);
            }
            // Høyt oppe lukker den seg aldri. Der holder du inne for å stupe.
            if (this.over() < LAVT) this.lukk();
            return;
        }
        if (modus === 'klatre') {
            // Et langt tak oppover, eller et sprang bort fra veggen.
            if (s.styring.gaa.y < -0.3) {
                this.modus = 'luft';
                this.v.x = -Math.sin(j.r) * 6;
                this.v.z = -Math.cos(j.r) * 6;
                this.vy = 6;
                j.r = j.vilR = j.r + Math.PI;
            } else if (this.bruk(11)) this.takk = 0.26;
            this.fallFra = j.y;
            return lyd('rull', 0.7);
        }
        // Rett før du lander, er det et nytt hopp du vil ha. Ellers er det vingen.
        if (modus === 'luft' && this.harVinge && !s.hule && this.over() > 0.5 - this.vy * 0.14) {
            this.vilSveve = 0.3;
            return;
        }
        this.vilHoppe = 0.14;
    }
    private vilSveve = 0;
    /** Du lukket vingen selv, og da får den være lukket til du har landet. */
    private lukket = false;
    /** Skal vingen slå seg ut nå? */
    private vingen(dt: number) {
        const s = this.s,
            j = s.jeg;
        this.vilSveve -= dt;
        if (!this.harVinge || s.hule || this.stuper || s.nede > 0) return false;
        if (this.vilSveve > 0) return this.sidenBakke > 0.12;
        // Hopper du der lufta stiger, er det fordi du vil opp.
        if (this.hoppet && this.vy < 2 && s.oppdrift(j.x, j.y, j.z) > 0) return true;
        return (
            !this.lukket &&
            this.vy < -3 &&
            (s.sp.gjort.svevd ?? 0) < LAERT &&
            this.over() > (this.ritt ? 9 : 4)
        );
    }
    private takk = 0;
    /** Har du brukt vindkastet siden du sist sto på bakken? */
    /** Så mange vindkast du har brukt i dette svevet. */
    private blaast = 0;
    /** Spranget er over, og du er på vei ned igjen. */
    get synker() {
        return this.vy < 1.5;
    }
    /** Du er på vei rett ned med et stupslag. */
    stuper = false;
    stup() {
        if (this.modus === 'sveve') this.slipp();
        this.stuper = true;
        this.vy = Math.min(this.vy, 0) - 13;
        this.s.jeg.kombo = 3;
        this.s.jeg.slag = 0;
        lyd('sving', 1);
    }
    /** Et puff framover og litt opp, fra en lysring eller en vind. */
    skyv(v: number) {
        if (this.modus !== 'sveve') return;
        this.v.x *= v;
        this.v.z *= v;
        this.vy = Math.max(this.vy, 0.6);
        this.pust = Math.min(this.maks, this.pust + 9);
        this.s.kamera.drag(5);
    }
    svev() {
        this.modus = 'sveve';
        this.vindtid = this.vilSveve = 0;
        this.holdt = -1;
        this.sving = 0;
        lyd('puff', 0.8);
        this.s.kamera.drag(6);
    }
    /** Bruker av pusten. Svarer nei hvis du er tom. */
    bruk(n: number) {
        if (this.pust <= 0) return false;
        this.pust -= n;
        this.hviler = 0;
        if (this.pust <= 0) {
            this.pust = 0;
            this.slapp = true;
            lyd('nei', 0.6);
        }
        return true;
    }
    private hvil(dt: number) {
        const m = this.maks;
        this.pust = Math.min(this.pust, m);
        this.hviler += dt;
        if (this.hviler > 0.45 && this.modus !== 'klatre' && this.modus !== 'sveve')
            this.pust = Math.min(m, this.pust + dt * (this.slapp ? 26 : 42));
        if (this.slapp && this.pust > m * 0.45) this.slapp = false;
    }
    /* ---------- de siste skrittene ---------- */
    /** Treet eller steinen du slår på, når du står et par skritt unna. `slo` er at slaget er gitt. */
    private mot: { x: number; z: number; t: number; slo: boolean } | null = null;
    /** Går bort til noe. Svarer nei når du er framme, eller når du ikke kommer nærmere. */
    gaaBort(p: { x: number; z: number }) {
        const { jeg: j } = this.s,
            m = this.mot;
        if (Math.hypot(p.x - j.x, p.z - j.z) < NAER || this.modus !== 'gaa') return false;
        if (m && m.x === p.x && m.z === p.z) return m.t < GAATID;
        this.mot = { x: p.x, z: p.z, t: 0, slo: false };
        return true;
    }
    private bortTil(dt: number, q: ReturnType<Spill['retning']>) {
        const { s, mot: m } = this;
        if (!m) return q;
        const dx = m.x - s.jeg.x,
            dz = m.z - s.jeg.z,
            d = Math.hypot(dx, dz) || 1;
        // Går du selv, bestemmer du selv.
        if (q.l > 0.1 || this.modus !== 'gaa' || s.jeg.rull > 0 || d > 7) {
            this.mot = null;
            return q;
        }
        m.t += dt;
        if (d < NAER || m.t >= GAATID) {
            // Trykket du bare én gang, kommer slaget nå.
            if (!m.slo && !s.styring.holdSlag) s.sla();
            m.slo = true;
            return q;
        }
        const r = Math.atan2(dx, dz);
        s.jeg.vilR = r;
        return { l: 0.8, x: dx / d, z: dz / d, r, kropp: r };
    }
    /* ---------- ett steg ---------- */
    steg(dt: number) {
        const s = this.s,
            q = this.bortTil(dt, s.retning());
        this.hvil(dt);
        this.vilHoppe -= dt;
        if (q.l < 0.1 || this.modus !== 'gaa') this.oppe = false;
        if (q.l < 0.1) this.sklir = 0;
        if (s.styring.holdSlag && this.modus === 'gaa') s.sla(true);
        if (this.modus === 'klatre') this.klatre(dt);
        else if (this.modus === 'sveve') this.sveve(dt, q);
        else this.gaa(dt, q);
        this.figuren(dt, q);
    }
    private gaa(dt: number, q: { l: number; x: number; z: number; r: number }) {
        const s = this.s,
            j = s.jeg,
            luft = this.modus === 'luft',
            svom = this.modus === 'svom',
            paaVei = !s.hule && !luft && veiVed(j.x, j.z).d < 4;
        let vx = 0,
            vz = 0;
        const storm = s.aktive.fart();
        if (storm) {
            vx = this.v.x = storm.x;
            vz = this.v.z = storm.z;
        } else if (j.rull > 0) {
            j.rull -= dt;
            vx = Math.sin(j.r) * 10.5;
            vz = Math.cos(j.r) * 10.5;
        } else if (q.l > 0.05) {
            // Tastene snur kroppen selv, i front.ts.
            if (j.slag < 0 && !s.front.paa) j.vilR = q.r;
            const f =
                (svom
                    ? (this.ritt?.svom ?? 3.9)
                    : GANGFART * (this.ritt?.fart ?? 1 + STOVLER[s.sp.utstyr.stovler].pluss)) *
                q.l *
                // Dyrene er raske nok fra før, så veien hjelper dem litt mindre.
                (paaVei && s.fiender.fare < 0.2 ? (this.ritt ? 1.18 : 1.34) : 1) *
                (j.slag >= 0 ? (s.slagpaa === 'luft' ? 0.75 : 0.28) : 1);
            vx = q.x * f;
            vz = q.z * f;
        }
        const r = s.stoffer.rute(j.x, j.z),
            // På is og olje glir du videre dit du var på vei.
            grep = luft
                ? 3.6
                : r && r.is > 0
                  ? r.olje > 0
                      ? 0.9
                      : 1.6
                  : r && r.olje > 0
                    ? 3.5
                    : svom
                      ? 5
                      : j.slag >= 0
                        ? 9
                        : 16,
            f = Math.min(1, dt * grep);
        this.v.x += (vx - this.v.x) * f;
        this.v.z += (vz - this.v.z) * f;
        const x0 = j.x,
            z0 = j.z,
            stengt = this.stykkevis(this.v.x * dt, this.v.z * dt);

        /* opp og ned */
        const flate = s.hule ? -1e9 : vannflate(j.x, j.z),
            g = this.stotte(j.x, j.z, j.y);
        if (!luft) {
            if (this.vilHoppe > 0) this.sprett(this.spranget);
            else if (!svom && g < j.y - 0.55 - Math.hypot(this.v.x, this.v.z) * dt * 1.2) {
                // Bakken ble borte under føttene.
                this.modus = 'luft';
                this.hoppet = false;
                this.vy = 0;
                this.sidenBakke = 0;
                this.fallFra = j.y;
            } else if (flate - g > 1.2 && j.y < flate + 0.3) {
                if (!svom) this.plask(0.6);
                this.modus = 'svom';
                j.y = bland(j.y, flate - 1.08 + Math.sin(s.naa * 2.1) * 0.05, Math.min(1, dt * 9));
            } else {
                if (svom) this.modus = 'gaa';
                j.y = bland(j.y, Math.max(g, flate - 1.05), 1 - Math.exp(-26 * dt));
                this.bratt(dt, q, x0, z0);
            }
        } else {
            this.sidenBakke += dt;
            if (this.vingen(dt)) return this.svev();
            // Hold inne for å hoppe høyere.
            const lett = this.vy > 0 && this.hoppet && s.styring.holdHopp ? 0.62 : 1;
            this.vy = Math.max(
                // Stjernehjorten daler ned, og Stormfuglen slipper deg ikke rett i bakken.
                this.ritt?.evne === 'svever' ? -4.2 : this.daler ? -7 : -34,
                this.vy - TYNGDE * lett * dt
            );
            if (this.vilHoppe > 0 && this.sidenBakke < 0.11 && !this.hoppet)
                this.sprett(this.spranget);
            j.y += this.vy * dt;
            this.fallFra = Math.max(this.fallFra, j.y);
            const under = this.stotte(j.x, j.z, Math.max(j.y, j.y - this.vy * dt) - TRINN + 0.05);
            if (flate - under > 1.2 && j.y < flate - 0.9) {
                this.plask(klem(-this.vy / 14, 0.3, 1.4));
                this.modus = 'svom';
                this.vy = 0;
                this.fallFra = j.y;
                this.daler = false;
            } else if (this.vy <= 0 && j.y <= under) this.land(under);
        }
        this.vegg(dt, q, stengt);
    }
    private daler = false;
    /** Slipper taket høyt oppe. Med vinge svever du. Uten daler du ned, som ei fjær. */
    slippLos() {
        if (this.harVinge) return this.svev();
        this.modus = 'luft';
        this.vy = 0;
        this.fallFra = this.s.jeg.y;
        this.daler = true;
        this.sidenBakke = 0.2;
    }
    private get spranget() {
        return HOPP * (this.ritt?.spenst ?? 1) * (kan(this.s.sp, 'hoyhopp') ? 1.22 : 1);
    }
    private sprett(v: number) {
        const j = this.s.jeg;
        if (this.modus === 'svom') v *= 0.75;
        this.modus = 'luft';
        this.hoppet = true;
        this.vy = v;
        this.sidenBakke = 0;
        this.vilHoppe = 0;
        this.fallFra = j.y;
        j.kvetsj = -0.14;
        lyd('hopp', 0.7);
        this.s.stov(j.x, j.y, j.z, 5);
    }
    /** Kastes opp, av en sopp eller en vindkule. */
    kastOpp(v: number) {
        this.sprett(v);
        this.hoppet = false;
        this.sidenBakke = 0.2;
    }
    private land(y: number) {
        const s = this.s,
            j = s.jeg,
            fall = this.fallFra - y,
            fart = -this.vy;
        j.y = y;
        const opp = s.hule ? s.haug.sprett(j.x, j.z, fart) : s.hoyder.sprett(j.x, j.z, y);
        if (opp) {
            this.stuper = false;
            j.kvetsj = 0.3;
            lyd('sprett', 0.8);
            return this.kastOpp(opp);
        }
        this.modus = 'gaa';
        this.vy = 0;
        this.blaast = 0;
        this.lukket = this.daler = false;
        j.kvetsj = klem(fart / 60, 0.06, 0.3);
        if (this.stuper) {
            this.stuper = false;
            if (!s.aktive.landet(fall)) s.smell(klem(fall, 1, 14));
            this.fallFra = y;
            return;
        }
        if (fart > 6) {
            s.stov(j.x, y, j.z, klem(fart, 4, 16));
            lyd('lande', klem(fart / 40, 0.08, 0.6));
        }
        // Bildet synker litt når knærne bøyer seg, mer jo hardere du lander.
        if (fart > 5) s.kamera.dytt(0, -1, 0, klem((fart - 4) / 70, 0.02, 0.3));
        if (fart > 16) {
            s.kamera.stot(klem((fart - 15) / 60, 0.04, 0.22));
            // Støvet går utover i en ring.
            s.stov(j.x, y, j.z, 12);
            lyd('dunk', klem((fart - 14) / 30, 0.1, 0.6));
        }
        // Et fall på mer enn sju meter gjør vondt. Høyt nivå i Klatre tåler mer.
        const taaler = (7 + niva(s.sp, 'klatre') * 0.12) * (kan(s.sp, 'kattefot') ? 2 : 1);
        // Noen dyr lander mykt, samme hvor høyt dere falt.
        const myk = this.ritt?.evne === 'myk' || this.ritt?.evne === 'svever';
        // Ved en klatrevei fanger tauet deg.
        if (
            fall > taaler &&
            fart > 17 &&
            !myk &&
            !(!s.hule && (vedKlatrevei(j.x, j.z) || s.by.vedTaarnet(j.x, j.z)))
        ) {
            // Et fall alene slår deg aldri ut. Fra en topp er det alltid en vei ned, også uten vinge.
            const u = s.usaarbar,
                n = Math.min(maksLiv(s.sp) * 0.75, 6 + (fall - taaler) * 3.4, s.sp.liv - 1);
            s.usaarbar = 0;
            // På øya svir det bare litt. Der er det lov å hoppe ned fra alt for å se hva som skjer.
            const vondt = paaOya(s.sp) ? Math.min(n, s.sp.liv * 0.2) : n;
            if (vondt >= 1) s.skadet(vondt, j.x, j.z, 0);
            s.usaarbar = Math.max(u, s.usaarbar);
        }
        this.fallFra = y;
    }
    private plask(v: number) {
        const j = this.s.jeg;
        lyd('skvulp', v);
        this.s.effekter.sprut(j.x, j.y + 0.9, j.z, 10 + v * 16, ['#e8fbff', '#9fdcf0', '#ffffff'], {
            fart: 2 + v * 3,
            opp: 3 + v * 4,
            s: 0.16,
            liv: 0.7,
        });
    }
    /** På ryggen av et raskt dyr er ett bilde lengre enn en mur er tykk. Da går vi i flere små steg. */
    private stykkevis(dx: number, dz: number) {
        const n = Math.ceil(Math.hypot(dx, dz) / 0.4),
            ut = { bakke: false, vegg: false };
        for (let i = 0; i < Math.max(1, n); i++) {
            const q = this.flytt(dx / Math.max(1, n), dz / Math.max(1, n));
            ut.bakke ||= q.bakke;
            ut.vegg ||= q.vegg;
        }
        return ut;
    }
    /** Flytter bortover og stopper mot vegger. Svarer med hvor brattheten stoppet deg. */
    private flytt(dx: number, dz: number): { bakke: boolean; vegg: boolean } {
        const s = this.s,
            j = s.jeg,
            p = { x: j.x + dx, z: j.z + dz },
            ut = { bakke: false, vegg: false };
        if (this.paaKanten(dx, dz) || this.stansPaaKanten(dx, dz)) return ut;
        // I borgene er det veggene som stopper deg. Gulvet der er aldri for bratt.
        if (!s.hule && !borgVed(j.x, j.z)) {
            const l = Math.hypot(dx, dz) || 1,
                // Geita går rett opp der andre må klatre.
                klatrer = this.ritt?.evne === 'klatrer',
                h0 = bakke(j.x, j.z),
                foran = bakke(j.x + (dx / l) * 0.9, j.z + (dz / l) * 0.9),
                // På øya hopper du deg ikke oppover berget. Det er for bratt til veien rundt er åpen.
                // Oppå ei bru eller ei brygge er det golvet som teller, og ikke bakken langt under.
                oya = paaOya(s.sp) && (s.hoyder.stotte(j.x, j.z, j.y + 0.3) ?? h0) < h0 + 0.4,
                stigning = (foran - (oya ? h0 : Math.max(j.y, h0))) / 0.9;
            // Og ingen sniker seg skrått opp der det er for bratt å gå rett.
            const forBratt =
                stigning > (oya ? 1 : klatrer ? 2.6 : BRATT) ||
                (oya && stigning > 0.1 && this.helling(j.x, j.z).m > 1.25);
            if (forBratt) {
                ut.bakke = true;
                // Gli langs berget i stedet for å stå bom fast.
                const g = this.helling(j.x, j.z),
                    inn = (dx * g.x + dz * g.z) / (g.m || 1);
                if (inn > 0 && g.m > 0.01) {
                    p.x = j.x + dx - (g.x / g.m) * inn;
                    p.z = j.z + dz - (g.z / g.m) * inn;
                }
                if (bakke(p.x, p.z) - Math.max(j.y, h0) > 0.5) return ut;
            } else if (stigning > 0.45 && !klatrer) {
                const k = 1 - (stigning - 0.45) * 0.8;
                p.x = j.x + dx * k;
                p.z = j.z + dz * k;
            }
        }
        const bx = p.x,
            bz = p.z;
        s.kolliderer(p, 0.35, j.y);
        ut.vegg = Math.hypot(p.x - bx, p.z - bz) > 0.002;
        j.x = p.x;
        j.z = p.z;
        return ut;
    }
    /** Før vingen er hentet, går ingen utfor Utkikken: du vakler på kanten og trekker deg inn. */
    private paaKanten(dx: number, dz: number) {
        const j = this.s.jeg,
            l = Math.hypot(dx, dz);
        if (this.harVinge || l < 1e-4 || this.s.hule) return false;
        if (Math.hypot(j.x - UTKIKKEN.x, j.z - UTKIKKEN.z) > 45) return false;
        const g = bakke(j.x, j.z),
            foran = (a: number) => g - bakke(j.x + (dx / l) * a, j.z + (dz / l) * a);
        if (g < UTKIKKEN.topp - 9 || foran(0.7) < 0.8 || foran(2) < 2.6) return false;
        this.v.x = (-dx / l) * 2.6;
        this.v.z = (-dz / l) * 2.6;
        j.rull = 0;
        if (!j.vakler) {
            j.vakler = 1;
            lyd('snubl', 0.7);
            this.s.effekter.sprut(
                j.x + (dx / l) * 0.6,
                j.y + 0.05,
                j.z + (dz / l) * 0.6,
                7,
                ['#cbb68f', '#9a8f86'],
                { fart: 1.6, opp: 1, s: 0.13, liv: 0.9, g: 12 }
            );
        }
        return true;
    }
    /** Du kom nettopp opp, og holder fortsatt spaken fram. Da går du ikke rett ut på andre siden. */
    private stansPaaKanten(dx: number, dz: number) {
        const s = this.s,
            j = s.jeg,
            l = Math.hypot(dx, dz);
        if (!this.oppe || this.modus !== 'gaa' || l < 1e-4) return false;
        const x = j.x + (dx / l) * 0.3,
            z = j.z + (dz / l) * 0.3;
        if (j.y - this.stotte(x, z, j.y) < 1.4) return false;
        this.v.x = this.v.z = 0;
        return true;
    }
    private G = { x: 0, z: 0, m: 0 };
    /** Hvor bratt bakken er, og hvilken vei som er opp. */
    private helling(x: number, z: number) {
        const e = 0.9,
            g = this.G;
        if (borgVed(x, z, 1)) {
            g.x = g.z = g.m = 0;
            return g;
        }
        g.x = (bakke(x + e, z) - bakke(x - e, z)) / (2 * e);
        g.z = (bakke(x, z + e) - bakke(x, z - e)) / (2 * e);
        g.m = Math.hypot(g.x, g.z);
        return g;
    }
    /** Står du i en bratt skrent uten å klatre, sklir du ned. */
    private bratt(dt: number, q: { l: number; x: number; z: number }, x0: number, z0: number) {
        const s = this.s,
            j = s.jeg;
        if (s.hule || j.y - bakke(j.x, j.z) > 0.3) return;
        const g = this.helling(j.x, j.z);
        if (g.m < 1.35 || this.ritt?.evne === 'klatrer') return;
        const opp = q.l > 0.2 ? (q.x * g.x + q.z * g.z) / g.m : 0;
        // Presser du oppover, står du støtt til du har fått tak.
        if (opp > 0.6 && !this.slapp && !this.slaass && !paaOya(s.sp)) {
            this.v.x *= 1 - Math.min(1, dt * 12);
            this.v.z *= 1 - Math.min(1, dt * 12);
            return;
        }
        const f = Math.min(9, 3 + g.m * 2.4);
        this.v.x = bland(this.v.x, (-g.x / g.m) * f, Math.min(1, dt * 8));
        this.v.z = bland(this.v.z, (-g.z / g.m) * f, Math.min(1, dt * 8));
        if (Math.hypot(j.x - x0, j.z - z0) > 0.04 && s.rgn() < 0.5) s.stov(j.x, j.y, j.z, 2);
    }
    /** Midt i en kamp tar du aldri tak i noe. Er du på flukt, kan du hoppe mot berget og komme unna. */
    private get slaass() {
        return this.s.blikk.kamp > 0.35 && (this.modus !== 'luft' || this.s.siden < 3);
    }
    /**
     * Klatring er noe du velger: du hopper mot veggen, eller holder rett mot den en liten stund.
     * Hus, porter, boder og lykter klatrer ingen i.
     */
    private vegg(
        dt: number,
        q: { l: number; x: number; z: number },
        stengt: { bakke: boolean; vegg: boolean }
    ) {
        const s = this.s,
            j = s.jeg,
            luft = this.modus === 'luft';
        if (s.hule || q.l < 0.4 || this.slapp || j.rull > 0 || j.slag >= 0 || this.slaass) {
            this.dytter = 0;
            return;
        }
        let mot = 0,
            bare = false;
        // Rundt åpningen til en hule klatrer ingen. Trykker du mot berget der, glir du mot døra.
        const munning = vedMunning(j.x, j.z);
        if (munning) {
            this.dytter = 0;
            const v = !luft && (stengt.bakke || stengt.vegg) && motAapningen(munning, j.x, j.z);
            if (v && v.x * q.x + v.z * q.z > -0.4) {
                j.x += v.x * dt * 3.2;
                j.z += v.z * dt * 3.2;
            }
            return;
        }
        const her = this.helling(j.x, j.z),
            skrent = !luft && her.m > 1.3 && j.y - bakke(j.x, j.z) < 0.3;
        if (stengt.bakke || skrent) {
            const g = skrent ? her : this.helling(j.x + q.x * 0.6, j.z + q.z * 0.6);
            if (g.m > 0.9) mot = (q.x * g.x + q.z * g.z) / g.m;
        }
        if (stengt.vegg && mot < 0.6) {
            const v = s.hoyder.naer(j, 0.35 + 0.1, j.y + 0.25);
            if (v && v.topp - j.y > TRINN) mot = -(v.nx * q.x + v.nz * q.z);
            // Lave steiner og stokker kommer du over uten å klatre.
            if (
                v &&
                mot > 0.7 &&
                v.topp - j.y < 1.25 &&
                !luft &&
                !this.oppe &&
                this.dytter > 0.12
            ) {
                this.sprett(Math.sqrt(2 * TYNGDE * (v.topp - j.y + 0.35)));
                this.dytter = 0;
                return;
            }
            // Nesten over i et hopp: dra deg opp på kanten.
            if (v && mot > 0.6 && luft && v.topp - j.y < 1 && this.vy < 3)
                return this.overKanten(v);
            // En grunnmur går du opp på, men du klatrer ikke i den.
            bare = !!v && (v.lav || (!!v.hopp && !luft));
            if (!v && s.hoyder.forGlatt(j, j.y + 0.25)) this.skli(dt);
        }
        this.dytter = mot > (luft ? 0.55 : 0.8) ? this.dytter + dt : 0;
        if (!bare && this.dytter > (luft ? 0.04 : 0.4)) this.taTak();
    }
    private sklir = 0;
    /** Veggen er blank: hendene glipper, og du får vite hvorfor. */
    private skli(dt: number) {
        const s = this.s,
            j = s.jeg,
            for_ = this.sklir;
        this.sklir += dt;
        if (Math.floor(this.sklir / 0.55) === Math.floor(for_ / 0.55)) return;
        j.kvetsj = 0.05;
        s.stov(j.x + Math.sin(j.r) * 0.4, j.y + 1.1, j.z + Math.cos(j.r) * 0.4, 3);
        lyd('rull', 0.35);
        if (for_ < 0.55 && s.naa - this.sagt > 25) {
            this.sagt = s.naa;
            s.tavle.si('Denne veggen er for glatt til å klatre i.');
        }
    }
    private sagt = -99;
    /** Veggen eller skrenten rett foran deg, om den er høy nok og går an å ta tak i nå. */
    private foran() {
        const s = this.s,
            j = s.jeg;
        if (this.modus !== 'gaa' || s.hule || this.slapp || this.slaass || this.ritt) return null;
        if (paaOya(s.sp) || j.rull > 0 || vedMunning(j.x, j.z)) return null;
        const dx = Math.sin(j.r),
            dz = Math.cos(j.r),
            v = s.hoyder.naer(j, 1.1, j.y + 0.25);
        if (v && !v.lav && v.topp - j.y > 1.6 && -(v.nx * dx + v.nz * dz) > 0.6)
            return { vegg: true, x: -v.nx, z: -v.nz };
        const g = this.helling(j.x + dx * 0.9, j.z + dz * 0.9);
        if (
            g.m > BRATT &&
            (g.x * dx + g.z * dz) / g.m > 0.6 &&
            bakke(j.x + dx * 2, j.z + dz * 2) - j.y > 1.8
        )
            return { vegg: false, x: dx, z: dz };
        return null;
    }
    kanTaTak() {
        return !!this.foran();
    }
    /** «Klatre»-knappen: gå det siste skrittet inn til veggen, og ta tak. */
    klatreHer() {
        const q = this.foran(),
            s = this.s,
            j = s.jeg;
        if (!q) return;
        for (let i = 0; i < 12 && q.vegg && !s.hoyder.naer(j, 0.55, j.y + 0.02); i++) {
            j.x += q.x * 0.08;
            j.z += q.z * 0.08;
        }
        j.r = j.vilR = Math.atan2(q.x, q.z);
        this.taTak();
    }
    /** Satt rett ned på bakken, uten å falle. */
    landet() {
        this.modus = 'gaa';
        this.v.x = this.v.z = this.vy = 0;
        this.fallFra = this.s.jeg.y;
    }
    /** Slik spaken sto da du tok tak. Så lenge du holder den slik, er det rett opp. */
    private grep = { x: 0, y: 1 };
    private taTak() {
        // På øya klatrer ingen ennå. Berget er for bratt, og veien videre er noe du lager.
        if (paaOya(this.s.sp)) return void (this.dytter = 0);
        if (this.modus === 'svom') this.plask(0.3);
        this.modus = 'klatre';
        this.vy = 0;
        this.dytter = this.sklir = 0;
        this.takk = 0;
        const { x, y } = this.s.styring.gaa,
            l = Math.hypot(x, y);
        this.grep.x = l > 0.2 ? x / l : 0;
        this.grep.y = l > 0.2 ? y / l : 1;
        this.s.jeg.slag = -1;
        this.v.x = this.v.z = 0;
        this.fallFra = this.s.jeg.y;
        lyd('rull', 0.3);
    }
    /** Fram på spaken er opp, uansett hvor kameraet står. */
    private spaken() {
        const { x, y } = this.s.styring.gaa,
            l = Math.min(1, Math.hypot(x, y));
        if (l < 0.15) return { opp: 0, bort: 0, l: 0 };
        if (this.grep.y !== 1 && (x * this.grep.x + y * this.grep.y) / l > 0.8)
            return { opp: l, bort: 0, l };
        this.grep.x = 0;
        this.grep.y = 1;
        return { opp: y, bort: x, l };
    }
    /** Oppe: du blir stående på kanten til du slipper spaken og går videre selv. */
    private oppe = false;
    private overKanten(v: { nx: number; nz: number; topp: number }) {
        const j = this.s.jeg;
        j.y = v.topp + 0.02;
        j.x -= v.nx * 0.5;
        j.z -= v.nz * 0.5;
        this.paaToppen();
        this.v.x = this.v.z = 0;
    }
    private paaToppen() {
        const j = this.s.jeg;
        this.modus = 'gaa';
        this.vy = 0;
        this.fallFra = j.y;
        this.oppe = true;
        j.kvetsj = 0.1;
        lyd('rull', 0.4);
    }
    private klatre(dt: number) {
        const s = this.s,
            j = s.jeg,
            q = this.spaken(),
            niv = niva(s.sp, 'klatre'),
            sprang = this.takk > 0,
            // Et tau fra buen, eller tak som er tryllet fram.
            tak = s.takene.ved(j.x, j.z);
        this.takk -= dt;
        const fart =
                (2.5 + niv * 0.022) *
                (kan(s.sp, 'fjellgeit') ? 1.7 : 1) *
                (sprang ? 3.4 : 1) *
                (tak === 'tau' ? 2.3 : tak ? 1.5 : 1),
            opp = sprang ? 1 : q.opp;
        if (!sprang && !tak)
            this.bruk(
                (q.l > 0.2 ? 8.5 - niv * 0.035 : 1.6) *
                    (kan(s.sp, 'godtgrep') ? 0.7 : 1) *
                    // Sydde klær veier lite.
                    klatrepust(s.sp.utstyr) *
                    dt
            );
        if (this.slapp) return this.slipp();
        const y0 = j.y,
            v = s.hoyder.naer(j, 0.35 + 0.28, j.y + 0.02);
        if (v) {
            // En loddrett vegg.
            j.vilR = Math.atan2(-v.nx, -v.nz);
            j.y += opp * fart * dt;
            const p = {
                x: j.x + v.nz * q.bort * fart * 0.8 * dt - v.nx * 0.12,
                z: j.z - v.nx * q.bort * fart * 0.8 * dt - v.nz * 0.12,
            };
            s.kolliderer(p, 0.35, Math.min(j.y, v.topp - 0.2));
            j.x = p.x;
            j.z = p.z;
            if (j.y >= v.topp - 0.12) {
                const over = s.hoyder.naer(j, 0.6, v.topp + 0.3);
                if (!over || over.topp <= v.topp + 0.05) return this.overKanten(v);
            }
            const g = this.stotte(j.x, j.z, j.y - TRINN + 0.1);
            if (j.y <= g + 0.02 && opp < 0) {
                j.y = g;
                this.modus = 'gaa';
            }
        } else {
            // Ved foten av berget er det bratt først et lite skritt fram.
            const her = this.helling(j.x, j.z).m,
                r = Math.hypot(this.G.x, this.G.z) > 0.05 ? Math.atan2(this.G.x, this.G.z) : j.vilR,
                fram = this.helling(j.x + Math.sin(r) * 0.7, j.z + Math.cos(r) * 0.7).m,
                g = her >= fram ? this.helling(j.x, j.z) : this.G;
            if (g.m < 0.88 || j.y - bakke(j.x, j.z) > 1.2) {
                const kant = j.y - bakke(j.x, j.z) < 1.2 && opp > 0;
                this.modus = 'gaa';
                this.fallFra = j.y;
                if (kant) {
                    this.paaToppen();
                    this.v.x = Math.sin(j.r) * 1.6;
                    this.v.z = Math.cos(j.r) * 1.6;
                }
                if (this.over() > 0.6) this.slipp();
                return;
            }
            const ux = g.x / g.m,
                uz = g.z / g.m,
                h = (opp * fart * dt) / Math.sqrt(1 + g.m * g.m),
                b = q.bort * fart * 0.8 * dt;
            j.vilR = Math.atan2(ux, uz);
            const p = { x: j.x + ux * h - uz * b, z: j.z + uz * h + ux * b };
            s.kolliderer(p, 0.35, j.y);
            j.x = p.x;
            j.z = p.z;
            j.y = bakke(j.x, j.z);
            // Tilbake nede på flat mark.
            if (opp < 0 && her < 0.6) this.modus = 'gaa';
        }
        this.fallFra = j.y;
        this.sidenBakke = 0.2;
        const steg = Math.abs(j.y - y0);
        j.fase += steg * 3.2 + (q.l > 0.2 && steg < 0.004 ? dt * 5 : 0);
        this.ovd(j.x, j.y, j.z, y0);
        if (this.klatret > 1.5) {
            this.klatret -= 1.5;
            s.gaXpStille('klatre', 3);
            gjor(s.sp, 'klatret', 3);
            s.stov(j.x, j.y, j.z, 2);
        }
    }
    /**
     * Du øver bare når du kommer høyere enn du har vært her før. Opp og ned i den samme veggen gir ingenting, så
     * den som vil bli god, må finne nye berg.
     */
    private ovd(x: number, y: number, z: number, y0: number) {
        const k = `${Math.round(x / 24)},${Math.round(z / 24)}${this.s.hule ? 'h' : ''}`,
            hoyest = this.vaert.get(k) ?? -1e9;
        if (y <= hoyest) return;
        this.klatret += Math.max(0, y - Math.max(y0, hoyest));
        this.vaert.set(k, y);
    }
    private vaert = new Map<string, number>();
    private sveve(dt: number, q: { l: number; x: number; z: number; kropp: number }) {
        const s = this.s,
            j = s.jeg,
            niv = niva(s.sp, 'klatre');
        this.bruk((1.9 - niv * 0.01) * klatrepust(this.s.sp.utstyr) * dt);
        // Først når du har kommet et stykke, har du skjønt det.
        if (this.vindtid < 4 && this.vindtid + dt >= 4) gjor(s.sp, 'svevd');
        this.vindtid += dt;
        if (q.l > 0.15 || s.front.paa) j.vilR = q.kropp;
        // Slipp knappen og hold den inne igjen, så stuper du. Vingen retter seg ut før bakken kommer.
        this.holdt = !s.styring.holdHopp ? 0 : this.holdt < 0 ? -1 : this.holdt + dt;
        const oppe = this.over(),
            ned =
                this.holdt > (kan(s.sp, 'vindkast') ? 0.4 : 0.2) && oppe + this.vy * 0.75 > 3
                    ? 1
                    : 0;
        if (!ned && this.stupt > 0.5) this.sving = 0.55;
        this.stupt = klem(this.stupt + (ned ? dt * 2.6 : -dt * 4), 0, 1);
        this.sving -= dt;
        const fram = 9.6 + niv * 0.02,
            fart = bland(
                (q.l > 0.15 ? fram * (0.75 + 0.25 * q.l) : fram * 0.72) * (this.slapp ? 0.7 : 1),
                17.5,
                this.stupt
            ),
            f = Math.min(1, dt * 1.9);
        const vind = ned ? null : (s.falk.medvind(fart) ?? s.apning.medvind(fart));
        if (vind) this.styrMot(vind.r, dt, q.l);
        this.v.x += (Math.sin(j.r) * fart + (vind ? Math.sin(vind.r) * 3 : 0) - this.v.x) * f;
        this.v.z += (Math.cos(j.r) * fart + (vind ? Math.cos(vind.r) * 3 : 0) - this.v.z) * f;
        const loft = s.oppdrift(j.x, j.y, j.z);
        const synk = kan(s.sp, 'silkeseil') ? -0.95 : kan(s.sp, 'seil') ? -1.35 : -1.75;
        // Er du helt sliten, daler du fortere. Men vingen slipper deg aldri.
        const vil = ned
            ? -14
            : this.sving > 0 && !this.slapp
              ? 3.4
              : loft > 0
                ? loft
                : this.slapp
                  ? -5.5
                  : vind
                    ? vind.vy
                    : synk;
        this.vy = bland(this.vy, vil, Math.min(1, dt * (loft > 0 && !ned ? 2 : ned ? 2.6 : 4)));
        const y1 = j.y + this.vy * dt,
            p = { x: j.x + this.v.x * dt, z: j.z + this.v.z * dt };
        s.kolliderer(p, 0.35, y1);
        // Flyr du inn i en bergvegg, tar du tak. Er du for sliten, siger du ned langs den.
        const h = bakke(p.x, p.z);
        if (h > y1 + 0.7) {
            j.y = y1;
            if (!this.slapp) return this.taTak();
            this.v.x = this.v.z = 0;
            p.x = j.x;
            p.z = j.z;
        }
        const vegg = Math.hypot(p.x - j.x - this.v.x * dt, p.z - j.z - this.v.z * dt) > 0.01;
        j.x = p.x;
        j.z = p.z;
        j.y = y1;
        if (vegg && !this.slapp) {
            const v = s.hoyder.naer(j, 0.5, j.y + 0.25);
            if (v && !v.lav) return this.taTak();
        }
        const g = this.stotte(j.x, j.z, j.y - TRINN + 0.15),
            flate = vannflate(j.x, j.z);
        if (flate - g > 1.2 && j.y < flate - 0.7) {
            this.plask(0.8);
            this.modus = 'svom';
            this.vy = 0;
        } else if (j.y <= g) {
            this.fallFra = g;
            this.vy = -4;
            this.land(g);
        }
        this.fallFra = j.y;
        s.gaMeter('svev', Math.hypot(this.v.x, this.v.z) * dt);
    }
    /** Vinden snur deg mykt den veien du skal, så lenge du ikke svinger selv. */
    private styrMot(r: number, dt: number, l: number) {
        const { front, kamera, styring, jeg } = this.s;
        if (styring.hoyre || styring.snu || Math.abs(styring.gaa.x) > 0.35) return;
        const mot = (v: number) => klem(vinkel(v, r) * 1.4, -0.8, 0.8) * dt;
        if (front.paa) front.v += mot(front.v);
        // Med spaken flyr du dit kameraet ser.
        else if (l > 0.15) kamera.vend += mot(kamera.vend);
        else jeg.vilR += mot(jeg.vilR);
    }
    /** Hvor lenge hoppknappen er holdt inne i lufta. -1 til den er sluppet etter at vingen slo ut. */
    private holdt = -1;
    /** 0-1: hvor mye du stuper. */
    private stupt = 0;
    /** Farten fra stupet løfter deg litt når du retter deg ut. */
    private sving = 0;
    /** Det figuren trenger for å se riktig ut. */
    private figuren(dt: number, q: { l: number }) {
        const s = this.s,
            j = s.jeg,
            fart = Math.hypot(this.v.x, this.v.z),
            mot = (n: number, m: number, f = 10) => n + (m - n) * Math.min(1, dt * f);
        // Vakler du på en kant, slår du ut med armene som når du faller.
        const vakler = (j.vakler = Math.max(0, (j.vakler ?? 0) - dt * 1.4));
        j.vy = vakler ? -3 : this.vy;
        j.luft = mot(j.luft, this.modus === 'luft' ? 1 : Math.min(1, vakler * 1.6), 14);
        j.klatrer = mot(j.klatrer, this.modus === 'klatre' ? 1 : 0, 14);
        j.svever = mot(j.svever, this.modus === 'sveve' ? 1 : 0, 9);
        if (this.modus !== 'sveve') this.stupt = 0;
        j.stuper = this.stupt;
        j.svommer = mot(j.svommer, this.modus === 'svom' ? 1 : 0, 9);
        const gaar = this.modus === 'gaa' || this.modus === 'svom',
            m = klem(q.l > 0.05 && gaar ? fart / 6 : 0, 0, 1.3);
        j.fart += (m - j.fart) * Math.min(1, dt * 12);
        const for_ = j.fase;
        // Svømmetakene holder sin egen takt.
        const takt = this.modus === 'svom' ? 6 + 8.2 * j.fart : gangtakt(j.fart);
        if (gaar) j.fase += dt * takt * (j.fart > 0.05 ? (s.front.bak ? -1 : 1) : 0);
        // Føttene settes ned hver halve runde (se scene/gang.ts). Da kommer lyden og støvet.
        if (
            this.modus === 'gaa' &&
            j.fart > 0.5 &&
            j.rull <= 0 &&
            Math.floor(for_ / Math.PI) !== Math.floor(j.fase / Math.PI)
        ) {
            s.stov(j.x, j.y, j.z, 1);
            lyd('steg', 0.22 * j.fart);
        }
        drei(
            j,
            dt,
            this.modus === 'sveve' ? 2.3 : this.modus === 'luft' ? 7 : j.slag >= 0 ? 26 : 14
        );
        if (j.slag >= 0) {
            const t = j.slag;
            // Hanskene gir godt grep om skaftet når du hogger og hakker, men ikke når du slåss.
            const grep = s.slagpaa === 'ting' ? 1 + HANSKER[s.sp.utstyr.hansker].pluss : 1;
            // Buen tar litt lenger tid å spenne enn sverdet å svinge.
            const tid =
                j.holder === 'bue'
                    ? SLAGTID * (kan(s.sp, 'hurtigskudd') ? 1.3 : 1.5)
                    : j.holder === 'tohand'
                      ? SLAGTID * 1.6
                      : s.tungtHugg()
                        ? SLAGTID * TUNG.tid
                        : SLAGTID;
            j.slag += (dt * grep) / (j.kombo === 3 ? tid * 1.25 : tid);
            const slipp = j.holder === 'bue' ? SLIPP : 0.4;
            if (t < slipp && j.slag >= slipp) s.treff();
            if (j.slag >= 1) {
                j.slag = -1;
                s.siden = 0;
            }
        } else if (s.siden > 1.6) j.holder = null;
        j.kast = Math.max(0, j.kast - dt);
        j.blink = Math.max(0, j.blink - dt);
        j.kvetsj *= Math.exp(-9 * dt);
        j.bunt = klem(s.sp.sekk.filter((p) => p).length / Math.max(1, s.sp.sekk.length), 0, 1);
    }
}
