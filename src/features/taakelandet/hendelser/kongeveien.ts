// Folk på veien til Haugkallen. De står der eleven løper fram og tilbake for å gjøre seg klar:
//   Stråkongen, på sletta før Dalgrotta: noen barn har laget Haugkallen av høy. Slå ham, så snurrer
//   han og slår tilbake. Her lærer du å rulle uten å miste liv, og ett av barna løper gjerne med videre.
//   Krukkemakeren, midt mellom byen og Solbakken: hun låner deg krukker, og du kaster dem på kålhoder.
//   De som kom ut igjen, i skogen mellom byen og sletta: tre som prøvde før deg. De har suppe og dårlige unnskyldninger.
// Alt er bare ditt, og ingen kan miste liv her. Belønningen får du én gang om dagen.

import { lyd } from '../lyd';
import { NAVNLANGT, enSom, stedstall } from '../regler/byfolk';
import { BYRADIUS, DALGROTTA, bakke } from '../regler/kart';
import { gjor, maksLiv } from '../regler/spiller';
import { KONGEVEIEN } from '../regler/veifolk';
import { bland, jevn, klem, lagTilfeldig, vinkel } from '../regler/tall';
import { antall, type Ferdighet, type Tingen } from '../regler/ting';
import { felles } from '../scene/bygg';
import { drei, nyFigur, nyRolle, tilfeldigUtseende, type Figur } from '../scene/figur';
import type { Myk } from '../scene/myk';
import type { Rekvisitter } from '../scene/rekvisitter';
import { navngi } from '../scene/navnelapper';
import { fritt } from '../scene/ri';
import type { Bruk, Spill } from '../spill';
import { villyd } from '../villyd';
import type { Baal } from './rom';

type Sted = keyof typeof KONGEVEIEN;
/** Så langt når stråkongen med kølla. */
const REKKE = 4.6,
    VARSEL = 0.95,
    SVING = 0.42,
    HOY = ['#e8c96a', '#c9a25c', '#fff0b0'],
    velg = <X>(l: X[]) => l[Math.floor(Math.random() * l.length)],
    idag = () => Math.floor(Date.now() / 86400000);

export class Kongeveien {
    private s: Spill;
    private her = new Map<Sted, Post>();
    private vent = 0;
    /** Barnet som løper sammen med deg. Det blir med også når posten er langt unna. */
    private lop: Lopekompis | null = null;
    constructor(s: Spill) {
        this.s = s;
    }
    private finn() {
        const { s } = this,
            j = s.jeg,
            langt = s.hoy ? 105 : 66;
        for (const id of Object.keys(KONGEVEIEN) as Sted[]) {
            const p = KONGEVEIEN[id],
                d = Math.hypot(p.x - j.x, p.z - j.z);
            if (d > langt + 15) this.her.delete(id);
            if (d > langt || this.her.has(id) || !fritt(s, p.x, p.z)) continue;
            // Bor det noen her, flytter de seg ikke dit.
            if (s.samfunn.alleTeiger.some((t) => Math.hypot(t.x - p.x, t.z - p.z) < 30)) continue;
            s.natur.rydd(p.x, p.z, id === 'leir' ? 8 : 6.5);
            s.natur.glemGress(p.x, p.z, 5);
            this.her.set(
                id,
                id === 'konge'
                    ? new Straakongen(s, p, (f) => (this.lop ??= new Lopekompis(s, f)))
                    : id === 'krukker'
                      ? new Krukkemakeren(s, p)
                      : new Leiren(s, p)
            );
        }
    }
    steg(dt: number) {
        if ((this.vent -= dt) < 0) {
            this.vent = 0.7;
            this.finn();
        }
        for (const p of this.her.values()) p.steg(dt);
        if (this.lop?.steg(dt)) this.lop = null;
    }
    bruk(): Bruk {
        for (const p of this.her.values()) {
            const b = p.bruk();
            if (b) return b;
        }
        return null;
    }
    get baal(): Baal[] {
        return [...this.her.values()].flatMap((p) => p.baal);
    }
    tegn(ting: Rekvisitter, glo: Myk) {
        for (const p of this.her.values()) p.tegn(ting, glo);
        if (this.lop) this.s.folk.tegn(this.lop.f);
    }
}

