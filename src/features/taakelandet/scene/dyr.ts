// Dyrelivet: hjort som gresser og stikker av, kaniner, fugleflokker som letter, ørna over deg,
// sommerfugler om dagen og ildfluer om natta. Bare til pynt: hver maskin har sine egne dyr.

import * as T from 'three';
import { lyd } from '../lyd';
import type { Funn } from '../regler/funn';
import { bakke, landsdel, markdel, vannflate, type Land } from '../regler/kart';
import { OYDYR, paa, vedOya } from '../regler/oya';
import { bland, jevn, klem, lagTilfeldig, rutetall, vinkel } from '../regler/tall';
import type { Spill } from '../spill';
import { felles } from './bygg';
import { Flokk, dyrestoff, type Dyreslag } from './dyremodeller';
import { Rev } from './rev';
import { Ridet, fritt } from './ri';

type Tilstand = 'ro' | 'ser' | 'gaar' | 'flykter' | 'lufta' | 'borte';
export type Dyr = {
    slag: Dyreslag;
    x: number;
    y: number;
    z: number;
    r: number;
    s: number;
    t: Tilstand;
    /** Sekunder igjen av det dyret holder på med. */
    tid: number;
    mx: number;
    mz: number;
    fart: number;
    vy: number;
    fase: number;
    /** 0-1: dukker opp og forsvinner mykt. */
    vis: number;
    nikk: number;
    vri: number;
    vinge: number;
    /** Hjemmet dyret holder seg rundt. */
    hx: number;
    hz: number;
    hr: number;
    flokk: string;
    farge?: T.Color;
    /** Hendelsene styrer dyret: hvor fort det går mot (mx, mz), og hva hodet gjør. */
    manus?: { fart: number; nikk: number; vri: number } | null;
    /** Et dyr en hendelse har satt ut. Det blir der til hendelsen slipper det. */
    gjest?: boolean;
    /** 0-1: hvor mye det ligger på siden. */
    ligger?: number;
    /** Vipper kroppen fram (pluss) eller reiser den på bakbeina (minus). */
    vipp?: number;
};
type Art = {
    /** Hvor nær du kan komme før det ser på deg, og før det stikker. */
    ser: number;
    stikker: number;
    gaa: number;
    flukt: number;
    /** Hvor langt bort nikket går når det spiser. */
    nikk: number;
};
const ART: Record<Dyreslag, Art> = {
    hjort: { ser: 30, stikker: 13, gaa: 1.1, flukt: 11, nikk: 1.75 },
    hind: { ser: 27, stikker: 12, gaa: 1, flukt: 10.5, nikk: 1.8 },
    kanin: { ser: 14, stikker: 7.5, gaa: 1.6, flukt: 8.6, nikk: 0.7 },
    geit: { ser: 20, stikker: 8, gaa: 0.9, flukt: 7.5, nikk: 1.35 },
    sau: { ser: 9, stikker: 2.6, gaa: 0.7, flukt: 3.2, nikk: 0.95 },
    hone: { ser: 4, stikker: 1.9, gaa: 0.8, flukt: 4.4, nikk: 1.1 },
    and: { ser: 9, stikker: 4.5, gaa: 0.5, flukt: 2.6, nikk: 0.9 },
    fugl: { ser: 13, stikker: 8.5, gaa: 0.6, flukt: 9, nikk: 1.1 },
    krabbe: { ser: 9, stikker: 5, gaa: 0.7, flukt: 3.4, nikk: 0 },
    orn: { ser: 0, stikker: 0, gaa: 0, flukt: 0, nikk: 0 },
    sommerfugl: { ser: 0, stikker: 0, gaa: 0, flukt: 0, nikk: 0 },
    fisk: { ser: 0, stikker: 0, gaa: 0, flukt: 0, nikk: 0 },
    // Reven styres av rev.ts, de tre små av smaadyr.ts, og de to store av stunder.ts.
    frosk: { ser: 0, stikker: 0, gaa: 0, flukt: 0, nikk: 0 },
    ekorn: { ser: 0, stikker: 0, gaa: 0, flukt: 0, nikk: 0 },
    pinnsvin: { ser: 0, stikker: 0, gaa: 0, flukt: 0, nikk: 0 },
    rev: { ser: 0, stikker: 0, gaa: 0, flukt: 0, nikk: 0 },
    stormfugl: { ser: 0, stikker: 0, gaa: 0, flukt: 0, nikk: 0 },
    hval: { ser: 0, stikker: 0, gaa: 0, flukt: 0, nikk: 0 },
};
/** Hvem som bor hvor, og hvor mange de er. Rekkefølgen er sjansen. */
const HJEMME: Record<Land, [sjanse: number, slag: Dyreslag, fra: number, til: number][]> = {
    dal: [
        [0.28, 'fugl', 6, 11],
        [0.24, 'kanin', 2, 5],
        [0.36, 'hind', 5, 9],
    ],
    skog: [
        [0.4, 'hind', 4, 7],
        [0.26, 'kanin', 2, 4],
        [0.24, 'fugl', 5, 8],
    ],
    kyst: [
        [0.4, 'fugl', 5, 9],
        [0.4, 'krabbe', 3, 6],
    ],
    fjell: [
        [0.6, 'geit', 3, 7],
        [0.2, 'fugl', 3, 6],
    ],
    ild: [[0.3, 'fugl', 4, 7]],
    taake: [
        [0.3, 'hind', 3, 6],
        [0.24, 'kanin', 2, 4],
        [0.25, 'fugl', 4, 8],
    ],
};
const farger = (l: string[]) => l.map((h) => new T.Color(h));
const FUGLER: Record<Land, T.Color[]> = {
    dal: farger(['#5f8fc4', '#e2925a', '#e7d3a8', '#7a6a62']),
    skog: farger(['#c9604a', '#8a7360', '#5f8fc4']),
    kyst: farger(['#ffffff', '#f0f0f4', '#d9dde4']),
    fjell: farger(['#f4f4fa', '#a8adbd']),
    ild: farger(['#4a4048', '#5c4a4c']),
    taake: farger(['#b79be8', '#8fc4e8', '#6f5f9a']),
};
const VINGER = farger(['#ffb03a', '#ff7a5c', '#7fc4ff', '#ffe26a', '#ff9fc4', '#fff6e8']),
    MOLL = farger(['#c9a8ff', '#8fe8ff', '#ffb0e8']),
    ILDFLUE = new T.Color('#d9ff8a'),
    TAAKEFLUE = new T.Color('#b8a0ff');
