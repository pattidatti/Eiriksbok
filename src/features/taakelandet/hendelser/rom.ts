// Scenerommet: det en hendelse har å leke med. Her henter den folk, dyr, monstre og ting, og når den er
// over, rydder rommet opp etter seg: folk går videre, dyr løper sin vei, og resten forsvinner når du
// ikke ser. En hendelse skal aldri selv røre listene til spillet.
//
// Er dere flere sammen, ser alle den samme scenen. Alle bygger de samme tingene av det samme frøet (`r.R`),
// og monstrene følger manuset i regler/manus.ts, som tjeneren kjører. Derfor gjelder dette i en scene:
//   Bruk `r.R` når noe legges ut, og Math.random bare til lyd og småting.
//   Bruk `r.noen()` når det er nok at én av dere er nær, og `r.naer()` når det må være deg.
//   Gjør eleven noe som teller for alle, gå gjennom `r.velg()`. Da skjer det hos alle sammen.

import * as T from 'three';
import { lyd } from '../lyd';
import { NAVNLANGT, YRKE, enSom, stedstall } from '../regler/byfolk';
import { bakke, vannflate } from '../regler/kart';
import type { Kryp } from '../regler/kryp';
import { levende, slippManus, ved, type Manus } from '../regler/manus';
import { jevn, klem, lagTilfeldig, vinkel, type Tilfeldig } from '../regler/tall';
import type { Ferdighet, Tingen } from '../regler/ting';
import type { Dyr } from '../scene/dyr';
import type { Dyreslag } from '../scene/dyremodeller';
import { drei, nyFigur, nyRolle, tilfeldigUtseende, type Figur } from '../scene/figur';
import { navngi } from '../scene/navnelapper';
import type { Rekvisitt } from '../scene/rekvisitter';
import type { Rolle } from '../scene/roller';
import { Ildsted } from '../scene/ild';
import { synes } from '../scene/syn';
import type { Bruk, Spill } from '../spill';
import { villyd, type Villyd } from '../villyd';
import type { Leder } from './leder';

export type Tingpaa = {
    navn: Rekvisitt;
    x: number;
    y: number;
    z: number;
    r: number;
    s: number;
    rx: number;
    rz: number;
    farge?: T.Color;
    vis: number;
};
export type Baal = { x: number; y: number; z: number; s: number; brenner: boolean };
/** Det en scene gjør. `steg` svarer `true` når den er over. */
export type Spilling = {
    steg(dt: number): boolean | void;
    tegn?(): void;
    bruk?(): Bruk;
    /** En av dere gjorde noe som teller for alle. `meg` er om det var deg. */
    valg?(v: string, meg: boolean): void;
    /** Rydder det scenen har laget selv, også når den blir avbrutt. */
    slutt?(): void;
    /** Der blikket skal dras, til målingene og til dem som vil vite hvor noe skjer. */
    sted?: () => { x: number; z: number };
};

const LYKT = new T.Color('#ffc861');