/** Et sted med noen folk og et bål. */
class Post {
    readonly s: Spill;
    readonly x: number;
    readonly z: number;
    readonly y: number;
    readonly r: number;
    folk: Figur[] = [];
    baal: Baal[] = [];
    protected u: ReturnType<typeof lagTilfeldig>;
    private sagt = -9;
    constructor(s: Spill, p: { x: number; z: number; r: number }) {
        this.s = s;
        this.x = p.x;
        this.z = p.z;
        this.r = p.r;
        this.y = bakke(p.x, p.z);
        this.u = lagTilfeldig(Math.round(p.x * 7 + p.z));
    }
    ved(side: number, fram: number): [number, number] {
        const c = Math.cos(this.r),
            n = Math.sin(this.r);
        return [this.x + c * side + n * fram, this.z - n * side + c * fram];
    }
    /** `gjor` er det som står under navnet. */
    person(f: Figur, side: number, fram: number, stor = 1, gjor?: string) {
        [f.x, f.z] = this.ved(side, fram);
        navngi(f, enSom(f.hode, stedstall(f.x, f.z), gjor, NAVNLANGT.vei));
        f.y = this.s.gulv(f.x, f.z);
        f.stor = stor;
        f.bunt = this.u();
        f.r = f.vilR = Math.atan2(this.x - f.x, this.z - f.z);
        this.folk.push(f);
        return f;
    }
    tenn(side: number, fram: number, s = 0.85) {
        const [x, z] = this.ved(side, fram);
        this.baal.push({ x, y: bakke(x, z), z, s, brenner: true });
    }
    d(q: { x: number; z: number } = this) {
        return Math.hypot(this.s.jeg.x - q.x, this.s.jeg.z - q.z);
    }
    /** Med `rop` blir det hengende i kanten når den som roper, er utenfor bildet. */
    si(f: Figur, tekst: string, sek = 3, rop = false) {
        if (this.s.naa - this.sagt < 0.6) return;
        this.sagt = this.s.naa;
        const y = f.y + 0.75 + 1.6 * f.stor;
        this.s.tall.vis(tekst, f.x, y, f.z, rop ? 'tale rop' : 'tale', 1, sek, f);
    }
    /** Én gang om dagen får du noe. Svarer ja hvis det var i dag. */
    gave(id: string, l: [Tingen, number][], kobber: number, xp: [Ferdighet, number]) {
        const { s } = this,
            g = s.sp.gjort;
        if (g[id] === idag()) return false;
        g[id] = idag();
        const y = this.y + 1.2;
        for (const [t, n] of l) s.slippTing(t, n, this.x, y, this.z);
        if (kobber) s.faPenger(kobber, this.x, y, this.z);
        s.gaXp(...xp);
        lyd('skatt', 0.5);
        s.tavle.endret();
        return true;
    }
    legg(
        ting: Rekvisitter,
        navn: Parameters<Rekvisitter['legg']>[0],
        side: number,
        fram: number,
        r = 0,
        k = 1
    ) {
        const [x, z] = this.ved(side, fram);
        ting.legg(navn, x, bakke(x, z), z, this.r + r, k);
    }
    steg(dt: number) {
        for (const f of this.folk) {
            f.fart *= Math.exp(-8 * dt);
            drei(f, dt, 6);
            f.y = this.s.gulv(f.x, f.z);
        }
    }
    bruk(): Bruk {
        return null;
    }
    tegn(ting: Rekvisitter, glo: Myk) {
        void ting;
        void glo;
        for (const f of this.folk) this.s.folk.tegn(f);
    }
}

const barn = (u: () => number) => nyFigur({ ...tilfeldigUtseende(u), sekk: undefined });

