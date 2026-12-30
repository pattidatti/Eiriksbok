// En base: den åpne plassen med det du bruker rundt, husene bak, og gjerdet med vakter. Den står alltid. Har monstrene
// slått leir ved veien inn, tegnes leiren også, på sin egen plass. Hvor ting står, bestemmes i ../regler/baseplan.ts.

import * as T from 'three';
import { BASER, BASERADIUS } from '../regler/baser';
import { BRUK, HUSRING, baseplan, type Basedel } from '../regler/baseplan';
import { LEIRRADIUS, STED, bakke, leirplass, veiVed, type Land } from '../regler/kart';
import { lagTilfeldig, vinkel } from '../regler/tall';
import type { Benk } from '../regler/ting';
import type { Bystedid } from '../regler/byfolk';
import { EGNE } from './baser';
import { Tegner } from './baser/deler';
import { benkild, Ildsted } from './ild';
import type { Rolle } from './roller';
import type { Skiltplass } from './skilt';
import { FLAGG, tomPlan, verktoy, type Plan, type Verktoy } from './stedplan';
import { DISKZ, HALLHOYDE, type Hallnavn } from './torgdeler';
import { Toystoff } from './toystoff';

const FARGER = ['#c8503a', '#ffcf5a', '#3f7fa8', '#5f9a63', '#4f8a7a', '#8a5a94'],
    LITE = ['lite', 'lite2', 'lite3'],
    HOYT = ['hoyt', 'hoyt2', 'hoyt3'],
    VIMPLER = ['#c8503a', '#ffcf5a', '#3f7fa8', '#5f9a63', '#fff4dc'];
/** Hvem som jobber ved hver benk. */
const HOS: Record<Benk, Rolle> = {
    arbeidsbenk: 'snekker',
    gryte: 'kokk',
    ovn: 'krukkemaker',
    smie: 'smed',
};
/** Hallen hver benk står i, og hvor i den. */
const HALL: Partial<Record<Benk, { hall: Hallnavn; dx: number; dz: number; b: number }>> = {
    ovn: { hall: 'pottemakeri', dx: 2.2, dz: -1.1, b: 2 },
    smie: { hall: 'smed', dx: 0, dz: -1.7, b: 1.4 },
    arbeidsbenk: { hall: 'snekkeri', dx: 0, dz: -1.3, b: 1 },
};
/** Så langt fra midten står hallene. Der du bruker dem, er litt lenger inne, se `BRUK`. */
const HALLRING = 27.5;

/** Leiren monstrene slår ved veien inn: telt, bål, totem og stykker av en palisade. */
const lagLeiren = (i: number, ut: Plan) => {
    const p = leirplass(i),
        v = verktoy(p, ut),
        fri = (a: number, d: number, m: number) => {
            const [x, z] = v.paa(a, d);
            return veiVed(x, z).d > m;
        };
    v.sett('totem', 0.4, 1.2, i);
    const [bx, bz] = v.sett('baal', 2.6, 6, 0, undefined, 2);
    ut.baal.push(new Ildsted(bx, bakke(bx, bz) + 1, bz, 2, 0.75));
    for (let k = 0; k < 4; k++) {
        const a = k * 1.571 + i;
        if (fri(a, 11.5, 5)) v.sett('trolltelt', a, 11.5, a + Math.PI);
    }
    for (let k = 0; k < 24; k++) {
        const a = (k / 24) * 6.283;
        // Fire åpninger, så du kommer inn fra alle kanter. Veien er alltid fri.
        if (k % 6 > 1 && fri(a, LEIRRADIUS - 1, 5.5)) v.sett('palisade', a, LEIRRADIUS - 1, a);
    }
};

