// Gruvene slik de ser ut: berget folk har hakket i, gangen inn, skinnene, vogna full av malm, lykta og verktøyet.

import * as T from 'three';
import { HAKKET, iGruva, type Gruve, type Gruvesak } from '../regler/gruver';
import { bakke } from '../regler/kart';
import { bland, jevn, stoy } from '../regler/tall';
import { fro, kvalitet, ny, tilf, type Bygg } from './bygg';
import { ball, ring, stang } from './former';
import { Klump, aare, mellom, somBerg, soyle, type Maling } from './malmsteiner';
import {
    type Berget,
    dammen,
    geodefyll,
    glassflak,
    hulrom,
    kran,
    krystaller,
    lavaror,
    raset,
    ribbeina,
    rottene,
    skallen,
    stillas,
    stubben,
    trapp,
    vannhjul,
} from './gruvevarianter';

const TOMMER = ['#8a5d3a', '#7a5233', '#9a6b43'],
    JERN = '#4a4756',
    TAU = '#d8bd86',
    STEIN = ['#8d8a9c', '#7b7890', '#a09cae'];

/** Tre høye stokker som møtes i toppen, med trinse, tau og ei bøtte. Den ses over trærne langs veien. */
export const loftebukk = () => {
    fro(511);
    const b = ny(),
        topp = 6.2;
    for (let i = 0; i < 3; i++) {
        const v = i * 2.094 + 0.4,
            s = Math.sin(v),
            c = Math.cos(v);
        stang(
            b,
            [s * 1.75, -0.2, c * 1.75],
            [-s * 0.22, topp + 0.4, -c * 0.22],
            0.15,
            0.11,
            TOMMER[i],
            7
        );
        // Tverrstokkene nede.
        const w = v + 2.094;
        stang(
            b,
            [s * 1.3, 1.55, c * 1.3],
            [Math.sin(w) * 1.3, 1.55, Math.cos(w) * 1.3],
            0.08,
            0.08,
            TOMMER[(i + 1) % 3],
            6
        );
    }
    ring(b, 0.28, 0.06, TAU, 0, topp - 0.1, 0, Math.PI / 2);
    ring(b, 0.24, 0.05, JERN, 0, topp - 0.62, 0);
    stang(b, [0.02, topp - 0.7, 0], [0.02, 2.25, 0], 0.03, 0.03, TAU, 5);
    b.legg(new T.CylinderGeometry(0.36, 0.28, 0.5, 10), TOMMER[0], 0.02, 1.9, 0);
    ring(b, 0.36, 0.035, JERN, 0.02, 2.05, 0, Math.PI / 2);
    // En rød vimpel.
    b.boks(0.9, 0.34, 0.03, '#d0493a', 0.5, topp + 0.55, 0, 0, 0.3);
    // Steinhaugen under.
    somBerg(() => {
        for (let i = 0; i < 11; i++) {
            const v = i * 2.4,
                d = 0.2 + i * 0.075,
                r = 0.44 - i * 0.02;
            ball(
                b,
                r,
                STEIN[i % 3],
                Math.sin(v) * d,
                r * 0.5,
                Math.cos(v) * d,
                0,
                v,
                0,
                [1.1, 0.8, 1],
                kvalitet.hoy ? 1 : 0
            );
        }
    });
    return b;
};
/** Vogna på to skinner. `lass` er fargen på det som ligger i, så du ser hva gruva har. */
export const malmvogn = (lass: string[], skinner = true) => {
    fro(512);
    const b = ny();
    for (const s of [-1, 1]) {
        if (skinner) b.boks(0.09, 0.1, 5.4, JERN, s * 0.46, 0.13, 0);
        for (const z of [-0.5, 0.5]) {
            b.legg(
                new T.CylinderGeometry(0.25, 0.25, 0.09, 12),
                JERN,
                s * 0.46,
                0.42,
                z,
                0,
                0,
                Math.PI / 2
            );
        }
    }
    if (skinner)
        for (let i = 0; i < 7; i++) b.boks(1.5, 0.09, 0.2, TOMMER[i % 3], 0, 0.05, -2.4 + i * 0.8);
    b.fas(0.03);
    b.boks(1.02, 0.1, 1.6, TOMMER[1], 0, 0.62, 0);
    for (const s of [-1, 1]) {
        b.boks(0.08, 0.62, 1.66, TOMMER[0], s * 0.55, 0.96, 0, 0, 0, s * -0.14);
        b.boks(1.1, 0.62, 0.08, TOMMER[2], 0, 0.96, s * 0.8);
    }
    b.fas(0);
    for (const z of [-0.84, 0.84]) b.boks(1.24, 0.08, 0.05, JERN, 0, 1.22, z);
    somBerg(() => {
        for (let i = 0; i < 13; i++)
            ball(
                b,
                0.23,
                i % 3 ? lass[i % lass.length] : STEIN[i % 2],
                ((i % 3) - 1) * 0.3,
                1.2 + (i % 4) * 0.06,
                -0.6 + Math.floor(i / 3) * 0.3,
                i,
                i * 1.7,
                0,
                [1, 0.85, 1.1],
                0
            );
    });
    return b;
};
/** En stolpe med lykt, og en kasse med hakker oppi. */
export const lyktestolpe = () => {
    fro(513);
    const b = ny();
    stang(b, [0, -0.2, 0], [0, 2.7, 0], 0.09, 0.07, TOMMER[1], 6);
    stang(b, [0, 2.55, 0], [0.62, 2.62, 0], 0.05, 0.045, TOMMER[1], 5);
    stang(b, [0, 2.15, 0], [0.4, 2.58, 0], 0.035, 0.035, TOMMER[1], 5);
    b.boks(0.26, 0.05, 0.26, JERN, 0.6, 2.42, 0);
    b.boks(0.19, 0.28, 0.19, '*#ffd777', 0.6, 2.25, 0);
    b.boks(0.26, 0.05, 0.26, JERN, 0.6, 2.08, 0);
    b.boks(0.75, 0.5, 0.55, TOMMER[2], -0.62, 0.25, 0.1);
    for (const [x, r] of [
        [-0.78, 0.2],
        [-0.5, -0.16],
    ]) {
        stang(b, [x, 0.3, 0.1], [x + r, 1.25, 0.1], 0.035, 0.035, TOMMER[0], 5);
        stang(b, [x + r - 0.3, 1.14, 0.1], [x + r, 1.27, 0.1], 0.02, 0.045, JERN, 5);
        stang(b, [x + r, 1.27, 0.1], [x + r + 0.3, 1.14, 0.1], 0.045, 0.02, JERN, 5);
    }
    return b;
};