/* ---------- stråkongen ---------- */
class Straakongen extends Post {
    private t: 'staar' | 'varsel' | 'sving' | 'faller' | 'nede' = 'staar';
    private tid = 0;
    /** Hvor mye han er vridd, og hvor mye han vugger etter et slag. */
    private vri = 0;
    private vugg = 0;
    private vuggfart = 0;
    /** Sekunder til han slår igjen. Han begynner først når du har slått ham. */
    private neste = 1e9;
    private slag = 0;
    private bommet = 0;
    private hakk = false;
    private hilst = false;
    /** Der hodet er når det har falt av. */
    private hode = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0 };
    private juble = 0;
    private bliMed: (f: Figur) => void;
    constructor(s: Spill, p: { x: number; z: number; r: number }, bliMed: (f: Figur) => void) {
        super(s, p);
        this.bliMed = bliMed;
        this.person(barn(this.u), -5.6, 2.4, 0.68);
        this.person(barn(this.u), -5.9, 0.4, 0.58);
        this.person(barn(this.u), 5.4, -2.2, 0.72);
        this.tenn(6.4, 0.6, 0.7);
    }
    private get slattEkte() {
        return !!this.s.sp.gjort['kjempe:dal'];
    }
    steg(dt: number) {
        super.steg(dt);
        const { s } = this,
            j = s.jeg,
            d = this.d();
        this.tid += dt;
        this.vuggfart += (-this.vugg * 90 - this.vuggfart * 5) * dt;
        this.vugg += this.vuggfart * dt;
        this.juble = Math.max(0, this.juble - dt);
        for (const f of this.folk) {
            f.vilR = Math.atan2((d < 22 ? j.x : this.x) - f.x, (d < 22 ? j.z : this.z) - f.z);
            f.gjor = this.juble > 0 ? 'juble' : !this.hilst && d < 26 ? 'vinke' : null;
            f.kvetsj = this.t === 'varsel' ? 0.12 : 0;
        }
        if (!this.hilst && d < 30) {
            this.hilst = true;
            const g = s.sp.gjort;
            this.si(
                this.folk[0],
                this.slattEkte
                    ? 'Det er deg! Du slo den ekte!'
                    : (g.rom ?? 0) >= 11
                      ? 'Slo han deg? Øv på denne!'
                      : 'Slå Haugkallen! Han er bare høy.',
                4,
                true
            );
        }
        if (this.t === 'nede') return this.reisOpp();
        if (this.t === 'faller') return this.fall(dt);
        // Du går ikke gjennom ham.
        if (d < 1.75 && d > 0.01) {
            j.x += ((j.x - this.x) / d) * (1.75 - d);
            j.z += ((j.z - this.z) / d) * (1.75 - d);
        }
        const slaar = j.slag >= 0.3 && j.slag < 0.8;
        if (
            slaar &&
            !this.hakk &&
            d < 3.6 &&
            Math.abs(vinkel(j.r, Math.atan2(this.x - j.x, this.z - j.z))) < 1.3
        )
            this.traff();
        this.hakk = slaar;
        if (this.t === 'staar') {
            // Han vender seg mot deg, så langt hjulet knirker.
            if (d < 14) this.vri += vinkel(this.r + this.vri, this.mot) * Math.min(1, dt * 2.5);
            if (d < 8 && (this.neste -= dt) < 0) {
                this.t = 'varsel';
                this.tid = 0;
                lyd('varsel', 0.8);
                villyd(s, 'knekk', this.x, this.z, 0.5, 40);
                this.si(this.folk[1], this.bommet ? 'NÅ!' : 'RULL!', 1);
            } else if (d > 12) this.neste = Math.max(this.neste, 1.4);
        } else if (this.t === 'varsel' && this.tid > VARSEL) {
            this.t = 'sving';
            this.tid = 0;
            lyd('sving', 1);
        } else if (this.t === 'sving') {
            if (this.tid - dt < SVING * 0.45 && this.tid >= SVING * 0.45) this.svinger(d);
            if (this.tid > SVING) {
                this.t = 'staar';
                this.tid = 0;
                this.neste = 1.9 + Math.random() * 1.1;
            }
        }
    }
    private get mot() {
        return Math.atan2(this.s.jeg.x - this.x, this.s.jeg.z - this.z);
    }
    private traff() {
        const { s } = this,
            tung = s.jeg.kombo === 3;
        this.slag++;
        this.vuggfart += tung ? 5 : 3;
        this.neste = Math.min(this.neste, 1.2);
        s.effekter.sprut(this.x, this.y + 1.8, this.z, tung ? 26 : 13, HOY, {
            fart: tung ? 5 : 3.4,
            opp: 5,
            s: 0.16,
            g: 5,
            liv: 1.1,
        });
        lyd(tung ? 'hardt' : 'treff', 0.7);
        if (this.slag >= 22 || (this.bommet >= 2 && this.slag >= 5)) this.velt();
    }
    /** Kølla går rundt. Den som ruller eller er langt nok unna, går fri. */
    private svinger(d: number) {
        const { s } = this,
            j = s.jeg;
        if (d > 11) return;
        if (d < REKKE && j.rull <= 0.02 && j.y < this.y + 1.5) {
            const l = d || 1;
            s.kropp.dytt(((j.x - this.x) / l) * 13, ((j.z - this.z) / l) * 13);
            s.kamera.stot(0.24);
            s.tall.vis('BONK!', j.x, j.y + 2, j.z, 'ord', 1.7, 1.1);
            lyd('dunk', 0.8);
            s.effekter.sprut(j.x, j.y + 1.2, j.z, 12, HOY, { fart: 4, opp: 4, s: 0.15 });
            villyd(s, 'fnis', this.folk[1].x, this.folk[1].z, 0.8, 40);
            this.si(
                velg(this.folk),
                velg(['Du må rulle når han løfter armen!', 'Bonk! Rull unna!', 'Han tok deg!'])
            );
        } else {
            this.bommet++;
            s.tall.vis('Bom!', this.x, this.y + 4.4, this.z, 'ord', 1.4, 1);
            this.juble = 1.4;
            this.si(velg(this.folk), velg(['Han bommet! Slå nå!', 'Ja! Slå mens han puster!']));
        }
    }
    private velt() {
        const { s } = this,
            v = this.mot + Math.PI;
        this.t = 'faller';
        this.tid = 0;
        this.juble = 5;
        this.hode = {
            x: this.x,
            y: this.y + 2.55,
            z: this.z,
            vx: Math.sin(v) * 3.4,
            vy: 9,
            vz: Math.cos(v) * 3.4,
            r: 0,
        };
        s.effekter.sprut(this.x, this.y + 2, this.z, 60, HOY, {
            fart: 6,
            opp: 8,
            s: 0.2,
            g: 5,
            liv: 1.8,
        });
        s.kamera.stot(0.22);
        lyd('hardt');
        gjor(s.sp, 'straakonge');
        const nytt = this.gave(
            'straadag',
            s.sp.gjort.straakonge! > 1
                ? [['ild', 1]]
                : [
                      ['ild', 2],
                      ['stek', 1],
                  ],
            s.sp.gjort.straakonge! > 1 ? 8 : 18,
            ['slaas', 30]
        );
        this.sagtFall = nytt ? 'HODET FALT AV! Du er klar!' : 'Hodet falt av! Igjen!';
        const f = this.folk[2];
        // Den største vil gjerne se den ekte.
        if (!this.slattEkte) {
            this.bliMed({ ...f, f: f.f });
            this.folk.splice(2, 1);
        }
    }
    private sagtFall = '';
    private fall(dt: number) {
        const h = this.hode,
            g = bakke(h.x, h.z) + 0.1;
        if (this.tid > 0.35 && this.sagtFall) {
            this.si(this.folk[0], this.sagtFall, 3.4);
            this.sagtFall = '';
        }
        h.vy -= 20 * dt;
        h.x += h.vx * dt;
        h.y += h.vy * dt;
        h.z += h.vz * dt;
        h.r += dt * Math.hypot(h.vx, h.vz) * 1.5;
        if (h.y < g) {
            h.y = g;
            if (h.vy < -3) villyd(this.s, 'trinn', h.x, h.z, 0.3, 30);
            h.vy = Math.abs(h.vy) > 3 ? -h.vy * 0.42 : 0;
            h.vx *= 0.7;
            h.vz *= 0.7;
        }
        if (this.tid > 6) this.t = 'nede';
    }
    /** Barna setter ham sammen igjen når du ikke står midt oppi det. */
    private reisOpp() {
        const d = this.d();
        if (this.tid < 14 || (d < 9 && this.tid < 40)) return;
        this.t = 'staar';
        this.tid = this.slag = this.bommet = 0;
        this.neste = 1e9;
        this.s.effekter.sprut(this.x, this.y + 1.4, this.z, 24, HOY, { fart: 3, opp: 4, s: 0.17 });
        if (d < 25) this.si(this.folk[0], 'Han er hel igjen! Nesten.');
    }
    tegn(ting: Rekvisitter, glo: Myk) {
        super.tegn(ting, glo);
        const K = 1.28,
            { x, y, z, tid } = this,
            nede = this.t === 'faller' ? jevn(tid, 0.1, 0.8) : this.t === 'nede' ? 1 : 0,
            // Han tar fart bakover, og så går han helt rundt.
            snurr =
                this.t === 'varsel'
                    ? -1.15 * jevn(tid, 0, VARSEL * 0.7)
                    : this.t === 'sving'
                      ? bland(-1.15, 6.283, jevn(tid, 0, SVING))
                      : 0,
            dirr = this.t === 'varsel' && tid > VARSEL * 0.55 ? Math.sin(tid * 70) * 0.03 : 0,
            r = this.r + this.vri + snurr + dirr,
            loft = this.t === 'varsel' ? 0.5 * jevn(tid, 0, 0.5) : this.t === 'sving' ? 0.05 : -0.5,
            hell = this.vugg * 0.12 + nede * 0.42,
            c = Math.cos(r),
            n = Math.sin(r),
            topp = (h: number, fram = 0): [number, number, number] => [
                x + n * (Math.sin(hell) * h + fram),
                y + Math.cos(hell) * h,
                z + c * (Math.sin(hell) * h + fram),
            ];
        ting.legg('straakonge', x, y, z, r, K, hell);
        if (nede < 0.05) ting.legg('straahode', ...topp(2.02 * K), r, K, hell + this.vugg * 0.08);
        else {
            const h = this.hode;
            ting.legg('straahode', h.x, h.y, h.z, r, K, h.r, h.r * 0.4);
        }
        const [ax, ay, az] = topp(1.66 * K);
        ting.legg(
            'straaarm',
            ax + c * 0.62 * K,
            ay,
            az - n * 0.62 * K,
            r,
            K,
            hell,
            bland(loft, -1.35, nede)
        );
        this.legg(ting, 'oksestubbe', 6.2, -3.4, 0.8);
        this.legg(ting, 'benk', -7.2, 1.4, 1.5);
    }
}