const RUTE = 78,
    TAU = 6.283;

export type Gloen = (
    x: number,
    y: number,
    z: number,
    s: number,
    c: T.Color,
    styrke?: number
) => void;

type Kretser = { x: number; y: number; z: number; fro: number; d: number };
export class Dyrene {
    private s: Spill;
    private hoy: boolean;
    private dyr: Dyr[] = [];
    private flokker = new Map<string, Flokk>();
    private mat = dyrestoff();
    private rnd = lagTilfeldig(Math.floor(Math.random() * 1e6));
    private sjekk = 0.4;
    /** Når en flokk er skremt bort, blir ruta stille en stund. */
    private stille = new Map<string, number>();
    private svermer: { x: number; y: number; z: number; f: number; vx: number; vz: number }[] = [];
    private folge: { x: number; y: number; z: number; vis: number; f: number }[] = [];
    private svevd = 0;
    private orn = { x: 0, z: 0, y: 60, v: 0, vis: 0 };
    private hopp: { x: number; y: number; z: number; r: number; t: number; s: number }[] = [];
    private hopptid = 2;
    private taarn: { x: number; y: number; z: number; f: number; d: number }[] = [];
    private letter = 0;
    /** Dyret du rir på, og det som følger deg. */
    readonly ri: Ridet;
    /** Reven som viser vei til noe du ikke har funnet. */
    readonly rev: Rev;