/** Gangen inn i fjellet: stokker som holder taket, og mørket innover. */
const gang = () => {
    fro(514);
    const b = ny();
    b.boks(3, 3.1, 0.1, '#0c0a12', 0, 1.5, 0.12);
    // Tre rammer etter hverandre. De innerste er mindre og mørkere, så det ser langt ut.
    for (const [z, k, f] of [
        [0.3, 0.72, '#33241c'],
        [0.62, 0.86, '#5b3f2b'],
        [1.05, 1.02, TOMMER[0]],
    ] as [number, number, string][]) {
        const w = 1.62 * k,
            h = 2.95 * k;
        stang(b, [-w - 0.16, -0.2, z], [-w + 0.1, h, z + 0.04], 0.17, 0.15, f, 7);
        stang(b, [w + 0.18, -0.2, z], [w - 0.08, h - 0.05, z], 0.18, 0.15, f, 7);
        stang(b, [-w - 0.42, h + 0.06, z], [w + 0.46, h - 0.02, z], 0.19, 0.17, f, 7);
    }
    // Planker over åpningen, og steinene de holder oppe.
    for (let i = 0; i < 5; i++)
        b.boks(
            0.62,
            0.1,
            1.15,
            TOMMER[i % 3],
            -1.42 + i * 0.7,
            3.22,
            0.62,
            0,
            0.06 - i * 0.03,
            0.02
        );
    somBerg(() => {
        for (let i = 0; i < 9; i++)
            new Klump(
                0.42 + tilf() * 0.3,
                [-2.2 + i * 0.55, 3.5 + tilf() * 0.3, 0.3 + tilf() * 0.4],
                [1.2, 0.8, 1],
                0.1,
                6
            ).legg(b, (_, n) => mellom('#5d5a64', '#8f8c96', 0.4 + n.y * 0.5), 1);
    });
    return b;
};
/** Hula under breen. Isen blir mørkere blå innover. */
const ishule = () => {
    fro(516);
    const b = ny();
    ['#9fd3ec', '#4f93ba', '#2a6389', '#153c5c', '#0a1f35'].forEach((f, i) => {
        const g = new T.CircleGeometry(2.5 - i * 0.4, 11);
        g.scale(0.82, 1.2, 1);
        b.legg(g, f, i * 0.07, 1.5 - i * 0.2, 0.3 + i * 0.04, 0, 0, 0.1);
    });
    somBerg(() => {
        // Kanten av is rundt hula, og istapper som henger ned fra den.
        for (let i = 0; i < 9; i++) {
            const a = -0.25 + (i / 8) * (Math.PI + 0.5);
            new Klump(
                0.7 + tilf() * 0.35,
                [Math.cos(a) * 2.35, 1.4 + Math.sin(a) * 2.95, 0.35 + tilf() * 0.25],
                [1, 1.1, 0.9],
                0.18,
                13
            ).legg(b, (_, n) => mellom('#7fb9d8', '#f2fbff', 0.4 + n.y * 0.6), 2);
        }
        for (let i = 0; i < 11; i++) {
            const u = (i / 10) * 2 - 1,
                h = 0.5 + tilf() * 1.1;
            b.legg(
                new T.ConeGeometry(0.11 + h * 0.05, h, 5),
                i % 2 ? '#e4f6ff' : '#b5e0f3',
                u * 1.75,
                1.4 + Math.sqrt(1 - u * u * 0.7) * 2.6 - h / 2,
                0.62 + tilf() * 0.2,
                Math.PI,
                0,
                0
            );
        }
    });
    return b;
};
/** En sprekk i berget der det gløder langt der inne. */
const glugge = () => {
    fro(515);
    const b = ny();
    ['#120a0c', '#4a1608', '*#b93a0c', '*#ff7a24', '*#ffc55a'].forEach((f, i) => {
        const g = new T.CircleGeometry(1.9 - i * 0.36, 9);
        g.scale(0.74, 1.25, 1);
        b.legg(g, f, i * 0.05, 1.5 - i * 0.16, 0.3 + i * 0.04, 0, 0, 0.12);
    });
    somBerg(() => {
        for (let i = 0; i < 11; i++) {
            const a = -0.5 + (i / 10) * (Math.PI + 1),
                h = 0.9 + tilf() * 1.1;
            b.legg(
                soyle(0.36, 0.33, h, 6, tilf() - 0.5),
                (_, y) => (y > h * 0.9 ? '#6f6261' : '#2f272b'),
                Math.cos(a) * 1.75,
                Math.max(-0.2, 1.35 + Math.sin(a) * 2.2 - h * 0.4),
                0.3 + tilf() * 0.35,
                0.1,
                tilf(),
                0
            );
        }
    });
    return b;
};
const stige = () => {
    const b = ny();
    for (const s of [-1, 1])
        stang(b, [s * 0.34, -0.1, 0.6], [s * 0.3, 3.5, -0.75], 0.06, 0.05, TOMMER[1], 5);
    for (let i = 0; i < 8; i++) {
        const u = 0.09 + i * 0.12;
        stang(
            b,
            [-0.38, u * 3.6, 0.6 - u * 1.35],
            [0.38, u * 3.6 + 0.03, 0.6 - u * 1.35],
            0.04,
            0.04,
            TOMMER[i % 3],
            5
        );
    }
    return b;
};

