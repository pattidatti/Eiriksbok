// Scenerommet: det en hendelse har å leke med. Her henter den folk, dyr, monstre og ting, og når den er
// over, rydder rommet opp etter seg: folk går videre, dyr løper sin vei, og resten forsvinner når du
// ikke ser. En hendelse skal aldri selv røre listene til spillet.
//
// Er dere flere sammen, styrer tjeneren monstrene. Derfor settes scener med monstre bare opp når du er
// alene (se regissor.ts). Alt annet i et rom er pynt som bare finnes hos deg, og kan aldri krasje med noe.

import * as T from 'three';
import { lyd } from '../lyd';
import { bakke, vannflate } from '../regler/kart';
import { nyttKryp, type Dyr as Monster, type Kryp, type Mal } from '../regler/kryp';
import { klem, vinkel } from '../regler/tall';
import type { Ferdighet, Tingen } from '../regler/ting';
import type { Dyr } from '../scene/dyr';
import type { Dyreslag } from '../scene/dyremodeller';
import { drei, nyFigur, nyRolle, tilfeldigUtseende, type Figur } from '../scene/figur';
import type { Rekvisitt } from '../scene/rekvisitter';
import type { Rolle } from '../scene/roller';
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
    /** Rydder det scenen har laget selv, også når den blir avbrutt. */
    slutt?(): void;
    /** Der blikket skal dras, til målingene og til dem som vil vite hvor noe skjer. */
    sted?: () => { x: number; z: number };
};
const R = Math.random;
let malnr = 5000;

export class Rom {
    readonly s: Spill;
    readonly l: Leder;
    /** Midten av scenen, og retningen fra eleven og dit. */
    readonly x: number;
    readonly z: number;
    readonly y: number;
    readonly r: number;
    tid = 0;
    /** Så nær eleven har vært. */
    naermest = 1e9;
    /** Sist gang eleven var nær, i sekunder ut i scenen. */
    sistNaer = 0;
    folk: Figur[] = [];
    dyr: Dyr[] = [];
    kryp: Kryp[] = [];
    ting: Tingpaa[] = [];
    baal: Baal[] = [];
    private gjester: Spill['fiender']['gjester'] = [];
    constructor(l: Leder, x: number, z: number, r: number) {
        this.l = l;
        this.s = l.s;
        this.x = x;
        this.z = z;
        this.y = bakke(x, z);
        this.r = r;
    }
    /** Avstanden fra eleven. */
    naer(x = this.x, z = this.z) {
        return Math.hypot(this.s.jeg.x - x, this.s.jeg.z - z);
    }
    /** Et punkt `fram` meter videre bort fra eleven og `side` meter til høyre. */
    ved(fram: number, side = 0): [number, number] {
        const s = Math.sin(this.r),
            c = Math.cos(this.r);
        return [this.x + s * fram - c * side, this.z + c * fram + s * side];
    }
    /* ---------- hvem som er med ---------- */
    person(hvem: Rolle | 'noen', x: number, z: number, r = 0) {
        const f =
            hvem === 'noen'
                ? nyFigur({ ...tilfeldigUtseende(R), sekk: R() < 0.6 ? '#b58652' : undefined })
                : nyRolle(hvem);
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
    monster(slag: Monster, x: number, z: number, o: Partial<Kryp> & { styrke?: number } = {}) {
        const k = nyttKryp(slag, x, z, o.styrke ?? this.l.styrke);
        Object.assign(k, o, { styrke: k.styrke });
        k.r = R() * 6.28;
        this.kryp.push(k);
        return this.s.fiender.legg(k);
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
    /** Et mål monstrene kan gå etter: et dyr de jager, eller en som er overfalt. */
    maal(p: { x: number; z: number }, bare: string, treff: (n: number, k: Kryp) => void) {
        const mal: Mal = {
                id: malnr++,
                x: p.x,
                z: p.z,
                r: 0.5,
                ute: false,
                skjult: false,
                bare,
            },
            g = { mal, treff };
        this.gjester.push(g);
        this.s.fiender.gjester.push(g);
        return mal;
    }
    get levende() {
        return this.kryp.filter((k) => k.t !== 'dod' && k.liv > 0);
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
        this.s.tall.vis(tekst, f.x, f.y + opp, f.z, 'tale', 1, sek);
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
        s.effekter.sprut(x, y, z, 18, ['#ffcf4a', '#fff2b0', '#ffffff'], {
            fart: 3.4,
            opp: 6,
            s: 0.15,
            liv: 1,
            glo: true,
        });
        if (o.kobber) s.faPenger(Math.round(o.kobber * this.l.rik), x, y, z);
        for (const [t, n] of o.ting ?? []) s.slippTing(t, n, x, y, z);
        if (o.xp) s.gaXp(...o.xp);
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
        this.s.fiender.gjester = this.s.fiender.gjester.filter((g) => !this.gjester.includes(g));
        this.gjester = [];
        for (const k of this.kryp) {
            k.vei = null;
            k.vaken = 1;
            k.lag = undefined;
        }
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
        const borte = this.kryp.filter(
            (k) => alt || !s.fiender.liste.includes(k) || this.naer(k.x, k.z) > 85
        );
        if (borte.length) {
            if (!s.nett?.styrt) s.fiender.fjern(borte);
            this.kryp = this.kryp.filter((k) => !borte.includes(k));
        }
        if (alt) this.slipp();
        return !this.folk.length && !this.ting.length && !this.baal.length && !this.kryp.length;
    }
}
/** Hvor mye noe skal synes når eleven er `d` meter unna. */
export const fjerntone = (d: number, fra: number, til: number) =>
    klem((til - d) / (til - fra), 0, 1);