    constructor(s: Spill, hoy: boolean) {
        this.s = s;
        this.hoy = hoy;
        this.ri = new Ridet(s, (...q) => this.nytt(...q));
        this.rev = new Rev(s);
        for (let i = 0; i < (hoy ? 26 : 13); i++)
            this.svermer.push({ x: 1e9, y: 0, z: 0, f: this.rnd() * 99, vx: 0, vz: 0 });
        for (let i = 0; i < 5; i++) this.folge.push({ x: 0, y: 0, z: 0, vis: 0, f: i });
    }
    private nytt(slag: Dyreslag, x: number, z: number, flokk: string, hr = 9): Dyr {
        const r = this.rnd;
        return {
            slag,
            x,
            y: bakke(x, z),
            z,
            r: r() * TAU,
            s: 0.88 + r() * 0.24,
            t: 'ro',
            tid: r() * 4,
            mx: x,
            mz: z,
            fart: 0,
            vy: 0,
            fase: r() * TAU,
            vis: 0,
            nikk: 0,
            vri: 0,
            vinge: 0,
            hx: x,
            hz: z,
            hr,
            flokk,
        };
    }
    /** Et dyr som en hendelse styrer. Slipp det med `slipp`, så lever det videre som de andre. */
    gjest(slag: Dyreslag, x: number, z: number, s = 1) {
        const d = this.nytt(slag, x, z, `gjest${x | 0},${z | 0}`);
        d.gjest = true;
        d.s = s;
        d.manus = { fart: 0, nikk: 0, vri: 0 };
        this.dyr.push(d);
        return d;
    }
    slipp(d: Dyr, fraX = this.s.jeg.x, fraZ = this.s.jeg.z) {
        d.gjest = false;
        d.manus = null;
        if (d.t !== 'lufta' && !d.ligger) this.skrem(d, fraX, fraZ);
    }
    fjern(d: Dyr) {
        d.gjest = false;
        d.t = 'borte';
        d.vis = 0;
    }
    /** Fugler som letter fra ei trekrone eller et kadaver. */
    letterFra(x: number, y: number, z: number, n: number, farge = FUGLER.ild[0], s = 1.35) {
        const j = this.s.jeg;
        for (let i = 0; i < n && this.dyr.length < (this.hoy ? 70 : 34); i++) {
            const d = this.nytt(
                'fugl',
                x + (this.rnd() - 0.5) * 3,
                z + (this.rnd() - 0.5) * 3,
                `opp${x | 0}`
            );
            d.y = y + this.rnd() * 2.5;
            d.s = s * (0.85 + this.rnd() * 0.3);
            d.farge = farge;
            d.vis = 0.6;
            this.skrem(d, j.x, j.z);
            d.tid = 6 + this.rnd() * 3;
            d.fart = 5;
        }
    }
    private ekstra: [number, number, number, number, number, number, T.Color][] = [];
    /** En fugl som flyr akkurat her i dette bildet. Bestilles på nytt hver gang. */
    tegnFugl(
        x: number,
        y: number,
        z: number,
        r: number,
        s: number,
        vinge: number,
        farge = FUGLER.ild[0]
    ) {
        if (this.ekstra.length < 60) this.ekstra.push([x, y, z, r, s, vinge, farge]);
    }
    private sitter: Parameters<Flokk['legg']>[] = [];
    /** En kanin som ikke kan gå noe sted, tegnet av den som eier stedet. */
    tegnKanin(...q: Parameters<Flokk['legg']>) {
        this.sitter.push(q);
    }
    /** De ville dyrene i nærheten, til dem som vil jage eller følge dem. */
    get alle(): readonly Dyr[] {
        return this.dyr;
    }
    /** Alle dyrene i nærheten løper fra dette punktet. */
    skremAlle(x: number, z: number, d: number) {
        for (const q of this.dyr)
            if (
                !q.gjest &&
                q !== this.ri.venn &&
                (q.t === 'ro' || q.t === 'gaar' || q.t === 'ser') &&
                Math.hypot(q.x - x, q.z - z) < d
            )
                this.skrem(q, x, z);
    }
    /** Tørt, og ikke for bratt til å stå der. */
    private kanStaa(x: number, z: number, bratt = 1.4) {
        const h = bakke(x, z);
        return (
            vannflate(x, z) < h - 0.1 &&
            fritt(this.s, x, z) &&
            Math.abs(bakke(x + 1, z) - h) < bratt &&
            Math.abs(bakke(x, z + 1) - h) < bratt
        );
    }
    /** Fyller opp naturen rundt eleven og rydder bort det som er langt unna. */
    private finn(naere: { f: Funn; d: number }[], kretser: readonly Kretser[]) {
        const s = this.s,
            { x, z } = s.jeg,
            langt = this.hoy ? 105 : 72,
            her = new Set(this.dyr.map((d) => d.flokk));
        this.dyr = this.dyr.filter((d) => {
            const a = Math.hypot(d.x - x, d.z - z);
            return (
                d.gjest ||
                d === this.ri.venn ||
                (a < langt + 30 && !(d.t === 'borte' && d.vis <= 0))
            );
        });
        for (const { f, d } of naere) {
            const id = `f${f.id}`;
            if (d > langt || her.has(id)) continue;
            const legg = (slag: Dyreslag, lx: number, lz: number, hr: number) => {
                const c = Math.cos(f.r),
                    q = Math.sin(f.r),
                    w = this.nytt(slag, f.x + lx * c + lz * q, f.z - lx * q + lz * c, id, hr);
                this.dyr.push(w);
                return w;
            };
            if (f.slag === 'gaard') {
                for (const [a, b] of [
                    [-6, 5.5],
                    [-2.5, 7.5],
                    [6.5, 6],
                ])
                    legg('sau', a, b, 2.6);
                for (let k = 0; k < 4; k++) legg('hone', -1 + k * 1.1, 4.4 + (k % 2), 2.4);
            } else if (f.slag === 'dam')
                for (let k = 0; k < 3; k++) {
                    const w = legg('and', Math.sin(k * 2) * 2.6, Math.cos(k * 2) * 2.6, 3.4);
                    w.y = f.y + 0.02;
                }
        }
        if (vedOya(x, z))
            OYDYR.forEach(([slag, u, v, n, hr], i) => {
                const id = `oy${i}`,
                    p = paa(u, v),
                    a = Math.hypot(p.x - x, p.z - z);
                if (a > langt || a < 9 || her.has(id) || (this.stille.get(id) ?? -1) > s.naa)
                    return;
                if (slag === 'fugl' && felles.natt.value > 0.6) return;
                for (let k = 0; k < n; k++) {
                    const w = i * 2.3 + k * 2.4,
                        d = 0.8 + (k % 3) * hr * 0.3,
                        dx = p.x + Math.sin(w) * d,
                        dz = p.z + Math.cos(w) * d;
                    if (!this.kanStaa(dx, dz)) continue;
                    const q = this.nytt(slag, dx, dz, id, hr);
                    if (slag === 'fugl') {
                        q.farge = FUGLER.kyst[k % 2];
                        q.s = 1.7;
                    }
                    this.dyr.push(q);
                }
                her.add(id);
            });
        for (let i = Math.floor((x - langt) / RUTE); i <= Math.floor((x + langt) / RUTE); i++)
            for (let j = Math.floor((z - langt) / RUTE); j <= Math.floor((z + langt) / RUTE); j++) {
                const id = `${i},${j}`;
                if (her.has(id) || (this.stille.get(id) ?? -1) > s.naa) continue;
                const u = lagTilfeldig(rutetall(i, j, 63) * 1e9),
                    px = (i + 0.2 + u() * 0.6) * RUTE,
                    pz = (j + 0.2 + u() * 0.6) * RUTE,
                    a = Math.hypot(px - x, pz - z);
                if (a > langt || a < 24) continue;
                if (Math.hypot(px, pz) < 75) continue;
                const land = markdel(px, pz);
                if (land === 'hav') continue;
                let q = u();
                const art = HJEMME[land].find(([p]) => (q -= p) < 0);
                if (!art) continue;
                const [, dyret, fra, til] = art,
                    // Hjorten kan ikke svømme ut til øya der alle begynner.
                    slag = dyret === 'hind' && vedOya(px, pz) ? 'kanin' : dyret,
                    natt = felles.natt.value > 0.6;
                if (natt && slag === 'fugl') continue;
                if (slag === 'krabbe' && bakke(px, pz) > 5) continue;
                const n = fra + Math.floor(u() * (til - fra + 1));
                if (this.dyr.length + n > (this.hoy ? 52 : 21)) continue;
                for (let k = 0; k < n; k++) {
                    const v = u() * TAU,
                        d = 1 + u() * (slag === 'hind' ? 11 : 4),
                        dx = px + Math.sin(v) * d,
                        dz = pz + Math.cos(v) * d;
                    if (!this.kanStaa(dx, dz, slag === 'geit' ? 2.6 : 1)) continue;
                    const w = this.nytt(
                        slag === 'hind' && !k ? 'hjort' : slag,
                        dx,
                        dz,
                        id,
                        slag === 'fugl' ? 4 : 10
                    );
                    if (w.slag === 'hjort') w.s = 1.14;
                    else if (slag === 'hind' && k % 3 === 2) w.s = 0.62;
                    if (slag === 'fugl') {
                        w.farge = FUGLER[land][Math.floor(rutetall(i, j, 7) * FUGLER[land].length)];
                        w.s = land === 'kyst' ? 1.7 : land === 'ild' ? 1.5 : 1.15;
                    }
                    this.dyr.push(w);
                }
                her.add(id);
            }
        this.taarn = naere
            .filter(({ f, d }) => d < 330 && ['taarn', 'fyr', 'varde', 'obelisk'].includes(f.slag))
            .slice(0, 2)
            .flatMap(({ f, d }) =>
                Array.from({ length: d < 140 ? 6 : 4 }, (_, k) => ({
                    x: f.x,
                    y: f.y + (f.slag === 'varde' ? 9 : 15),
                    z: f.z,
                    f: k * 1.05 + f.fro,
                    d,
                }))
            );
        for (const q of kretser)
            for (let k = 0; k < 4; k++) this.taarn.push({ ...q, f: k * 1.57 + q.fro });
    }

