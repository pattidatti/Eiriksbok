// Verktøyet basene bygges med. Hver base har sin egen fil, med sine egne hus og sin egen plan. Her er det de deler:
// hvordan noe settes ut, og noen byggemåter som går igjen, som laftede vegger, bratte tak og skrog.

import * as T from 'three';
import { bakke } from '../../regler/kart';
import type { Benk } from '../../regler/ting';
import type { Verkbenk } from '../../regler/ting';
import type { Bystedid } from '../../regler/byfolk';
import { tilf, undertak, type Bygg } from '../bygg';
import { stang, toy } from '../former';
import { K, type V3 } from '../hus';
import { benkild, Ildsted } from '../ild';
import type { Rolle } from '../roller';
import type { Skiltplass } from '../skilt';
import type { Landsbyjobb, Plan, Verktoy } from '../stedplan';

/** Et bygg med det spillet må vite om det. Alt er i byggets egne mål, og forsiden vender mot +z. */
export type Modell = {
    lag: () => T.BufferGeometry;
    /** Det du ikke går gjennom: [x, z, halv lengde, halv bredde, høyde]. */
    vegger?: [number, number, number, number, number][];
    lykter?: V3[];
    pipe?: V3;
    /** Et saltak du kan stå på. Mønet går langs x, eller langs z med `snudd`. */
    tak?: { l: number; b: number; h: number; y: number; snudd?: boolean };
};
export type Bruksting = 'skyss' | 'marked' | 'bank' | Verkbenk;
type Skiltvalg = [slag: Skiltplass['slag'], dx: number, dz: number, h: number, side?: 1 | -1];
type Bruksvalg = {
    /** Hvor langt foran du står. */
    fram?: number;
    /** Den som jobber der, i forhold til tingen. */
    folk?: [dx: number, dz: number, vri?: number];
    skilt?: Skiltvalg;
    /** Golvet det står på, i meter over bakken. */
    golv?: number;
    /** Tingen er en del av et bygg som alt er satt ut. */
    innebygd?: boolean;
};
const STANDARD: Record<
    Bruksting,
    { m: string; fram: number; rolle: Rolle; jobb: Landsbyjobb['slag'] }
> = {
    skyss: { m: 'vogn', fram: 3, rolle: 'kusk', jobb: 'prate' },
    marked: { m: '', fram: 2, rolle: 'marked', jobb: 'selge' },
    bank: { m: 'kiste', fram: 2, rolle: 'bank', jobb: 'prate' },
    gryte: { m: 'gryte', fram: 2, rolle: 'kokk', jobb: 'kokk' },
    arbeidsbenk: { m: 'arbeidsbenk', fram: 2, rolle: 'snekker', jobb: 'prate' },
    smie: { m: 'smie', fram: 2, rolle: 'smed', jobb: 'smed' },
    ovn: { m: 'ovn', fram: 2.3, rolle: 'krukkemaker', jobb: 'prate' },
};