/* ---------- barnet som løper sammen med deg ---------- */
const PRAT = [
        'Jeg blir med! Nesten helt fram.',
        'Bestefar sier at han hater ild i skjegget.',
        'Jeg skal også slåss mot kjemper. Når jeg blir ni.',
        'Kan jeg få kølla hans etterpå?',
        'Ikke så fort! Jo, fortere!',
        'Tar du med lue? Det er kaldt der nede.',
    ],
    HJEM = [
        'Skal du til Klokkeheim? Jeg vil også!',
        'Jeg taper også hele tida. Det går over.',
        'Kjøp suppe! Masse suppe!',
        'Han blir trøtt når han har slått. Slå da!',
        'Førstemann til porten!',
    ];
class Lopekompis {
    readonly f: Figur;
    private s: Spill;
    private n = 0;
    private neste = 1.2;
    private tid = 0;
    private redd = 0;
    private slutt = 0;
    private sist = 0;
    constructor(s: Spill, f: Figur) {
        this.s = s;
        this.f = f;
        this.sist = Math.hypot(s.jeg.x - DALGROTTA.x, s.jeg.z - DALGROTTA.z);
    }
    private si(t: string) {
        const { f } = this;
        this.s.tall.vis(t, f.x, f.y + 0.75 + 1.6 * f.stor, f.z, 'tale', 1, 3.4, f);
    }
    /** Svarer ja når barnet er borte. */
    steg(dt: number): boolean {
        const { s, f } = this,
            j = s.jeg,
            d = Math.hypot(j.x - f.x, j.z - f.z),
            hule = Math.hypot(f.x - DALGROTTA.x, f.z - DALGROTTA.z);
        this.tid += dt;
        if (s.hule || d > 60 || this.tid > 200) return true;
        const m = s.fiender.liste.some(
            (k) => k.t !== 'dod' && Math.hypot(k.x - f.x, k.z - f.z) < 15
        );
        if (m && this.redd <= 0 && !this.slutt) {
            this.si('Aaah! Ta dem du!');
            villyd(s, 'rop', f.x, f.z, 0.6, 50);
        }
        this.redd = m ? 2.5 : this.redd - dt;
        if (!this.slutt && (hule < 66 || Math.hypot(f.x, f.z) < BYRADIUS + 14)) {
            this.slutt = this.tid;
            this.si(
                hule < 66
                    ? 'Her stopper jeg. Mamma sa det. Lykke til!'
                    : 'Jeg må hjem og spise. Lykke til!'
            );
        }
        if (this.slutt) {
            f.gjor = 'vinke';
            f.fart *= Math.exp(-8 * dt);
            f.vilR = Math.atan2(j.x - f.x, j.z - f.z);
            drei(f, dt, 7);
            return d > 38 && this.tid - this.slutt > 4;
        }
        // Løper ved siden av deg, litt foran, så du ser det.
        const v = s.farten > 1.5 ? s.fartsretning : j.r,
            mx = j.x + Math.cos(v) * 1.9 + Math.sin(v) * 1.6,
            mz = j.z - Math.sin(v) * 1.9 + Math.cos(v) * 1.6,
            e = Math.hypot(mx - f.x, mz - f.z);
        f.gjor = null;
        if (this.redd > 0) {
            f.kvetsj = Math.max(f.kvetsj, 0.2);
            f.fart *= Math.exp(-8 * dt);
        } else if (e > 0.5) {
            const fart = klem(e * 2.4, 1.5, 11);
            f.vilR = e > 1.4 ? Math.atan2(mx - f.x, mz - f.z) : v;
            const p = {
                x: f.x + ((mx - f.x) / e) * Math.min(e, fart * dt),
                z: f.z + ((mz - f.z) / e) * Math.min(e, fart * dt),
            };
            s.kolliderer(p, 0.3);
            const gikk = Math.hypot(p.x - f.x, p.z - f.z) / (dt || 1);
            f.x = p.x;
            f.z = p.z;
            f.fart += (Math.min(1.5, gikk / 5) - f.fart) * Math.min(1, dt * 8);
            f.fase += dt * (5 + gikk * 1.9);
        } else {
            f.fart *= Math.exp(-6 * dt);
            f.vilR = Math.atan2(j.x - f.x, j.z - f.z);
        }
        f.y = s.gulv(f.x, f.z);
        drei(f, dt, 9);
        if ((this.neste -= dt) < 0 && this.redd <= 0 && d < 14) {
            const naa = Math.hypot(j.x - DALGROTTA.x, j.z - DALGROTTA.z),
                l = naa > this.sist + 8 ? HJEM : PRAT;
            this.sist = naa;
            this.si(l[this.n++ % l.length]);
            this.neste = 7.5 + Math.random() * 3;
        }
        return false;
    }
}