export class Rom {
    readonly s: Spill;
    readonly l: Leder;
    /** Det scenen husker, og som er likt for alle. */
    readonly m: Manus;
    /** Samme rekke tall hos alle som ser scenen. */
    readonly R: Tilfeldig;
    /** Tjeneren styrer monstrene her, og sekundene vi venter på at den skal svare. */
    felles = false;
    venter = 0;
    /** Midten av scenen, og retningen fra eleven og dit. */
    readonly x: number;
    readonly z: number;
    readonly y: number;
    readonly r: number;
    tid = 0;
    /** Så nær eleven har vært. */
    kortest = 1e9;
    /** Sist gang eleven var nær, i sekunder ut i scenen. */
    sistNaer = 0;
    folk: Figur[] = [];
    dyr: Dyr[] = [];
    ting: Tingpaa[] = [];
    baal: Baal[] = [];
    constructor(l: Leder, m: Manus) {
        this.l = l;
        this.s = l.s;
        this.m = m;
        this.x = m.x;
        this.z = m.z;
        this.y = bakke(m.x, m.z);
        this.r = m.r;
        this.tid = this.sistNaer = m.t;
        this.R = lagTilfeldig(m.fro + 7);
    }
    /** Avstanden fra eleven. */
    naer(x = this.x, z = this.z) {
        return Math.hypot(this.s.jeg.x - x, this.s.jeg.z - z);
    }
    /** Avstanden fra den av dere som er nærmest. */
    noen(x = this.x, z = this.z) {
        return this.l.folk.reduce((d, f) => Math.min(d, Math.hypot(f.x - x, f.z - z)), 1e9);
    }
    /** Den av dere som er nærmest. */
    naermest(x: number, z: number): { x: number; z: number } {
        const d = (p: { x: number; z: number }) => Math.hypot(p.x - x, p.z - z);
        return [...this.l.folk].sort((a, b) => d(a) - d(b))[0] ?? this.s.jeg;
    }
    /** Et punkt `fram` meter videre bort fra eleven og `side` meter til høyre. */
    ved(fram: number, side = 0): [number, number] {
        return ved(this.m, fram, side);
    }
    /* ---------- hvem som er med ---------- */
    person(hvem: Rolle | 'noen', x: number, z: number, r = 0) {
        const { R } = this,
            f =
                hvem === 'noen'
                    ? nyFigur({ ...tilfeldigUtseende(R), sekk: R() < 0.6 ? '#b58652' : undefined })
                    : nyRolle(hvem);
        navngi(f, enSom(f.hode, stedstall(x, z), YRKE[hvem], NAVNLANGT.vei));
        f.x = x;
        f.z = z;
        f.y = this.s.gulv(x, z);
        f.r = f.vilR = r;
        f.bunt = R();
        this.folk.push(f);
        return f;
    }
    dyret(slag: Dyreslag, x: number, z: number, s = 1) {
        const d = this.s.funn.dyr.gjest(slag, x, z, s);
        this.dyr.push(d);
        return d;
    }
    legg(navn: Rekvisitt, x: number, z: number, o: Partial<Tingpaa> = {}) {
        const t: Tingpaa = {
            navn,
            x,
            z,
            y: bakke(x, z),
            r: 0,
            s: 1,
            rx: 0,
            rz: 0,
            vis: 1,
            ...o,
        };
        this.ting.push(t);
        return t;
    }
    tenn(x: number, z: number, s = 1, brenner = true) {
        const b = { x, y: bakke(x, z), z, s, brenner };
        this.baal.push(b);
        return b;
    }
    /** Monstrene i scenen som lever, i samme rekkefølge som de kom. */
    get levende() {
        return levende(this.m, this.s.fiender.liste);
    }
    /** Monster nummer `i`, også når det nettopp er slått. */
    k(i: number): Kryp | undefined {
        return this.s.fiender.liste.find((k) => k.rolle?.[0] === this.m.nr && k.rolle[1] === i);
    }
    /** Alle monstrene som kom, er slått. */
    get tomt() {
        return !!this.m.tomt;
    }
    /** Eleven gjør noe som teller for alle som er med. */
    velg(v: string) {
        this.l.velg(this, v);
    }
    /* ---------- hva de gjør ---------- */
    /** Går mot et punkt. Svarer ja når den er framme. */
    gaa(f: Figur, x: number, z: number, fart: number, dt: number) {
        const dx = x - f.x,
            dz = z - f.z,
            d = Math.hypot(dx, dz);
        if (d < 0.4) return this.staa(f, dt);
        f.vilR = Math.atan2(dx, dz);
        const p = {
            x: f.x + Math.sin(f.r) * fart * dt,
            z: f.z + Math.cos(f.r) * fart * dt,
        };
        this.s.kolliderer(p, 0.35);
        f.x = p.x;
        f.z = p.z;
        f.y = this.s.gulv(p.x, p.z);
        f.fart += (fart / 5 - f.fart) * Math.min(1, dt * 6);
        f.fase += dt * (5 + fart * 1.4);
        drei(f, dt, 7);
        return false;
    }
    staa(f: Figur, dt: number, mot?: { x: number; z: number }) {
        f.fart *= Math.exp(-8 * dt);
        f.y = this.s.gulv(f.x, f.z);
        if (mot) f.vilR = Math.atan2(mot.x - f.x, mot.z - f.z);
        drei(f, dt, 6);
        return true;
    }
    /** Et dyr løper mot et punkt. */
    lop(d: Dyr, x: number, z: number, fart: number) {
        d.mx = x;
        d.mz = z;
        if (d.manus) d.manus.fart = fart;
        return Math.hypot(x - d.x, z - d.z) < 1.5;
    }
    /** Ei snakkeboble over hodet. */
    si(f: { x: number; y: number; z: number }, tekst: string, sek = 2.8, opp = 2.35) {
        this.s.tall.vis(tekst, f.x, f.y + opp, f.z, 'tale', 1, sek, f);
    }
    /** Roper på eleven. Er den som roper utenfor bildet, blir ropet hengende i kanten og peker dit. */
    rop(f: { x: number; y: number; z: number }, tekst: string, sek = 2.8, opp = 2.35) {
        this.lyd('rop', f.x, f.z, 1, 150);
        this.s.tall.vis(tekst, f.x, f.y + opp, f.z, 'tale rop', 1, sek, f);
    }
    /** Den som roper, blinker med lykta si, så du ser hvor det kommer fra mellom trærne. */
    blinklykt(x: number, y: number, z: number, t = this.tid) {
        const paa = 0.35 + 0.65 * jevn(Math.sin(t * 3.4), -0.2, 0.5);
        this.l.glo.legg(x, y, z, 1, LYKT, 0.95 * paa, { glo: 1 });
        this.l.glo.legg(x, y + 0.1, z, 6, LYKT, 0.55 * paa, { glo: 1 });
        // Skinnet på trærne og tåka rundt.
        this.l.glo.legg(x, y + 1.6, z, 17, LYKT, 0.2 * paa, { glo: 1 });
        this.l.lykter.push(new Ildsted(x, y + 0.3, z, 0.5 * paa));
    }
    lyd(navn: Villyd, x = this.x, z = this.z, v = 1, rekke = 80) {
        return villyd(this.s, navn, x, z, v, rekke);
    }
    /** Belønningen: penger og ting som spretter ut, og litt trening. */
    gi(
        x: number,
        z: number,
        o: { kobber?: number; ting?: [Tingen, number][]; xp?: [Ferdighet, number] }
    ) {
        const { s } = this,
            y = s.gulv(x, z) + 1;
        // Alle som er med, får like mye. Den som er langt unna, får ingenting.
        if (this.felles && this.naer(x, z) > 60) return;
        s.effekter.sprut(x, y, z, 18, ['#ffcf4a', '#fff2b0', '#ffffff'], {
            fart: 3.4,
            opp: 6,
            s: 0.15,
            liv: 1,
            glo: true,
        });
        if (o.kobber) s.faPenger(Math.round(o.kobber * this.l.rik), x, y, z);
        for (const [t, n] of o.ting ?? []) s.slippTing(t, n, x, y, z);
        // Kamp er verdt mer jo farligere landet er. Ni poeng i scenen er én fiende her.
        if (o.xp?.[0] === 'slaas') s.gaKamp(o.xp[1] / 9);
        else if (o.xp) s.gaXp(...o.xp);
        lyd('skatt', 0.5);
        s.tavle.endret();
    }
    /** Bakken er åpen og tørr her. */
    fri(x: number, z: number) {
        return vannflate(x, z) < bakke(x, z) - 0.1;
    }
    /** Ser eleven mot dette punktet nå? */
    sett(x: number, z: number, h = 1) {
        return synes(x, bakke(x, z) + h, z, 1);
    }
    /** Hvor mye eleven kommer bakfra på noen, 0 er rett foran og π er rett bak. */
    bakfra(k: { x: number; z: number; r: number }) {
        return Math.abs(vinkel(k.r, Math.atan2(this.s.jeg.x - k.x, this.s.jeg.z - k.z)));
    }
    /** Står eleven stille eller sniker seg? */
    get stille() {
        return this.s.farten < 2.6;
    }