/** Setter ut ting i en base. Alle plasser er i meter fra midten: x mot øst og z mot sør. */
export class Tegner {
    readonly s: { x: number; z: number };
    readonly v: Verktoy;
    readonly ut: Plan;
    readonly modeller: Record<string, Modell>;
    /** Hvor stor basen er blitt, 0-3. */
    readonly hus: number;
    readonly veier: number[];
    constructor(
        s: { x: number; z: number },
        v: Verktoy,
        ut: Plan,
        modeller: Record<string, Modell>,
        hus: number,
        veier: number[]
    ) {
        this.s = s;
        this.v = v;
        this.ut = ut;
        this.modeller = modeller;
        this.hus = hus;
        this.veier = veier;
    }
    p(x: number, z: number): [number, number] {
        return [this.s.x + x, this.s.z + z];
    }
    /** Retningen inn mot midten. */
    mot(x: number, z: number) {
        return Math.atan2(-x, -z);
    }
    y(x: number, z: number) {
        return bakke(this.s.x + x, this.s.z + z);
    }
    /** En løs ting. */
    sett(m: string, x: number, z: number, r = 0, st = 1, c?: string) {
        // Basens egne murer og hekker står i veien på samme måte som husene.
        if (this.modeller[m]?.vegger) this.bygg(m, x, z, r, st);
        else this.v.settPaa(m, ...this.p(x, z), r, c, st);
    }
    /** Et av basens egne bygg, med vegger, lys, røyk og tak. */
    bygg(navn: string, x: number, z: number, r = this.mot(x, z), st = 1) {
        const m = this.modeller[navn],
            [wx, wz] = this.p(x, z),
            y = bakke(wx, wz),
            ved = (dx: number, dz: number) => this.v.ved(wx, wz, r, dx * st, dz * st);
        this.ut.ting.push({ m: navn, x: wx, z: wz, r, s: st });
        for (const [dx, dz, hl, hb, h] of m.vegger ?? []) {
            const [a, b] = ved(dx, dz);
            this.ut.vegger.push({ x: a, z: b, hl: hl * st, hb: hb * st, r, y1: y + h * st });
        }
        for (const [dx, h, dz] of m.lykter ?? []) {
            const [a, b] = ved(dx, dz);
            this.ut.lykter.push(new T.Vector3(a, y + h * st, b));
        }
        if (m.pipe) {
            const [a, b] = ved(m.pipe[0], m.pipe[2]);
            this.ut.piper.push([a, y + m.pipe[1] * st, b]);
        }
        if (m.tak) {
            const { l, b, h, y: ty, snudd } = m.tak;
            for (const q of [0, Math.PI]) {
                const o = q + (snudd ? Math.PI / 2 : 0),
                    [a, c] = ved((Math.sin(o) * b) / 4, (Math.cos(o) * b) / 4);
                this.ut.flater.push({
                    x: a,
                    z: c,
                    r: r + o,
                    hl: (l / 2) * st,
                    hb: (b / 4) * st,
                    y: y + (ty + h) * st,
                    stig: -h * st,
                });
            }
        }
        return (dx: number, dz: number): [number, number] => {
            const [a, b] = ved(dx, dz);
            return [a - this.s.x, b - this.s.z];
        };
    }
    /** Noe du kan bruke, med den som jobber der og skiltet over. */
    bruk(slag: Bruksting, x: number, z: number, r = this.mot(x, z), o: Bruksvalg = {}) {
        const d = STANDARD[slag],
            [wx, wz] = this.p(x, z),
            y = bakke(wx, wz) + (o.golv ?? 0),
            ved = (dx: number, dz: number) => this.v.ved(wx, wz, r, dx, dz);
        if (d.m && !o.innebygd) {
            this.v.settPaa(d.m, wx, wz, slag === 'skyss' ? r + 1.2 : r);
            if (o.golv) this.ut.ting.at(-1)!.y = y;
        }
        const [sx, sz] = ved(0, o.fram ?? d.fram);
        if (slag in { gryte: 1, arbeidsbenk: 1, smie: 1, ovn: 1 }) {
            this.ut.soner.push({ slag: 'benk', benk: slag as Benk, x: sx, z: sz, r: 2.3 });
            if (slag !== 'arbeidsbenk') this.ut.baal.push(benkild(slag, wx, y, wz, r));
        } else this.ut.soner.push({ slag: slag as 'bank', x: sx, z: sz, r: 2.5 });
        const [dx, dz, vri] = o.folk ?? (slag === 'smie' ? [1.75, 0.1] : [2.3, 0.4]),
            [fx, fz] = ved(dx, dz);
        this.ut.folk.push({
            slag: d.jobb,
            rolle: d.rolle,
            x: fx,
            z: fz,
            r:
                vri !== undefined
                    ? r + vri
                    : slag === 'smie'
                      ? r + Math.PI
                      : slag === 'gryte'
                        ? Math.atan2(wx - fx, wz - fz)
                        : r,
        });
        const [ss, qx, qz, h, side] = o.skilt ?? (['stolpe', -2.4, -0.4, 3.3, 1] as Skiltvalg),
            [kx, kz] = ved(qx, qz),
            ky = bakke(kx, kz);
        this.ut.skilt.push({ id: slag as Bystedid, slag: ss, x: kx, z: kz, y: ky, r, h, side });
        if (ss === 'stolpe')
            this.ut.vegger.push({ x: kx, z: kz, hl: 0.15, hb: 0.15, r: 0, y1: ky + 4.6 });
    }
    folk(slag: Landsbyjobb['slag'], x: number, z: number, r = this.mot(x, z)) {
        const [a, b] = this.p(x, z);
        this.ut.folk.push({ slag, x: a, z: b, r });
    }
    /** Et bål med krakker rundt. `aapent` er retningene der det ikke skal stå noen krakk. */
    baal(x: number, z: number, krakker: number[], sitter = 2, m = 'krakk') {
        this.sett('baal', x, z, 0, 1.25);
        const [wx, wz] = this.p(x, z);
        this.ut.baal.push(new Ildsted(wx, bakke(wx, wz) + 0.6, wz, 1.25, 0.42));
        krakker.forEach((a, k) => {
            const kx = x + Math.sin(a) * 3.3,
                kz = z + Math.cos(a) * 3.3;
            this.sett(m, kx, kz, a + Math.PI);
            if (k < sitter) this.folk('sitte', kx, kz, a + Math.PI);
        });
    }
    /** En lykt på en stolpe, eller noe annet som lyser. */
    lykt(x: number, z: number, m = 'lykt', h = 2.9) {
        this.sett(m, x, z, this.mot(x, z));
        const [wx, wz] = this.p(x, z),
            y = bakke(wx, wz);
        this.ut.vegger.push({ x: wx, z: wz, hl: 0.15, hb: 0.15, r: 0, y1: y + h + 0.5 });
        this.ut.lykter.push(new T.Vector3(wx, y + h, wz));
    }
    flagg(x: number, z: number, f: [string, string], h = 6.75) {
        this.sett('stang', x, z);
        const [wx, wz] = this.p(x, z),
            y = bakke(wx, wz);
        this.ut.vegger.push({ x: wx, z: wz, hl: 0.15, hb: 0.15, r: 0, y1: y + 7 });
        this.ut.toy!.flagg(wx, y + h, wz, 2.3, 1.35, f[0], f[1]);
    }
    /** Er det langt nok til alle veiene ut herfra? */
    fri(x: number, z: number, m: number) {
        return this.veier.every((a) => {
            const l = Math.max(0, x * Math.sin(a) + z * Math.cos(a));
            return Math.hypot(x - Math.sin(a) * l, z - Math.cos(a) * l) > m;
        });
    }
    /** Et gjerde i ring rundt basen, åpent der veiene går. Vaktene står ved åpningene. */
    gjerde(
        m: string,
        d: number,
        l: number,
        aapent = 3.6,
        tett: (a: number) => boolean = () => true
    ) {
        const n = Math.round((2 * Math.PI * d) / l);
        for (let k = 0; k < n; k++) {
            const a = (k / n) * 2 * Math.PI,
                x = Math.sin(a) * d,
                z = Math.cos(a) * d;
            if (this.fri(x, z, aapent + l / 2) && tett(a)) this.sett(m, x, z, a);
        }
        this.vakter(d, aapent);
    }
    vakter(d: number, til: number) {
        for (const a of this.veier)
            this.folk(
                'vakt',
                Math.sin(a) * d + Math.cos(a) * til,
                Math.cos(a) * d - Math.sin(a) * til,
                a
            );
    }
}