/* ---------- krukkemakeren ---------- */
const MAAL: [side: number, fram: number][] = [
    [-3.4, 13],
    [0.6, 15],
    [4.2, 12.4],
];
class Krukkemakeren extends Post {
    private maal = MAAL.map(([a, b]) => {
        const [x, z] = this.ved(a, b);
        return { x, z, y: bakke(x, z), t: 0 };
    });
    private hilst = false;
    private ferdig = 0;
    private ny = 0;
    constructor(s: Spill, p: { x: number; z: number; r: number }) {
        super(s, p);
        const f = this.person(nyRolle('marked'), 1.1, -0.4, 1, 'Selger krukker');
        f.vilR = f.r = this.r;
        for (const q of this.maal) {
            s.natur.rydd(q.x, q.z, 2);
            s.natur.glemGress(q.x, q.z, 2);
        }
        this.tenn(-3.6, -1.2, 0.7);
    }
    steg(dt: number) {
        super.steg(dt);
        const { s } = this,
            [f] = this.folk,
            d = this.d();
        f.vilR = d < 12 ? Math.atan2(s.jeg.x - f.x, s.jeg.z - f.z) : this.r;
        f.gjor = !this.hilst && d < 26 ? 'vinke' : this.ferdig > 0 ? 'juble' : null;
        this.ferdig = Math.max(0, this.ferdig - dt);
        if (!this.hilst && d < 26) {
            this.hilst = true;
            this.si(f, 'Kast ei krukke! Kålhodene fortjener det.', 4, true);
        }
        for (const q of this.maal) {
            if (q.t) {
                q.t += dt;
                continue;
            }
            const r = s.stoffer.rute(q.x, q.z);
            if (!r || !(r.ild > 0 || r.is > 0 || r.royk > 0.5 || r.olje > 0)) continue;
            q.t = 0.01;
            const igjen = this.maal.filter((v) => !v.t).length;
            lyd('hardt', 0.7);
            s.effekter.sprut(q.x, q.y + 1.4, q.z, 26, ['#8fc060', '#c4e08a', '#d9485a'], {
                fart: 5,
                opp: 7,
                s: 0.2,
                g: 9,
                liv: 1.3,
            });
            s.tall.vis('Blink!', q.x, q.y + 2.6, q.z, 'ord', 1.6, 1.2);
            this.ferdig = 1.6;
            if (igjen) this.si(f, velg(['Midt i lua!', 'Ha! Kålsuppe!']));
            else {
                const nytt = this.gave(
                    'krukkedag',
                    [
                        ['ild', 2],
                        ['is', 1],
                    ],
                    0,
                    ['slaas', 25]
                );
                this.si(
                    f,
                    nytt ? 'Alle tre! Ta med disse til Haugkallen.' : 'Alle tre! Du er farlig, du.',
                    4
                );
                this.ny = 25;
            }
        }
        // Nye kålhoder når du er ferdig.
        if (this.ny > 0 && (this.ny -= dt) <= 0) {
            for (const q of this.maal) q.t = 0;
        }
    }
    bruk(): Bruk {
        const { s } = this,
            [f] = this.folk;
        if (this.d(f) > 3) return null;
        const g = s.sp.gjort,
            // Dagen og hvor mange ganger du har lånt i dag, i ett tall.
            ganger = Math.floor((g.krukkelaan ?? 0) / 10) === idag() ? g.krukkelaan! % 10 : 0;
        if (this.ny > 0 || ganger >= 3 || antall(s.sp.sekk, 'ild') > 0)
            return { tekst: 'Prat', gjor: () => this.prat() };
        return {
            tekst: 'Lån tre ildkrukker',
            gjor: () => {
                g.krukkelaan = idag() * 10 + ganger + 1;
                s.slippTing('ild', 3, f.x, f.y + 1.2, f.z);
                this.si(
                    f,
                    ganger ? 'Tre til! Sikt litt høyere.' : 'Én til hver! Pek dem vekk fra vogna.',
                    3.6
                );
            },
        };
    }
    private n = 0;
    private prat() {
        this.si(
            this.folk[0],
            [
                'Is på gulvet, så sklir han. Stort er tungt.',
                'Ild i skjegget! Det hater han.',
                'Hold inne tallet for å sikte. Så slipper du.',
                'Jeg solgte ei krukke til Haugkallen en gang. Han spiste den.',
            ][this.n++ % 4],
            4
        );
    }
    tegn(ting: Rekvisitter, glo: Myk) {
        super.tegn(ting, glo);
        this.legg(ting, 'vogn', -0.4, -3.6, 1.35);
        this.legg(ting, 'krukkestabel', -1.1, 0.2, 0.05);
        this.legg(ting, 'krukkestabel', 3.1, -0.5, -0.4, 0.85);
        this.legg(ting, 'lossekk', 2.2, -1.9, 0.6);
        for (const q of this.maal) {
            // Kålhodet spretter opp i en bue og blir borte.
            const t = q.t,
                hopp = t ? Math.max(0, 7 * t - 9 * t * t) : 0;
            if (t > 1.1) continue;
            ting.legg(
                'kaaltusse',
                q.x,
                q.y + hopp,
                q.z,
                this.r + Math.PI + t * 9,
                1.25,
                t * 5,
                Math.sin(felles.tid.value * 1.3 + q.x) * 0.04
            );
        }
    }
}