type Bergfarge = {
    mork: string;
    lys: string;
    topp: string;
    dekke: number;
    frisk: string;
    aare: string;
};
/** Fargene på berget: i skyggen, i lyset, det som ligger oppå, og der noen nettopp har hakket. */
const BERG: Record<Gruve['berg'], Bergfarge> = {
    knaus: {
        mork: '#6a645f',
        lys: '#a59c92',
        topp: '#7f9a52',
        dekke: 0.45,
        frisk: '#b39c8a',
        aare: '#c4683a',
    },
    fjell: {
        mork: '#54535d',
        lys: '#8d8c97',
        topp: '#f0f5fa',
        dekke: 0.9,
        frisk: '#9a8f8d',
        aare: '#a34c2e',
    },
    is: {
        mork: '#6ba3c4',
        lys: '#c6e6f4',
        topp: '#f6fbff',
        dekke: 0.95,
        frisk: '#c9ebf8',
        aare: '#ffffff',
    },
    basalt: {
        mork: '#5d5158',
        lys: '#8f8083',
        topp: '#b3a5a6',
        dekke: 0,
        frisk: '#4b4044',
        aare: '#ff7a28',
    },
    taake: {
        mork: '#3f3a57',
        lys: '#7d769c',
        topp: '#4fa39a',
        dekke: 0.5,
        frisk: '#8f88b4',
        aare: '#8ff0e6',
    },
    aske: {
        mork: '#40353a',
        lys: '#75656a',
        topp: '#92827f',
        dekke: 0.5,
        frisk: '#9b8a92',
        aare: '#e58bb0',
    },
    skifer: {
        mork: '#8f7f68',
        lys: '#cdbb98',
        topp: '#8fa658',
        dekke: 0.4,
        frisk: '#dccaa6',
        aare: '#c4683a',
    },
    irr: {
        mork: '#4f6a60',
        lys: '#9aa996',
        topp: '#6f9a52',
        dekke: 0.7,
        frisk: '#79a08d',
        aare: '#3fc4a4',
    },
    rust: {
        mork: '#5f3d35',
        lys: '#a8705a',
        topp: '#eef3f8',
        dekke: 0.85,
        frisk: '#c07f5e',
        aare: '#dfe6ee',
    },
    obsidian: {
        mork: '#232127',
        lys: '#5c5864',
        topp: '#3a373f',
        dekke: 0.3,
        frisk: '#47434e',
        aare: '#ff7a28',
    },
    geode: {
        mork: '#4a3d42',
        lys: '#84727a',
        topp: '#a08d8c',
        dekke: 0.5,
        frisk: '#a07f8c',
        aare: '#fff6ee',
    },
    bein: {
        mork: '#4a4358',
        lys: '#8d849f',
        topp: '#5fa598',
        dekke: 0.5,
        frisk: '#a79cb8',
        aare: '#8ff0e6',
    },
    krystall: {
        mork: '#3d4470',
        lys: '#7f8cc4',
        topp: '#8fd8dc',
        dekke: 0.45,
        frisk: '#98a4e0',
        aare: '#c9fffa',
    },
    stubbe: {
        mork: '#4c4460',
        lys: '#9a8db0',
        topp: '#5fa598',
        dekke: 0.6,
        frisk: '#a395ba',
        aare: '#8ff0e6',
    },
};
/** Der gangen, hullet eller stillaset står, er berget hakket flatt. */
const AAPNING: Gruvesak[] = ['gang', 'glugge', 'ras', 'ror', 'hul', 'stillas'];
/** Tingene som er en ferdig modell og bare settes ned. */
const MODELL: Partial<Record<Gruvesak, (g: Gruve, lass: string[]) => Bygg>> = {
    gang: () => gang(),
    glugge: (g) => (g.berg === 'is' ? ishule() : glugge()),
    stige: () => stige(),
    bukk: () => loftebukk(),
    lykt: () => lyktestolpe(),
    vogn: (g, lass) => malmvogn(lass, !g.skinner),
    kran,
    ras: raset,
    dam: dammen,
    hjul: vannhjul,
    stillas,
    ror: lavaror,
    skalle: skallen,
    hul: hulrom,
};
const GRAD = Math.PI / 180;
/**
 * Alt som står i en gruve, i ett tegnekall. Midten av gruva er null, og høyden følger bakken. Den bygges litt om gangen,
 * ett berg for hver gang du spør, så bildet ikke stopper når du nærmer deg.
 */