    /* ---------- hva hvert dyr gjør ---------- */
    /** Over `kretser` flyr det svaler, for der er det noe eleven ikke har funnet. */
    steg(dt: number, naere: { f: Funn; d: number }[], kretser: readonly Kretser[] = []) {
        const s = this.s,
            j = s.jeg;
        if ((this.sjekk -= dt) <= 0) {
            this.sjekk = 0.7;
            this.finn(naere, kretser);
        }
        this.letter -= dt;
        // Løper du, skremmer du dem før. Sniker du deg, kommer du nærmere.
        const braak = 0.62 + klem(s.farten / 7, 0, 1) * 0.45 + (j.slag >= 0 ? 0.5 : 0);
        this.ri.steg(dt, this.dyr);
        this.rev.steg(dt, this.ri.oppe);
        for (const d of this.dyr)
            if (!(this.ri.oppe && d === this.ri.venn)) this.lev(d, dt, j, braak);
    }
    private nyttMaal(d: Dyr, tid = 3) {
        const r = this.rnd;
        for (let k = 0; k < 4; k++) {
            const v = r() * TAU,
                a = r() * d.hr;
            d.mx = d.hx + Math.sin(v) * a;
            d.mz = d.hz + Math.cos(v) * a;
            if (d.slag === 'and' || this.kanStaa(d.mx, d.mz, 1.2)) break;
        }
        d.t = 'gaar';
        d.tid = tid + r() * 3;
    }
    private skrem(d: Dyr, x: number, z: number) {
        const r = this.rnd,
            v = Math.atan2(d.x - x, d.z - z) + (r() - 0.5) * 0.9;
        d.r = bland(d.r, d.r + vinkel(d.r, v), 0.5);
        d.mx = d.x + Math.sin(v) * 90;
        d.mz = d.z + Math.cos(v) * 90;
        if (d.slag === 'fugl') {
            d.t = 'lufta';
            d.tid = 5 + r() * 2;
            d.vy = 4.5 + r() * 2;
            d.fart = 3;
            if (this.letter <= 0) {
                this.letter = 1.2;
                lyd('puff', 0.3);
            }
        } else {
            d.t = 'flykter';
            d.tid = d.slag === 'sau' || d.slag === 'hone' || d.slag === 'and' ? 1.6 : 4 + r() * 2;
        }
    }
    private lev(d: Dyr, dt: number, j: { x: number; y: number; z: number }, braak: number) {
        const A = ART[d.slag],
            a = Math.hypot(d.x - j.x, d.z - j.z),
            r = this.rnd,
            tam = d.slag === 'sau' || d.slag === 'hone' || d.slag === 'and',
            for_ = d.vis;
        d.vis = d.t === 'borte' ? Math.max(0, for_ - dt * 1.4) : Math.min(1, for_ + dt * 1.8);
        d.tid -= dt;
        let vil = 0,
            nikk = 0,
            vri = 0;
        const rolig = d.t === 'ro' || d.t === 'gaar' || d.t === 'ser',
            styrt = d.manus ?? this.ri.vil(d, dt);
        if (styrt) ({ fart: vil, nikk, vri } = styrt);
        else if (rolig && a < A.stikker * braak && Math.abs(d.y - j.y) < 9) {
            this.skrem(d, j.x, j.z);
            if (!tam)
                // Når én stikker, stikker resten også.
                for (const q of this.dyr)
                    if (
                        q !== d &&
                        q.flokk === d.flokk &&
                        q.t !== 'flykter' &&
                        q.t !== 'lufta' &&
                        q.t !== 'borte'
                    )
                        Object.assign(q, { tid: Math.min(q.tid, r() * 0.35), t: 'ser', hr: -1 });
        } else if (d.hr < 0 && d.tid <= 0) {
            d.hr = 9;
            this.skrem(d, j.x, j.z);
        }
        switch (styrt ? null : d.t) {
            case 'ro':
                // Spiser, og ser opp innimellom.
                nikk =
                    Math.sin(d.fase * 0.35) > -0.35
                        ? A.nikk *
                          (d.slag === 'fugl' || d.slag === 'hone'
                              ? jevn(Math.sin(d.fase * 3), 0.1, 0.7)
                              : 1)
                        : 0;
                d.fase += dt * (tam ? 1.4 : 1);
                if (a < A.ser * braak && d.hr >= 0) {
                    d.t = 'ser';
                    d.tid = 1.5 + r() * 2;
                } else if (d.tid <= 0) this.nyttMaal(d);
                break;
            case 'ser':
                vri = klem(vinkel(d.r, Math.atan2(j.x - d.x, j.z - d.z)), -1.2, 1.2);
                if (d.hr >= 0 && a > A.ser * braak * 1.15 && d.tid <= 0) {
                    d.t = 'ro';
                    d.tid = 2 + r() * 5;
                } else if (d.hr >= 0 && d.tid < -2.5) {
                    d.t = 'ro';
                    d.tid = 1 + r() * 2;
                }
                break;
            case 'gaar': {
                const m = Math.hypot(d.mx - d.x, d.mz - d.z);
                vil = m > 0.4 ? A.gaa : 0;
                if (m < 0.5 || d.tid <= 0) {
                    d.t = 'ro';
                    d.tid = 2 + r() * 7;
                }
                break;
            }
            case 'flykter':
                vil = A.flukt;
                if (d.slag === 'kanin') {
                    // Sikksakk.
                    const v =
                        Math.atan2(d.x - j.x, d.z - j.z) + Math.sin(d.tid * 5 + d.s * 40) * 0.9;
                    d.mx = d.x + Math.sin(v) * 9;
                    d.mz = d.z + Math.cos(v) * 9;
                }
                if (d.tid <= 0) {
                    if (tam) this.nyttMaal(d, 1);
                    else if (a > 45 || d.slag === 'kanin' || d.slag === 'krabbe') {
                        d.t = 'borte';
                        this.stille.set(d.flokk, this.s.naa + 40);
                    } else d.tid = 1;
                }
                break;
            case 'lufta': {
                // Opp, rundt i en bue, og bort.
                const v =
                    Math.atan2(d.mx - d.x, d.mz - d.z) + Math.sin(d.tid * 1.3 + d.s * 9) * 0.5;
                d.r += klem(vinkel(d.r, v), -2.6 * dt, 2.6 * dt);
                d.fart = Math.min(A.flukt, d.fart + dt * 8);
                d.vy = bland(d.vy, 1.6 + Math.sin(d.tid * 2 + d.fase) * 0.8, dt * 0.9);
                d.x += Math.sin(d.r) * d.fart * dt;
                d.z += Math.cos(d.r) * d.fart * dt;
                d.y += d.vy * dt;
                d.fase += dt * 26;
                d.vinge = Math.sin(d.fase) * 0.95;
                d.nikk = d.vri = 0;
                if (d.tid <= 0) {
                    d.t = 'borte';
                    this.stille.set(d.flokk, this.s.naa + 35);
                }
                return;
            }
            case 'borte':
                if (d.slag === 'fugl') {
                    d.x += Math.sin(d.r) * d.fart * dt;
                    d.z += Math.cos(d.r) * d.fart * dt;
                    d.y += 2 * dt;
                    d.fase += dt * 26;
                    d.vinge = Math.sin(d.fase) * 0.95;
                    return;
                }
                vil = A.flukt * 0.7;
        }
        d.fart += (vil - d.fart) * Math.min(1, dt * (vil > d.fart ? 5 : 7));
        d.nikk +=
            (nikk - d.nikk) * Math.min(1, dt * (d.slag === 'fugl' || d.slag === 'hone' ? 16 : 3.6));
        d.vri += (vri - d.vri) * Math.min(1, dt * 6);
        const vann = d.slag === 'and';
        d.vinge =
            d.slag === 'fugl'
                ? -1.25
                : d.t === 'flykter' && (d.slag === 'hone' || vann)
                  ? Math.sin(this.s.naa * 38) * 0.9
                  : 0;
        if (d.fart > 0.05) {
            const v = Math.atan2(d.mx - d.x, d.mz - d.z);
            d.r += klem(vinkel(d.r, v), -dt * 5.5, dt * 5.5);
            // Krabber går sidelengs.
            const q = d.slag === 'krabbe' ? d.r + 1.57 : d.r,
                nx = d.x + Math.sin(q) * d.fart * dt,
                nz = d.z + Math.cos(q) * d.fart * dt;
            if (vann) {
                const m = Math.hypot(nx - d.hx, nz - d.hz);
                if (m < 3.6) {
                    d.x = nx;
                    d.z = nz;
                } else this.nyttMaal(d);
            } else if (
                d === this.ri.venn ||
                d.gjest ||
                (vannflate(nx, nz) < bakke(nx, nz) - 0.05 && fritt(this.s, nx, nz))
            ) {
                d.x = nx;
                d.z = nz;
            } else {
                // Vann eller et hus i veien. Snu til siden.
                d.mx = d.x + Math.sin(d.r + 1.9) * 40;
                d.mz = d.z + Math.cos(d.r + 1.9) * 40;
            }
            d.fase +=
                d.fart *
                dt *
                (d.slag === 'kanin'
                    ? 2.4
                    : d.slag === 'hone' || d.slag === 'krabbe'
                      ? 11
                      : d.fart > 3
                        ? 1.55
                        : 3.3);
        }
        if (!vann) {
            // Dyret ditt svømmer etter deg.
            const g = Math.max(bakke(d.x, d.z), vannflate(d.x, d.z) - 1.1);
            d.y = bland(d.y, g, Math.min(1, dt * 14));
        }
    }