/* ---------- de som kom ut igjen ---------- */
class Leiren extends Post {
    private hilst = -99;
    private n = 0;
    private spist = -999;
    private banker = 2;
    constructor(s: Spill, p: { x: number; z: number; r: number }) {
        super(s, p);
        const a = nyRolle('kusk'),
            b = nyFigur({ ...tilfeldigUtseende(this.u), hode: 'skjegg', haar: '#3a3036' }),
            c = nyFigur({ ...tilfeldigUtseende(this.u), sekk: '#b58652' });
        this.person(a, 1.9, 0.5, 1, 'Var i Dalgrotta').gjor = 'sitte';
        this.person(b, -1.7, 0.9, 1, 'Var i Dalgrotta').gjor = 'sitte';
        this.person(c, 0.2, -2.6, 1, 'Var i Dalgrotta');
        this.tenn(0, 0, 1);
    }
    private linjer(): string[] {
        const g = this.s.sp.gjort;
        if (g['kjempe:dal'])
            return [
                'Var det DEG? Vi har sagt til alle at det var oss.',
                'Du slo ham? Med hva? Med DEN?',
                'Kan du si at vi hjalp til? Litt?',
            ];
        return [
            'Vi gikk inn med ni krukker. Vi kom ut uten bukser.',
            'Gå helt bort til bålet i rom 6. Da husker det deg.',
            'Når han har slått, puster han. Det er da du skal slå.',
            'Han går ikke ut av salen sin. Det gjorde vi. Fort.',
            'Vi legger åte på isen neste gang. Det blir så bra.',
            'Ikke bank på bøtta. Hodet hans er inni.',
        ];
    }
    private prat() {
        const l = this.linjer();
        this.si(this.folk[this.n % 2 ? 1 : 0], l[this.n++ % l.length], 4);
        this.hilst = this.s.naa;
    }
    steg(dt: number) {
        super.steg(dt);
        const { s } = this,
            d = this.d(),
            [a, b, c] = this.folk;
        for (const f of [a, b])
            f.vilR = Math.atan2((d < 6 ? s.jeg.x : this.x) - f.x, (d < 6 ? s.jeg.z : this.z) - f.z);
        // Den tredje har ei bøtte på hodet, og går i små runder mens hen leter etter bålet.
        const v = s.naa * 0.42,
            mx = this.x + Math.sin(v) * 4.6,
            mz = this.z + Math.cos(v) * 4.6;
        c.vilR = v + 1.57 + Math.sin(s.naa * 1.7) * 0.4;
        c.x += (mx - c.x) * Math.min(1, dt * 1.5);
        c.z += (mz - c.z) * Math.min(1, dt * 1.5);
        c.fart = 0.38;
        c.fase += dt * 7;
        if ((this.banker -= dt) < 0) {
            this.banker = 7 + Math.random() * 5;
            if (d < 24) {
                villyd(s, 'klang', c.x, c.z, 0.35, 30);
                s.tall.vis(
                    velg(['Hallo?', 'Er det kveld?', 'Hvem slo av lyset?']),
                    c.x,
                    c.y + 2.7,
                    c.z,
                    'tale',
                    1,
                    2.2,
                    c
                );
            }
        }
        if (d < 9 && s.naa - this.hilst > 60) this.prat();
    }
    bruk(): Bruk {
        const { s } = this,
            d = this.d();
        if (d < 2.7 && s.naa - this.spist > 180 && s.sp.liv < maksLiv(s.sp) - 3)
            return {
                tekst: 'Spis av gryta',
                gjor: () => {
                    this.spist = s.naa;
                    lyd('spis');
                    s.jeg.spiser = 1;
                    s.sp.liv = Math.min(maksLiv(s.sp), s.sp.liv + 50);
                    s.kropp.pust = 1e9;
                    s.tavle.endret();
                    this.si(this.folk[0], 'Det er sokkesuppe. Den gode sorten.');
                },
            };
        return d < 4.2 && s.naa - this.hilst > 2.5
            ? { tekst: 'Prat', gjor: () => this.prat() }
            : null;
    }
    tegn(ting: Rekvisitter, glo: Myk) {
        super.tegn(ting, glo);
        const c = this.folk[2];
        ting.legg(
            'botte',
            c.x,
            c.y + 1.62 + Math.abs(Math.sin(c.fase)) * 0.05,
            c.z,
            c.r,
            1.35,
            Math.PI
        );
        this.legg(ting, 'benk', 2.05, 0.6, 1.3);
        this.legg(ting, 'benk', -1.85, 1, 1.9);
        this.legg(ting, 'ferdsel', 0.4, 3.6, 2.2);
        this.legg(ting, 'lossekk', -3.4, -1.6, 0.6);
        this.legg(ting, 'tonne', 3.6, -1.7, 0.2, 0.9);
        this.legg(ting, 'hjul', -4.2, 1.9, 0.9);
    }
}