const benken = (b: Benk, a: number, bort: number, v: Verktoy, ut: Plan, itaaka: boolean) => {
    const h = itaaka ? undefined : HALL[b],
        inn = h && v.hall(h.hall, a, HALLRING),
        vri = a + Math.PI,
        [x, z] = inn ? inn.inn(h.dx, h.dz) : v.paa(a, BRUK + 2),
        y = bakke(x, z) + (inn ? 0.12 : 0),
        [sx, sz] = inn ? inn.inn(h.dx, h.dz + h.b / 2 + 1.35) : v.paa(a, BRUK);
    v.settPaa(b, x, z, vri);
    if (inn) ut.ting.at(-1)!.y = y;
    ut.soner.push({ slag: 'benk', benk: b, x: sx, z: sz, r: 2.3 });
    if (b !== 'arbeidsbenk') ut.baal.push(benkild(b, x, y, z, vri));
    // Den som jobber her, står ved siden av benken, så du kommer til.
    const [ex, ez] =
        b === 'smie'
            ? v.ved(x, z, vri, 1.75, inn ? 0.1 : 1.5)
            : v.ved(x, z, vri, (b === 'ovn' && inn ? -1 : bort) * 1.9, 0.1);
    ut.folk.push({
        slag: b === 'smie' ? 'smed' : b === 'gryte' ? 'kokk' : 'prate',
        rolle: HOS[b],
        x: ex,
        z: ez,
        r: b === 'smie' ? vri + Math.PI : b === 'gryte' ? Math.atan2(x - ex, z - ez) : vri,
    });
    if (b === 'gryte')
        for (const [k, dx, dz] of [
            [0, 4.6, -0.6],
            [1, 3.4, -5],
        ]) {
            const [lx, lz] = v.ved(x, z, vri, bort * dx, dz);
            v.settPaa('langbord', lx, lz, vri);
            const [gx, gz] = v.ved(lx, lz, vri, k ? 0.4 : -0.3, -0.85);
            ut.folk.push({ slag: 'sitte', x: gx, z: gz, r: vri });
        }
    return inn;
};