export function* gruvebygg(g: Gruve, lass: string[]): Generator<undefined, T.BufferGeometry> {
    const b = ny(),
        y0 = bakke(g.x, g.z),
        F = BERG[g.berg],
        frogn = GRUVEFRO[g.id] ?? 900,
        plass = (a: number, c: number): [number, number, number] => {
            const [x, z] = iGruva(g, a, c);
            return [x - g.x, bakke(x, z) - y0, z - g.z];
        },
        maling: Maling = (p, n, frisk) => {
            const s = stoy(p.x * 0.55 + frogn, p.z * 0.55 + p.y * 0.8);
            if (frisk) {
                const v = aare(p.clone().multiplyScalar(0.62), frogn);
                return v < 0.055
                    ? mellom(F.aare, F.frisk, v * 13)
                    : mellom(F.mork, F.frisk, 0.62 + s * 1.2);
            }
            // Lagene i berget.
            const c = mellom(
                F.mork,
                F.lys,
                0.42 + s + n.y * 0.35 + Math.sin(p.y * 4.2 + s * 9) * 0.16
            );
            return F.dekke ? mellom(c.clone(), F.topp, jevn(n.y + s * 0.5, 0.5, 0.8) * F.dekke) : c;
        };
    for (const [i, [a, c, r, h]] of g.fjell.entries()) {
        fro(frogn + i * 17);
        const [x, , z] = plass(a, c);
        let lav = 1e9;
        for (let k = 0; k < 8; k++)
            lav = Math.min(
                lav,
                bakke(
                    g.x + x + Math.sin(k * 0.785) * r * 0.8,
                    g.z + z + Math.cos(k * 0.785) * r * 0.8
                )
            );
        const y = lav - y0,
            her = bakke(g.x + x, g.z + z) - y0,
            // Der noen har hakket, er berget flatt: foran hver åre og rundt åpningen inn.
            snitt = [
                ...g.aarer.filter((q) => q[1] === i).map((q) => q[2] * GRAD),
                ...g.pynt
                    .filter(([q, pa, pc]) => AAPNING.includes(q) && Math.hypot(pa - a, pc - c) < r)
                    .map(() => 0),
                // Den største geoden er delt på midten.
                ...(g.berg === 'geode' && !i ? [0] : []),
            ].map((v) => g.vend + v),
            her_: Berget = { x, y, z, her, r, h, vend: g.vend };
        somBerg(() => {
            if (g.berg === 'skifer') return trapp(b, her_, F.mork, F.lys, F.frisk, F.topp);
            if (g.berg === 'stubbe' && !i) return stubben(b, her_, snitt);
            if (g.berg === 'basalt') {
                const S = 0.94;
                for (let u = -9; u <= 9; u++)
                    for (let w = -9; w <= 9; w++) {
                        const px = (u + (w % 2 ? 0.5 : 0)) * S,
                            pz = w * S * 0.866,
                            d = Math.hypot(px, pz) / r;
                        if (
                            d > 0.9 ||
                            snitt.some(
                                (v) =>
                                    px * Math.sin(v) + pz * Math.cos(v) > r * (HAKKET - 0.1) &&
                                    Math.abs(px * Math.cos(v) - pz * Math.sin(v)) < 1.5
                            )
                        )
                            continue;
                        // Her og der er søylene knekt, og da ser du ned i gløden.
                        const glor = d < 0.8 && tilf() < 0.1,
                            side = tilf() < 0.5 ? F.mork : F.lys;
                        const topp =
                                her + h * (1 - d * d * 0.72) * (glor ? 0.62 : 0.8 + tilf() * 0.3),
                            hoy = topp - y + 1;
                        b.legg(
                            soyle(S * 0.565, S * 0.54, hoy, 6, (tilf() - 0.5) * 0.5),
                            (_, q) => (q > hoy - 0.32 ? (glor ? '*#ff7a24' : F.topp) : side),
                            x + px,
                            y - 1,
                            z + pz,
                            0,
                            0.52,
                            0
                        );
                    }
                return;
            }
            const k = new Klump(
                r,
                [x, bland(y, her, 0.5) + h * 0.16, z],
                // Krystallene og flakene er høye. Berget under dem er lavere.
                [1, (h * (g.berg === 'krystall' || g.berg === 'obsidian' ? 0.5 : 0.84)) / r, 1],
                g.berg === 'is' ? 0.2 : 0.17,
                g.berg === 'is' ? 13 : 10
            );
            for (const v of snitt) k.slaaAv(Math.sin(v), 0.1, Math.cos(v), HAKKET);
            k.legg(b, maling, kvalitet.hoy ? 9 : 6);
            if (g.berg === 'geode' && !i) geodefyll(b, her_);
            if (g.berg === 'krystall') krystaller(b, her_);
            if (g.berg === 'obsidian') glassflak(b, her_);
            // Ras og løse steiner ved foten, så berget ikke stikker rett opp av bakken.
            for (let q = 0; q < 6; q++) {
                const v = tilf() * 6.283,
                    d = r * (0.84 + tilf() * 0.22),
                    s = 0.3 + tilf() * 0.55;
                if (snitt.some((w) => Math.cos(w - v) > 0.86)) continue;
                const sx = x + Math.sin(v) * d,
                    sz = z + Math.cos(v) * d;
                // Ikke på kanten av stupet bak.
                if (Math.abs(bakke(g.x + sx, g.z + sz) - lav) > 1.6) continue;
                new Klump(
                    s,
                    [sx, bakke(g.x + sx, g.z + sz) - y0 + s * 0.2, sz],
                    [1.15, 0.8, 1],
                    0.12,
                    7
                ).legg(b, maling, 2);
            }
        }, g.berg !== 'knaus');
        yield;
    }
    for (const [hva, a, c, vri] of g.pynt) {
        const [x, y, z] = plass(a, c),
            r = g.vend + vri * GRAD;
        if (hva === 'haug') somBerg(() => haugen(b, maling, F, lass, a, c, plass));
        else if (hva === 'bue') somBerg(() => buen(b, maling, a, c, plass));
        else if (hva === 'ribbein') somBerg(() => ribbeina(b, a, c, plass));
        else b.del(MODELL[hva]!(g, lass), x, y - 0.04, z, r);
        yield;
    }
    if (g.berg === 'stubbe') somBerg(() => rottene(b, g.fjell, plass));
    if (g.skinner) skinnene(b, g.skinner, plass);
    return b.geo(0.12);
}
const GRUVEFRO: Record<string, number> = {
    kobber: 910,
    jern: 921,
    glo: 933,
    stjerne: 946,
    edelstein: 958,
    frost: 967,
    trappene: 971,
    dammen: 982,
    stillaset: 993,
    lavaroret: 1004,
    geoden: 1015,
    beina: 1026,
    krystallene: 1037,
    stubben: 1048,
};
type Plass = (a: number, c: number) => [number, number, number];
/** Haugen med stein som er båret ut. Litt malm er blitt med på lasset. */
const haugen = (
    b: Bygg,
    f: Maling,
    F: Bergfarge,
    lass: string[],
    a: number,
    c: number,
    plass: Plass
) => {
    fro(530 + Math.round(a * 10));
    const [x, y, z] = plass(a, c);
    new Klump(2.1, [x, y - 0.15, z], [1.1, 0.5, 0.95], 0.2, 0).legg(b, f, 5);
    for (let i = 0; i < 26; i++) {
        const v = i * 2.4,
            d = Math.sqrt(i / 26) * 2.3,
            r = 0.16 + tilf() * 0.24;
        b.legg(
            new T.DodecahedronGeometry(r),
            i % 5 === 2 ? lass[i % lass.length] : i % 2 ? F.lys : F.frisk,
            x + Math.sin(v) * d,
            y + Math.max(0.05, 0.95 * (1 - (d / 2.3) ** 2)),
            z + Math.cos(v) * d,
            i,
            v,
            0,
            [1.2, 0.85, 1]
        );
    }
};
/** Resten av taket i grotta: en bue av stein fra vegg til vegg. */
const buen = (b: Bygg, f: Maling, a: number, c: number, plass: Plass) => {
    fro(541);
    for (let i = 0; i <= 10; i++) {
        const v = (i / 10) * Math.PI,
            [x, y, z] = plass(a - Math.cos(v) * 6.6, c + Math.sin(i * 1.3) * 0.5);
        new Klump(
            1.35 + tilf() * 0.45 + Math.abs(Math.cos(v)) * 0.5,
            [x, bland(y, 0.8, Math.sin(v)) + Math.sin(v) * 6.1, z],
            [1.1, 0.85, 1],
            0.16,
            9
        ).legg(b, f, 4);
    }
};
/** Skinner som følger bakken. */
const skinnene = (b: Bygg, l: [number, number][], plass: Plass) => {
    const k = new T.CatmullRomCurve3(l.map(([a, c]) => new T.Vector3(a, 0, c))),
        lengde = k.getLength(),
        n = Math.round(lengde / 0.75),
        for_: ([number, number, number] | null)[] = [null, null];
    for (let i = 0; i <= n; i++) {
        const p = k.getPointAt(i / n),
            t = k.getTangentAt(i / n),
            ut = [-1, 1].map((s) => plass(p.x + t.z * s * 0.46, p.z - t.x * s * 0.46)),
            sv = [-1, 1].map((s) => plass(p.x + t.z * s * 0.8, p.z - t.x * s * 0.8));
        stang(
            b,
            [sv[0][0], sv[0][1] + 0.09, sv[0][2]],
            [sv[1][0], sv[1][1] + 0.09, sv[1][2]],
            0.1,
            0.1,
            TOMMER[i % 3],
            5
        );
        ut.forEach(([x, y, z], q) => {
            const f = for_[q];
            if (f) stang(b, [f[0], f[1] + 0.2, f[2]], [x, y + 0.2, z], 0.05, 0.05, JERN, 4);
            for_[q] = [x, y, z];
        });
    }
};