/* ---------- byggemåter ---------- */
/** Et bygg det ikke gror mose på: snø, blanke båter og sopper. */
export const utenMose = (b: Bygg, skygge: number) => undertak(b.geo(skygge), 1e3);
/** Så mange på nært hold, og så mange langt unna. */
export const antall = (fin: number, grov: number) => (K.fin ? fin : grov);
export const en = <E>(l: readonly E[]) => l[Math.floor(tilf() * l.length)];
export const STOKK = ['#9a6b42', '#8a5d38', '#a8774a', '#7d5333'] as const;
export const GRAA = ['#8f8a96', '#7f7a88', '#9c97a3', '#747080'] as const;
/** Laftede vegger av hele stokker, der endene stikker ut i hjørnene. */
export const laft = (
    b: Bygg,
    l: number,
    br: number,
    h: number,
    y: number,
    f: readonly string[] = STOKK
) => {
    b.boks(l - 0.1, h, br - 0.1, f[1], 0, y + h / 2, 0);
    if (!K.fin) return;
    const n = Math.round(h / 0.36),
        d = h / n;
    for (let i = 0; i < n; i++)
        for (const s of [-1, 1]) {
            const u = 0.42 + tilf() * 0.12;
            stang(
                b,
                [-l / 2 - u, y + d * (i + 0.5), (s * br) / 2],
                [l / 2 + u, y + d * (i + 0.5), (s * br) / 2],
                d * 0.56,
                d * 0.56,
                en(f),
                7
            );
            stang(
                b,
                [(s * l) / 2, y + d * (i + 1), -br / 2 - u],
                [(s * l) / 2, y + d * (i + 1), br / 2 + u],
                d * 0.56,
                d * 0.56,
                en(f),
                7
            );
        }
};
/** En vegg eller en kloss av stein, med steiner som stikker ut. */
export const stein = (
    b: Bygg,
    l: number,
    h: number,
    br: number,
    x: number,
    y: number,
    z: number,
    f: readonly string[] = GRAA
) => {
    b.boks(l, h, br, f[1], x, y + h / 2, z);
    if (!K.fin) return;
    const legg = (lengde: number, paa: (u: number, v: number, w: number, k: number) => void) => {
        const n = Math.round(lengde * h * 1.5);
        for (let i = 0; i < n; i++)
            paa(
                (tilf() - 0.5) * (lengde - 0.6),
                0.2 + tilf() * (h - 0.4),
                0.4 + tilf() * 0.5,
                0.26 + tilf() * 0.2
            );
    };
    for (const s of [-1, 1]) {
        legg(l, (u, v, w, k) => b.boks(w, k, 0.14, en(f), x + u, y + v, z + (s * br) / 2));
        legg(br, (u, v, w, k) => b.boks(0.14, k, w, en(f), x + (s * l) / 2, y + v, z + u));
        for (const e of [-1, 1])
            for (let k = 0; k < Math.floor(h / 0.5); k++)
                b.boks(
                    k % 2 ? 0.7 : 0.45,
                    0.46,
                    k % 2 ? 0.45 : 0.7,
                    en(f),
                    x + s * (l / 2 - 0.14),
                    y + 0.25 + k * 0.5,
                    z + e * (br / 2 - 0.14)
                );
    }
};
/** Et bratt tak av hele flater, i flere lag: [tykkelse, farge, hvor mye kortere det er i kantene]. */
export const skraatak = (
    b: Bygg,
    o: {
        l: number;
        b: number;
        h: number;
        y: number;
        lag: [number, string, number][];
        x?: number;
        z?: number;
        ry?: number;
    },
    ekstra?: (d: Bygg, punkt: (x: number, t: number, s: number) => V3) => void
) => {
    const d = b.lik(),
        a = Math.atan2(o.h, o.b / 2),
        l = Math.hypot(o.h, o.b / 2);
    let opp = 0;
    for (const [t, f, inn] of o.lag) {
        for (const s of [-1, 1]) {
            const n = opp + t / 2;
            d.fas(Math.min(0.12, t * 0.4))
                .boks(
                    o.l - inn * 2,
                    t,
                    l - inn + 0.1,
                    f,
                    0,
                    o.h / 2 + Math.cos(a) * n + (Math.sin(a) * inn) / 2,
                    s * (o.b / 4 + Math.sin(a) * n - (Math.cos(a) * inn) / 2),
                    s * a
                )
                .fas(0);
        }
        opp += t;
    }
    ekstra?.(d, (x, t, s) => [
        x,
        o.h * (1 - t) + Math.cos(a) * opp,
        s * ((o.b / 2) * t + Math.sin(a) * opp),
    ]);
    b.del(d, o.x ?? 0, o.y, o.z ?? 0, o.ry ?? 0);
};
/** Et båtskrog, med kjølen ned. `vendt` snur det på hodet. Midten av ripa er i nullpunktet. */
export const skrog = (
    b: Bygg,
    l: number,
    br: number,
    h: number,
    ute: string | ((x: number, y: number, z: number) => string),
    inne: string,
    vendt = false
) => {
    const f =
        (inn: number) =>
        (u: number, v: number): V3 => {
            const t = Math.abs(2 * u - 1),
                w = Math.pow(1 - Math.pow(t, 2.4), 0.6) * (br / 2 - inn),
                a = (v - 0.5) * Math.PI,
                y =
                    -Math.pow(Math.cos(a), 0.7) * (h - inn) * (1 - t ** 4 * 0.45) +
                    t ** 3 * h * 0.55;
            return [Math.sin(a) * w, vendt ? -y : y, (u - 0.5) * l];
        };
    toy(b, antall(14, 7), antall(9, 5), (u, v) => f(0)(vendt ? 1 - u : u, v), ute);
    toy(b, antall(14, 7), antall(9, 5), (u, v) => f(0.07)(vendt ? u : 1 - u, v), inne);
};