    /* ---------- tegning ---------- */
    /** Dyr som står et stykke unna, tegnes med en enklere modell. */
    private flokk(slag: Dyreslag, langt = false) {
        const enkel = langt || !this.hoy,
            navn = enkel ? `${slag}-` : slag;
        let f = this.flokker.get(navn);
        if (!f) {
            const stor = ['hjort', 'hind', 'geit', 'sau'].includes(slag);
            f = new Flokk(
                this.s.ute,
                slag,
                slag === 'fugl' || slag === 'sommerfugl' ? 70 : 32,
                this.mat,
                stor && !enkel,
                enkel
            );
            this.flokker.set(navn, f);
        }
        return f;
    }
    tegn(dt: number, gloen: Gloen) {
        const t = felles.tid.value,
            natt = felles.natt.value;
        for (const f of this.flokker.values()) f.tom();
        for (const d of this.dyr) {
            if (d.vis <= 0) continue;
            const v = d.vis * d.vis * (3 - 2 * d.vis),
                lop = d.fart / Math.max(0.1, ART[d.slag].flukt),
                p = { x: d.x, y: d.y, z: d.z, r: d.r, s: d.s * v };
            let bein = Math.sin(d.fase) * Math.min(1, d.fart * 0.8) * 0.5,
                vipp = 0;
            if (this.ri.oppe && d === this.ri.venn) {
                // Når du sitter på, er spranget roligere, og ryggen blir under deg.
                const { loft, fram } = this.ri;
                vipp = this.ri.vipp;
                bein *= 1 + Math.min(1, d.fart / 9);
                p.y += loft;
                p.x -= Math.sin(d.r) * fram;
                p.z -= Math.cos(d.r) * fram;
            } else if (d.slag === 'hjort' || d.slag === 'hind' || d.slag === 'geit') {
                // I fullt sprang seiler de over bakken.
                const h = lop > 0.4 ? lop : 0;
                p.y += Math.max(0, Math.sin(d.fase)) * 0.75 * h * d.s;
                vipp = -Math.cos(d.fase) * 0.26 * h;
                bein *= 1 + h * 1.1;
            } else if (d.slag === 'kanin') {
                const h = Math.min(1, d.fart * 0.7);
                p.y += Math.abs(Math.sin(d.fase)) * (0.1 + 0.3 * lop) * h;
                vipp = -Math.cos(d.fase) * Math.sign(Math.sin(d.fase)) * 0.35 * h;
                bein = Math.cos(d.fase * 2) * 0.7 * h;
            } else if (d.slag === 'and') p.y += Math.sin(t * 1.7 + d.fase) * 0.025;
            else if (d.slag === 'krabbe' && d.t === 'borte') p.y -= (1 - d.vis) * 0.4;
            this.flokk(d.slag, Math.hypot(d.x - this.s.jeg.x, d.z - this.s.jeg.z) > 15).legg(
                p,
                [bein, d.nikk, d.vri, d === this.ri.venn ? 1 : d.vinge],
                vipp + (d.vipp ?? 0),
                d.ligger ? d.ligger * 1.5 : d.t === 'lufta' ? Math.sin(d.tid * 1.3) * 0.3 : 0,
                d.farge ?? this.ri.farge(d)
            );
        }
        this.ri.tegnAndre(dt, (slag, p, bein, vipp, farge, vinge = 1) =>
            this.flokk(slag).legg(p, [bein, 0, 0, vinge], vipp, 0, farge ?? undefined)
        );
        for (const [x, y, z, r, s, vinge, farge] of this.ekstra)
            this.flokk('fugl', true).legg({ x, y, z, r, s }, [0, 0, 0, vinge], 0, -0.3, farge);
        this.ekstra.length = 0;
        for (const q of this.sitter) this.flokk('kanin').legg(...q);
        this.sitter.length = 0;
        if (this.rev.vis > 0) this.rev.tegn(this.flokk('rev'), gloen);
        this.ornen(dt, t);
        this.taarnfuglene(t);
        this.folget(dt, t);
        this.fiskene(dt);
        if (natt < 0.55) this.sommerfugler(dt, t);
        else this.ildfluer(dt, t, gloen, natt);
        for (const f of this.flokker.values()) f.ferdig();
    }
    /** Én ørn sirkler alltid et sted der oppe. */
    private ornen(dt: number, t: number) {
        const o = this.orn,
            { x, y, z } = this.s.jeg,
            v = felles.natt.value < 0.5 && Math.hypot(x, z) > 90;
        o.vis = klem(o.vis + (v ? dt : -dt) * 0.4, 0, 1);
        if (o.vis <= 0) {
            o.x = x + 40;
            o.z = z - 60;
            return;
        }
        const f = Math.min(1, dt * 0.12);
        o.x += (x + Math.sin(t * 0.03) * 45 - o.x) * f;
        o.z += (z + Math.cos(t * 0.024) * 45 - o.z) * f;
        o.y += (Math.max(y + 24, bakke(o.x, o.z) + 34) - o.y) * Math.min(1, dt * 0.3);
        o.v += dt * 0.3;
        const flaks = jevn(Math.sin(t * 0.55), 0.8, 0.95);
        this.flokk('orn').legg(
            {
                x: o.x + Math.sin(o.v) * 30,
                y: o.y + Math.sin(t * 0.4) * 2,
                z: o.z + Math.cos(o.v) * 30,
                r: o.v + 1.57,
                s: 1.5 * o.vis,
            },
            [0, 0, 0, 0.12 + Math.sin(t * 0.9) * 0.05 + flaks * Math.sin(t * 7) * 0.45],
            0,
            -0.38
        );
    }
    /** Svaler rundt tårn og varder. De synes langt unna og viser vei. */
    private taarnfuglene(t: number) {
        if (felles.natt.value > 0.6) return;
        for (const q of this.taarn) {
            const v = t * (0.42 + (q.f % 3) * 0.05) + q.f,
                r = 6 + 2.4 * Math.sin(q.f * 7) + 1.6 * Math.sin(t * 0.5 + q.f);
            this.flokk('fugl', true).legg(
                {
                    x: q.x + Math.sin(v) * r,
                    y: q.y + Math.sin(t * 0.8 + q.f * 3) * 1.8,
                    z: q.z + Math.cos(v) * r,
                    r: v + 1.57,
                    s: 1.5 + q.d * 0.008,
                },
                [
                    0,
                    0,
                    0,
                    0.1 +
                        Math.sin(t * 11 + q.f * 5) * (Math.sin(t * 0.9 + q.f * 2) > 0 ? 0.75 : 0.1),
                ],
                0,
                -0.35,
                FUGLER.ild[0]
            );
        }
    }
    /** Når du svever, slår en flokk følge med deg. */
    private folget(dt: number, t: number) {
        const s = this.s,
            j = s.jeg;
        this.svevd = s.kropp.modus === 'sveve' ? this.svevd + dt : 0;
        const med = this.svevd > 1.4,
            r = j.r,
            c = Math.cos(r),
            q = Math.sin(r);
        this.folge.forEach((f, i) => {
            const side = i % 2 ? 1 : -1,
                lx = side * (2.2 + (i >> 1) * 1.5) + Math.sin(t * 0.8 + i * 2) * 0.5,
                lz = 1.6 - (i >> 1) * 1.6 + Math.sin(t * 0.6 + i) * 0.8,
                x = j.x + lx * c + lz * q,
                z = j.z - lx * q + lz * c,
                y = j.y + 1.2 + Math.sin(t * 1.1 + i * 1.7) * 0.6;
            if (med && f.vis <= 0) {
                f.x = x - q * 26 + side * c * 14;
                f.z = z - c * 26 - side * q * 14;
                f.y = y + 9;
            }
            f.vis = klem(f.vis + (med ? dt * 1.2 : -dt * 0.7), 0, 1);
            if (f.vis <= 0) return;
            const k = Math.min(1, dt * (med ? 2.6 : 0));
            f.x += (x - f.x) * k + (med ? 0 : (q + side * c) * 8 * dt);
            f.z += (z - f.z) * k + (med ? 0 : (c - side * q) * 8 * dt);
            f.y += (y - f.y) * k + (med ? 0 : 4 * dt);
            this.flokk('fugl', true).legg(
                { x: f.x, y: f.y, z: f.z, r, s: 1.6 * f.vis },
                [
                    0,
                    0,
                    0,
                    0.12 + Math.sin(t * 9 + i * 2) * (Math.sin(t * 0.7 + i) > -0.2 ? 0.6 : 0.08),
                ],
                0,
                0,
                FUGLER.kyst[i % 3]
            );
        });
    }
    private fiskene(dt: number) {
        const s = this.s,
            j = s.jeg,
            r = this.rnd;
        if ((this.hopptid -= dt) < 0) {
            this.hopptid = 0.6 + r() * 1.6;
            for (let k = 0; k < 5; k++) {
                const v = r() * TAU,
                    a = 7 + r() * 30,
                    x = j.x + Math.sin(v) * a,
                    z = j.z + Math.cos(v) * a,
                    w = vannflate(x, z);
                if (w < bakke(x, z) + 0.7) continue;
                this.hopp.push({ x, y: w, z, r: r() * TAU, t: 0, s: 0.9 + r() * 0.7 });
                this.plask(x, w, z, a);
                break;
            }
        }
        this.hopp = this.hopp.filter((h) => {
            const for_ = h.t;
            h.t += dt / 0.85;
            const u = h.t,
                x = h.x + Math.sin(h.r) * u * 1.7,
                z = h.z + Math.cos(h.r) * u * 1.7,
                y = h.y + 4.6 * u * (1 - u) - 0.1;
            if (u >= 1) {
                if (for_ < 1) this.plask(x, h.y, z, Math.hypot(x - j.x, z - j.z));
                return false;
            }
            this.flokk('fisk').legg(
                { x, y, z, r: h.r, s: h.s },
                [Math.sin(u * 30) * 1.2, 0, 0, 0],
                -Math.atan2(4.6 * (1 - 2 * u), 2.2)
            );
            return true;
        });
    }
    private plask(x: number, y: number, z: number, d: number) {
        this.s.effekter.sprut(x, y + 0.05, z, 7, ['#ffffff', '#bfeaf2'], {
            fart: 1.4,
            opp: 3.4,
            s: 0.11,
            liv: 0.55,
        });
        if (d < 22) lyd('skvulp', 0.16 * (1 - d / 24));
    }
    /** Flytter de som er for langt unna til et nytt sted rundt eleven. Svarer nei når stedet er i vann. */
    private sverm(q: (typeof this.svermer)[number]) {
        const { x, z } = this.s.jeg;
        if (Math.hypot(q.x - x, q.z - z) < 24) return q.y > -90;
        const v = this.rnd() * TAU,
            d = 3 + this.rnd() * 17;
        q.x = x + Math.sin(v) * d;
        q.z = z + Math.cos(v) * d;
        q.y = vannflate(q.x, q.z) > bakke(q.x, q.z) - 0.2 ? -99 : 1;
        return q.y > -90;
    }
    private sommerfugler(dt: number, t: number) {
        const { x, z } = this.s.jeg,
            land = landsdel(x, z);
        if (land === 'ild' || land === 'fjell' || (land !== 'taake' && Math.hypot(x, z) < 60))
            return;
        const f = land === 'taake' ? MOLL : VINGER,
            n = Math.ceil(this.svermer.length * 0.55);
        for (let i = 0; i < n; i++) {
            const q = this.svermer[i];
            if (!this.sverm(q)) continue;
            q.f += dt;
            if (vannflate(q.x, q.z) > bakke(q.x, q.z)) {
                q.x = 1e9;
                continue;
            }
            // De viker unna når du kommer, og flagrer opp.
            const dx = q.x - x,
                dz = q.z - z,
                d = Math.hypot(dx, dz) || 1,
                redd = 1 - jevn(d, 1.4, 3.6);
            q.vx += ((dx / d) * redd * 5.5 - q.vx) * Math.min(1, dt * 5);
            q.vz += ((dz / d) * redd * 5.5 - q.vz) * Math.min(1, dt * 5);
            const loft = klem(Math.hypot(q.vx, q.vz) / 4, 0, 1),
                v = loft > 0.25 ? Math.atan2(q.vx, q.vz) : Math.sin(q.f * 0.7 + i) * 2.2 + i;
            q.x += (Math.sin(v) * 1.1 + q.vx) * dt;
            q.z += (Math.cos(v) * 1.1 + q.vz) * dt;
            // Av og til setter de seg på en blomst.
            const sitter = jevn(Math.sin(q.f * 0.31 + i * 2), 0.72, 0.9) * (1 - loft);
            this.flokk('sommerfugl', Math.hypot(q.x - x, q.z - z) > 9).legg(
                {
                    x: q.x,
                    y:
                        bakke(q.x, q.z) +
                        0.5 +
                        loft * 0.7 +
                        (1 - sitter) *
                            (0.55 + 0.5 * Math.sin(q.f * 1.3 + i) + 0.12 * Math.sin(q.f * 9)),
                    z: q.z,
                    r: v,
                    s: land === 'taake' ? 0.95 : 0.5 + (i % 3) * 0.08,
                },
                [0, 0, 0, 0.55 + Math.sin(t * bland(17, 2.5, sitter) + i * 2) * 0.85],
                -0.15,
                0,
                f[i % f.length]
            );
        }
    }
    private ildfluer(dt: number, t: number, gloen: Gloen, natt: number) {
        const { x, z } = this.s.jeg,
            land = landsdel(x, z);
        if (land === 'ild' || land === 'fjell' || Math.hypot(x, z) < 60) return;
        const c = land === 'taake' ? TAAKEFLUE : ILDFLUE,
            styrke = jevn(natt, 0.55, 0.85);
        this.svermer.forEach((q, i) => {
            if (!this.sverm(q)) return;
            q.f += dt;
            q.x += Math.sin(q.f * 0.6 + i) * dt * 0.5;
            q.z += Math.cos(q.f * 0.47 + i * 2) * dt * 0.5;
            const b = Math.max(0, Math.sin(t * 0.9 + i * 1.7)) ** 2;
            if (b < 0.02) return;
            const y = bakke(q.x, q.z) + 0.7 + 0.6 * Math.sin(q.f * 0.5 + i) + (i % 4) * 0.35;
            gloen(q.x, y, q.z, 0.75, c, b * styrke);
            gloen(q.x, y, q.z, 0.16, c, 2 * b * styrke);
        });
    }
    dispose() {
        for (const f of this.flokker.values()) f.dispose();
        this.mat.dispose();
    }
}