    /* ---------- når det er over ---------- */
    /** Slipper alle fri. Lederen rydder dem bort når eleven ikke ser. */
    slipp() {
        for (const d of this.dyr) if (d.gjest) this.s.funn.dyr.slipp(d);
        this.dyr = [];
        this.m.over = true;
        if (!this.felles) slippManus(this.m, this.s.fiender.liste);
    }
    /** Rydder bit for bit. Svarer ja når alt er borte. `alt` tar alt med en gang. */
    rydd(dt: number, alt = false) {
        const { s } = this;
        this.folk = this.folk.filter((f) => {
            const d = this.naer(f.x, f.z);
            if (alt || d > 75 || (d > 26 && !this.sett(f.x, f.z, 1))) return false;
            // De rusler bort fra deg.
            const v = Math.atan2(f.x - s.jeg.x, f.z - s.jeg.z);
            f.gjor = f.gjor === 'sitte' && d < 30 ? 'sitte' : null;
            if (f.gjor) this.staa(f, dt);
            else this.gaa(f, f.x + Math.sin(v) * 9, f.z + Math.cos(v) * 9, 2.2, dt);
            return true;
        });
        this.ting = this.ting.filter((t) => {
            const d = this.naer(t.x, t.z);
            if (alt || d > 80) return false;
            if (d > 34 && !this.sett(t.x, t.z)) return false;
            return true;
        });
        this.baal = this.baal.filter((b) => !alt && this.naer(b.x, b.z) < 80);
        if (alt) this.slipp();
        return !this.folk.length && !this.ting.length && !this.baal.length;
    }
}
/** Hvor mye noe skal synes når eleven er `d` meter unna. */
export const fjerntone = (d: number, fra: number, til: number) =>
    klem((til - d) / (til - fra), 0, 1);