/** `hus` er hvor stor basen er blitt, 0-3. `leir` er om monstrene ligger ved veien inn. */
export const lagBase = (i: number, hus: number, leir: boolean): Plan => {
    const s = STED[i],
        ut = tomPlan(),
        v = verktoy(s, ut),
        { veier, deler, hus: ledige } = baseplan(i),
        r = lagTilfeldig(i * 131 + 17),
        // Bak tåka bor det ingen. Der er basen en leir med lyktevakter.
        itaaka = s.land === 'taake',
        fl = FLAGG[s.land as Land],
        fri = (a: number, d: number) => veier.every((q) => Math.abs(vinkel(a, q)) > d),
        /** Hvilken side av noe som står i retning `a`, som vender bort fra den nærmeste veien: 1 eller -1. */
        side = (a: number) =>
            Math.sin(
                veier.reduce((p, q) => (Math.abs(vinkel(a, q)) < Math.abs(vinkel(a, p)) ? q : p)) -
                    a
            ) > 0
                ? (1 as const)
                : (-1 as const);
    const motsatt = (a: number) => (side(a) === 1 ? -1 : 1);
    const toy = (ut.toy = new Toystoff());
    ut.lag = BASER[i].fra;
    if (leir) lagLeiren(i, ut);
    const egen = EGNE[i];
    if (egen) {
        egen.tegn(new Tegner(s, v, ut, egen.modeller, hus, veier));
        return ut;
    }
    const skilt = (
        id: Bystedid,
        slag: Skiltplass['slag'],
        [x, z]: [number, number],
        a: number,
        h: number,
        side: 1 | -1 = 1
    ) => {
        ut.skilt.push({ id, slag, x, z, y: bakke(x, z), r: a + Math.PI, h, side });
        if (slag === 'stolpe')
            ut.vegger.push({ x, z, hl: 0.15, hb: 0.15, r: 0, y1: bakke(x, z) + 4.6 });
    };

    /* ---------- midten: bålet, krakkene og flagget ---------- */
    const [bx, bz] = v.sett('baal', 0, 0, 0, undefined, 1.25);
    ut.baal.push(new Ildsted(bx, bakke(bx, bz) + 0.6, bz, 1.25, 0.42));
    for (let k = 0; k < 3; k++) {
        // Åpningen vender mot der du kommer.
        const a = deler[0].a + 1.57 + k * 1.571,
            [x, z] = v.sett('krakk', a, 3.4, a + Math.PI);
        if (k !== 1) ut.folk.push({ slag: 'sitte', x, z, r: a + Math.PI });
    }
    // Flagget står midt imellom to veier, så det aldri er i veien.
    const avstand = (a: number) => Math.min(...veier.map((q) => Math.abs(vinkel(a, q)))),
        fa = deler.reduce((p, q) => (avstand(q.a) > avstand(p.a) ? q : p)).a,
        [fx, fz] = v.sett('stang', fa, 6.5, 0),
        fy = bakke(fx, fz);
    ut.vegger.push({ x: fx, z: fz, hl: 0.15, hb: 0.15, r: 0, y1: fy + 7 });
    toy.flagg(fx, fy + 6.75, fz, 2.3, 1.35, fl[0], fl[1]);

    /* ---------- det du bruker ---------- */
    const gavler: [number, number, number][] = [];
    const bruk: Record<Basedel, (a: number) => void> = {
        skyss: (a) => {
            const [x, z] = v.sett('vogn', a, BRUK + 3, a - 0.9);
            ut.soner.push({
                slag: 'skyss',
                x: s.x + Math.sin(a) * BRUK,
                z: s.z + Math.cos(a) * BRUK,
                r: 3,
            });
            const [kx, kz] = v.ved(x, z, a + Math.PI, side(a) * 2.4, 1.6);
            ut.folk.push({ slag: 'prate', rolle: 'kusk', x: kx, z: kz, r: a + Math.PI });
            skilt(
                'skyss',
                'stolpe',
                v.ved(x, z, a + Math.PI, side(a) * 3.6, 0.2),
                a,
                3.3,
                motsatt(a)
            );
        },
        tavle: (a) => {
            const [x, z] = v.sett('tavle', a, BRUK + 2.2, a + Math.PI);
            ut.vegger.push({ x, z, hl: 1.6, hb: 0.2, r: a, y1: bakke(x, z) + 3.1 });
            ut.soner.push({
                slag: 'tavle',
                x: s.x + Math.sin(a) * BRUK,
                z: s.z + Math.cos(a) * BRUK,
                r: 2.6,
            });
            const [px, pz] = v.ved(x, z, a + Math.PI, side(a) * 2.5, 0.5);
            ut.folk.push({ slag: 'prate', rolle: 'utroper', x: px, z: pz, r: a + Math.PI });
            skilt('tavle', 'mast', [x, z], a, 4.7);
        },
        marked: (a) => {
            const [sx, sz] = v.paa(a, BRUK);
            if (itaaka) {
                const [x, z] = v.sett('vogn', a, BRUK + 3, a + 1.2);
                for (const q of [-1, 1])
                    v.settPaa('kasse', ...v.ved(x, z, a + Math.PI, q * 2.4, 0.3), a + q * 0.4);
                ut.folk.push({
                    slag: 'selge',
                    rolle: 'marked',
                    x: sx + Math.sin(a) * 1.4,
                    z: sz + Math.cos(a) * 1.4,
                    r: a + Math.PI,
                });
                ut.soner.push({ slag: 'marked', x: sx, z: sz, r: 2.6 });
                return skilt(
                    'marked',
                    'stolpe',
                    v.ved(x, z, a + Math.PI, side(a) * 3.8, 0.2),
                    a,
                    3.3,
                    motsatt(a)
                );
            }
            const h = v.hall('markedshus', a, HALLRING);
            h.vegg(0, DISKZ + 0.45, 5.95, 0.5, 1.1);
            const [mx, mz] = h.inn(0, DISKZ - 0.75);
            ut.folk.push({ slag: 'selge', rolle: 'marked', x: mx, z: mz, r: h.vri });
            const [ux, uz] = h.inn(0, 2.6);
            ut.soner.push({ slag: 'marked', x: ux, z: uz, r: 4 });
            skilt('marked', 'tak', h.inn(0, h.kant), a, HALLHOYDE + 0.85);
        },
        bank: (a) => {
            const [sx, sz] = v.paa(a, BRUK),
                vri = a + Math.PI;
            let [x, z] = v.paa(a, BRUK + 1.8);
            if (itaaka) {
                v.settPaa('kiste', x, z, vri, undefined, 1.6);
                for (const q of [-1, 1])
                    v.settPaa('sekker', ...v.ved(x, z, vri, q * 2.2, -0.6), vri);
            } else {
                [x, z] = v.paa(a, BRUK + 5.6);
                v.hus('bank', x, z, vri);
            }
            ut.soner.push({ slag: 'bank', x: sx, z: sz, r: 2.6 });
            const [px, pz] = v.ved(sx, sz, vri, side(a) * -1.9, -0.5);
            ut.folk.push({ slag: 'prate', rolle: 'bank', x: px, z: pz, r: vri });
            skilt('bank', 'stolpe', v.ved(sx, sz, vri, side(a) * 3.8, -0.4), a, 3.5, motsatt(a));
        },
        gryte: (a) => {
            benken('gryte', a, side(a), v, ut, itaaka);
            skilt(
                'gryte',
                'stolpe',
                v.ved(...v.paa(a, BRUK + 2), a + Math.PI, side(a) * -2.4, -1.4),
                a,
                3.3,
                side(a)
            );
        },
        arbeidsbenk: (a) => verksted('arbeidsbenk', a),
        smie: (a) => verksted('smie', a),
        ovn: (a) => verksted('ovn', a),
    };
    const verksted = (b: 'arbeidsbenk' | 'smie' | 'ovn', a: number) => {
        const h = benken(b, a, side(a), v, ut, itaaka);
        if (h) skilt(b, 'tak', h.inn(0, h.kant), a, HALLHOYDE + 0.85);
        else
            skilt(
                b,
                'stolpe',
                v.ved(...v.paa(a, BRUK + 2), a + Math.PI, side(a) * 3.4, -0.8),
                a,
                3.3,
                motsatt(a)
            );
    };
    for (const { slag, a } of deler) bruk[slag](a);

    /* ---------- husene, og teltene til lyktevaktene ---------- */
    let satt = 0;
    const skalha = itaaka ? 3 : [3, 4, 6, 8][hus];
    for (const a of ledige) {
        if (satt >= skalha) break;
        const [x, z] = v.paa(a, HUSRING),
            hoyder = [-1, 0, 1].flatMap((p) =>
                [-1, 0, 1].map((q) => bakke(x + p * 2.8, z + q * 2.8))
            );
        // Husene må stå på noenlunde flat mark.
        if (Math.max(...hoyder) - Math.min(...hoyder) > 1.7) continue;
        if (ut.vegger.some((w) => Math.hypot(w.x - x, w.z - z) < 4.4 + Math.max(w.hl, w.hb)))
            continue;
        const k = satt++,
            vri = a + Math.PI + (r() - 0.5) * 0.24;
        if (itaaka) {
            v.settPaa('telt', x, z, vri);
            continue;
        }
        const navn = k % 3 === 2 ? HOYT[(k + i) % 3] : LITE[(k + i) % 3],
            info = v.hus(navn, x, z, vri, FARGER[(k + i) % 6]),
            [gx, gz] = v.ved(x, z, vri, 0, info.b / 2 + 0.2),
            ved = r() < 0.5 ? -1 : 1,
            rot = r();
        // Ingen vimpler henger i veien for den som kommer med skyssen.
        if (gavler.length < 4 && Math.abs(vinkel(a, deler[0].a)) > 1.1)
            gavler.push([gx, bakke(x, z) + info.topp - 0.1, gz]);
        v.settPaa(
            rot < 0.35 ? 'ved' : rot < 0.6 ? 'tonne' : rot < 0.8 ? 'sekker' : 'hoy',
            ...v.ved(x, z, vri, ved * (info.l / 2 + 0.85), r() - 0.5),
            rot < 0.35 ? vri + Math.PI / 2 : vri
        );
        v.settPaa(
            'kar',
            ...v.ved(x, z, vri, -info.l * 0.36, info.b / 2 + 0.95),
            0,
            undefined,
            0.75
        );
        if (k % 3 === 0) ut.honer.push(v.ved(x, z, vri, ved * 1.2, info.b / 2 + 2));
        if (k % 3 === 1) {
            const f = v.ved(x, z, vri, 0.8, info.b / 2 + 1.8);
            ut.folk.push({ slag: k === 1 ? 'feie' : 'prate', x: f[0], z: f[1], r: vri });
        }
    }
    for (const g of gavler) {
        const l = Math.hypot(g[0] - fx, g[2] - fz);
        toy.vimpler([fx, fy + 6.5, fz], g, l * 0.035, Math.round(l / 0.75), VIMPLER);
    }

    /* ---------- lyktene, gjerdet og vaktene ---------- */
    const lykt = (a: number, d: number) => {
        const [x, z] = v.sett('lykt', a, d, a);
        ut.vegger.push({ x, z, hl: 0.15, hb: 0.15, r: 0, y1: bakke(x, z) + 3.4 });
        ut.lykter.push(new T.Vector3(x, bakke(x, z) + 2.9, z));
    };
    veier.forEach((q, k) => {
        lykt(q + 0.115, BASERADIUS - 0.5);
        const [x, z] = v.paa(q - 0.1, BASERADIUS - 1);
        if (k < 3) ut.folk.push({ slag: 'vakt', x, z, r: q });
    });
    // Lys mellom det du bruker, og et ekstra kors av dem der det alltid er tåke.
    deler.forEach(({ a }, k) => {
        const b = deler[k + 1]?.a ?? 9;
        if (b - a < 1 && fri((a + b) / 2, 0.2) && (itaaka || k % 2 === 0))
            lykt((a + b) / 2, BRUK + (itaaka ? 7 : 1));
    });
    const stykker = 70;
    for (let k = 0; k < stykker; k++) {
        const a = (k / stykker) * 6.283;
        if (fri(a, 0.13)) v.sett('palisade', a, BASERADIUS, a);
    }
    return ut;
};
