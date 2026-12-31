// Gruvene som ikke ligner på de andre: et steinbrudd i trapper, en druknet gruve, et stillas, et rør av lava, en delt
// geode, et beinrom, en skog av krystaller og en stubbe av stein.

import * as T from 'three';
import { HAKKET, type Fjell } from '../regler/gruver';
import { bland, jevn, klem, stoy } from '../regler/tall';
import { fro, ny, tilf, type Bygg } from './bygg';
import { ball, ring, slange, stang } from './former';
import { Klump, krystall, mellom, somBerg, type Maling } from './malmsteiner';

const TOMMER = ['#8a5d3a', '#7a5233', '#9a6b43'],
    GAMMEL = ['#6d6253', '#5c5449', '#7d7260'],
    JERN = '#4a4756',
    TAU = '#d8bd86',
    BEIN = ['#e6dcc4', '#cfc3a8', '#b3a68d'];
type P3 = [number, number, number];
/** Et berg slik det skal bygges: hvor det står, hvor bredt og høyt det er, og hvilken vei gruva vender. */
export type Berget = {
    x: number;
    y: number;
    z: number;
    her: number;
    r: number;
    h: number;
    vend: number;
};

/* ---------- bergene ---------- */
/** Steinbruddet: blokker saget ut i trapper. */
export const trapp = (
    b: Bygg,
    q: Berget,
    mork: string,
    lys: string,
    frisk: string,
    topp: string
) => {
    const hl = q.r * HAKKET,
        n = Math.round((hl * 2) / 1.45),
        s = (hl * 2) / n,
        c = Math.cos(q.vend),
        d = Math.sin(q.vend);
    b.fas(0.07);
    for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
            const u = (i + 0.5) * s - hl,
                w = (j + 0.5) * s - hl;
            if (Math.hypot(u, w) > q.r * 0.88) continue;
            // Trinnene stiger innover og bakover.
            const inn = Math.min(i, n - 1 - i, n - 1 - j),
                hoy = q.h * [0.42, 0.72, 0.98][Math.min(2, inn)] * (tilf() < 0.14 ? 0.82 : 1),
                lag = Math.max(1, Math.round(hoy / 1.25)),
                bunn = Math.min(q.y, q.her) - 0.8;
            for (let k = 0; k < lag; k++) {
                const y0 = k ? q.her + (hoy * k) / lag : bunn,
                    y1 = q.her + (hoy * (k + 1)) / lag,
                    rykk = (tilf() - 0.5) * 0.12,
                    ute = k === lag - 1,
                    t = (k * 0.37 + i * 0.21 + j * 0.13) % 1;
                b.boks(
                    s * 0.99,
                    y1 - y0 - 0.03,
                    s * 0.99,
                    ute && inn > 0 && tilf() < 0.45
                        ? topp
                        : t < 0.3
                          ? frisk
                          : `#${mellom(mork, lys, 0.25 + t * 0.75).getHexString()}`,
                    q.x + (u + rykk) * c + (w + rykk) * d,
                    (y0 + y1) / 2,
                    q.z - (u + rykk) * d + (w + rykk) * c,
                    0,
                    q.vend
                );
            }
        }
    b.fas(0);
};
const GEODE = [
    '#5d4c50',
    '#f3e2d3',
    '#d98f7c',
    '#fff4ea',
    '#b9566f',
    '#f6d5dc',
    '#7a3aa0',
    '#4a2170',
];
/** Krystallene inne i den største geoden. */
export const geodefyll = (b: Bygg, q: Berget) => {
    const ut = new T.Vector3(Math.sin(q.vend), 0.1, Math.cos(q.vend)).normalize(),
        si = new T.Vector3(Math.cos(q.vend), 0, -Math.sin(q.vend)),
        y = bland(q.y, q.her, 0.5) + q.h * 0.16,
        R = q.r * 0.44;
    // Stripene i skallet, fra kanten og inn.
    GEODE.forEach((f, i) => {
        const g = new T.CircleGeometry(1, 48),
            p = g.attributes.position;
        for (let k = 1; k < p.count; k++) {
            const v = Math.atan2(p.getY(k), p.getX(k)),
                w =
                    q.r *
                    (0.66 - i * 0.034) *
                    (1 + 0.05 * Math.sin(v * 3) + 0.03 * Math.sin(v * 7 + i * 0.3));
            p.setXY(k, Math.cos(v) * w, Math.sin(v) * w * 1.08);
        }
        b.legg(
            g,
            f,
            q.x + ut.x * q.r * (0.755 + i * 0.004),
            y,
            q.z + ut.z * q.r * (0.755 + i * 0.004),
            0,
            q.vend
        );
    });
    for (let i = 0; i < 90; i++) {
        const v = i * 2.4,
            d = Math.sqrt((i + 0.5) / 90) * R,
            a = Math.cos(v) * d,
            o = Math.sin(v) * d,
            f = tilf();
        if (y + o < q.her + 0.1) continue;
        const n = ut
            .clone()
            .addScaledVector(si, -a * 0.09 + (tilf() - 0.5) * 0.5)
            .setY(-o * 0.09 + (tilf() - 0.5) * 0.5)
            .normalize();
        krystall(
            b,
            [q.x + ut.x * q.r * 0.75 + si.x * a, y + o, q.z + ut.z * q.r * 0.75 + si.z * a],
            n,
            0.17 + f * 0.17,
            0.45 + f * 0.8,
            ['*#a24fd0', '*#cf6fe6', '*#7d3bb8', '*#eda6ff'][i % 4]
        );
    }
};
/** Høye krystaller som vokser opp av berget i alle retninger. */
export const krystaller = (b: Bygg, q: Berget) => {
    const n = 7 + Math.round(q.r);
    for (let i = 0; i < n; i++) {
        const v = i * 2.4 + q.x,
            d = i ? q.r * (0.2 + 0.42 * Math.sqrt(i / n)) : 0,
            hoy = q.h * (i ? 0.45 + tilf() * 0.4 : 1.02),
            r = q.r * (i ? 0.11 + tilf() * 0.07 : 0.24),
            skra = i ? 0.2 + (d / q.r) * 0.55 : 0.08;
        krystall(
            b,
            [q.x + Math.sin(v) * d, q.her - 0.4, q.z + Math.cos(v) * d],
            new T.Vector3(Math.sin(v) * skra, 1, Math.cos(v) * skra).normalize(),
            r,
            hoy,
            ['*#6f62d8', '#5aa9d8', '*#8f7cf0', '*#4fbfd0', '*#a8f5ef'][i % 5]
        );
    }
};
/** Svarte, blanke flak av vulkansk glass som stikker opp av berget. */
export const glassflak = (b: Bygg, q: Berget) => {
    const n = 5 + Math.round(q.r * 0.9);
    for (let i = 0; i < n; i++) {
        const v = i * 2.4 + q.z,
            d = q.r * (0.12 + 0.44 * Math.sqrt(i / n)),
            hoy = q.h * (0.55 + tilf() * 0.5),
            r = 0.5 + tilf() * q.r * 0.13,
            g = new T.ConeGeometry(r, hoy, 4 + (i % 2), 1).toNonIndexed();
        g.computeVertexNormals();
        b.legg(
            g,
            ['#26242b', '#38353f', '#1c1a20', '#55505f'][i % 4],
            q.x + Math.sin(v) * d,
            q.her + hoy * 0.42,
            q.z + Math.cos(v) * d,
            Math.cos(v) * 0.28,
            tilf() * 3,
            -Math.sin(v) * 0.28,
            [1, 1, 0.55]
        );
    }
};
/** Stubben av et kjempetre som er blitt til stein. `fri` er retningene der det ikke skal vokse røtter ut. */
export const stubben = (b: Bygg, q: Berget, fri: number[]) => {
    const N = 92,
        M = 34,
        R = q.r * HAKKET,
        p: number[] = [],
        ix: number[] = [],
        bunn = Math.min(q.y, q.her) - 1;
    for (let j = 0; j <= M; j++)
        for (let i = 0; i < N; i++) {
            const v = (i / N) * Math.PI * 2,
                naer = fri.reduce((m, w) => Math.max(m, Math.cos(v - w)), -1),
                rot = Math.max(0, Math.sin(v * 7 + 1)) * (1 - jevn(naer, 0.86, 0.97)),
                topp = q.h * (0.74 + stoy(Math.sin(v) * 2.4, Math.cos(v) * 2.4) * 0.75),
                u = j / M,
                y = u < 0.93 ? (u / 0.93) * topp : topp - (u - 0.93) * 14,
                inn = u < 0.93 ? 1 : 1 - (u - 0.93) * 5,
                rad =
                    R *
                    inn *
                    (1 +
                        rot * 0.62 * Math.exp(-Math.max(0, y) / 1.7) +
                        0.045 * Math.sin(v * 23) +
                        0.03 * Math.sin(v * 9 + y) -
                        0.1 * klem(y / q.h, 0, 1));
            p.push(q.x + Math.sin(v) * rad, j ? q.her + y : bunn, q.z + Math.cos(v) * rad);
        }
    for (let j = 0; j < M; j++)
        for (let i = 0; i < N; i++) {
            const a = j * N + i,
                c = j * N + ((i + 1) % N);
            ix.push(a, c, a + N, c, c + N, a + N);
        }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    b.legg(g, (x, y, z) => {
        const v = Math.atan2(x - q.x, z - q.z),
            s = Math.sin(v * 23) * 0.3 + stoy(v * 6, y * 0.5) * 0.9,
            o = y - q.her;
        return `#${mellom('#4c4460', '#a497b8', 0.42 + s + o * 0.03).getHexString()}`;
    });
    // Årene av stjernemalm slynger seg opp langs stammen, ut og inn av barken.
    for (let k = 0; k < 7; k++) {
        const v0 = q.vend - 1.5 + k * 0.5 + tilf() * 0.2;
        slange(
            b,
            Array.from({ length: 9 }, (_, i): P3 => {
                const v = v0 + Math.sin(i * 0.9 + k * 2) * 0.16,
                    y = 0.6 + (i / 8) * q.h * (0.5 + (k % 3) * 0.08),
                    d = R * (1.035 - (0.1 * y) / q.h);
                return [q.x + Math.sin(v) * d, q.her + y, q.z + Math.cos(v) * d];
            }),
            0.13,
            0.05,
            '*#7fe9df',
            26,
            5
        );
    }
};
/** Røttene som strekker seg fra stubben og over steinene rundt. */
export const rottene = (b: Bygg, fjell: Fjell[], plass: (a: number, c: number) => P3) => {
    const [a0, c0, r0] = fjell[0];
    for (const [i, [a, c, r, h]] of fjell.slice(1, 5).entries()) {
        const l = Math.hypot(a - a0, c - c0),
            ua = (a - a0) / l,
            uc = (c - c0) / l;
        for (const [k, vri] of [-0.55, 0.5].entries()) {
            // Foran er det bare én rot, på utsiden, så du ser godt når du hakker.
            if (c > 0 && vri * a > 0) continue;
            // Til siden for steinen, og ned i bakken bak den.
            const pa = -uc * vri * r,
                pc = ua * vri * r,
                ved = (t: number, o: number, s = 1): P3 => {
                    const [x, y, z] = plass(a0 + ua * t + pa * s, c0 + uc * t + pc * s);
                    return [x, y + o, z];
                };
            slange(
                b,
                [
                    ved(r0 * 0.55, 3.6 + k, 0.3),
                    ved(r0 * 0.95, 4.3 + k * 0.6, 0.6),
                    ved((r0 + l - r) * 0.55, h + 1.5 + k * 0.4),
                    ved(l, h * 0.95),
                    ved(l + r * 0.8, h * 0.4),
                    ved(l + r * 1.35, -0.4),
                ],
                0.66 - k * 0.16,
                0.2,
                (_, y) => (Math.sin(y * 9 + i) > 0.3 ? '#7c7192' : '#5f5676'),
                16,
                7
            );
        }
    }
};

/* ---------- tingene ---------- */
/** En kran av tre som løfter ut blokker, og de ferdige blokkene ved siden av. */
export const kran = () => {
    fro(561);
    const b = ny();
    stang(b, [0, -0.3, 0], [0, 6.4, 0], 0.2, 0.15, TOMMER[0], 8);
    for (let i = 0; i < 4; i++) {
        const v = i * 1.571 + 0.78;
        stang(b, [Math.sin(v) * 1.5, 0, Math.cos(v) * 1.5], [0, 2.3, 0], 0.1, 0.09, TOMMER[1], 6);
    }
    stang(b, [0.9, 2.2, 0], [-4.4, 6.9, 0], 0.15, 0.1, TOMMER[2], 7);
    stang(b, [0, 6.3, 0], [-4.3, 6.8, 0], 0.03, 0.03, TAU, 4);
    stang(b, [0, 6.3, 0], [0.9, 2.2, 0], 0.03, 0.03, TAU, 4);
    ring(b, 0.26, 0.06, JERN, Math.PI * 2, 12, -4.3, 6.55, 0);
    stang(b, [-4.3, 6.4, 0], [-4.3, 4.2, 0], 0.03, 0.03, TAU, 4);
    for (const s of [-1, 1])
        for (const t of [-1, 1])
            stang(b, [-4.3, 4.2, 0], [-4.3 + s * 0.5, 3.5, t * 0.36], 0.025, 0.025, TAU, 4);
    b.fas(0.06);
    b.boks(1.3, 0.85, 0.9, '#cbb896', -4.3, 3.06, 0, 0, 0.3);
    // De ferdige blokkene.
    for (const [x, y, z, v] of [
        [2, 0.42, 0.9, 0.1],
        [2.1, 0.42, -0.35, -0.08],
        [2, 1.28, 0.3, 0.2],
    ])
        b.boks(1.4, 0.84, 1, y > 1 ? '#d8c7a6' : '#bba985', x, y, z, 0, v);
    b.fas(0);
    b.legg(new T.CylinderGeometry(0.3, 0.3, 0.8, 10), TOMMER[1], 0.45, 1.5, 0, Math.PI / 2, 0, 0);
    return b;
};
/** Gangen der taket har falt ned: knekte stokker og stein i åpningen. */
export const raset = () => {
    fro(562);
    const b = ny();
    b.boks(2.7, 2.7, 0.1, '#0d1014', 0, 1.3, 0.1);
    stang(b, [-1.6, -0.2, 0.7], [-1.35, 2.9, 0.75], 0.2, 0.17, GAMMEL[0], 7);
    stang(b, [1.7, -0.2, 0.7], [1.5, 1.7, 0.75], 0.2, 0.18, GAMMEL[1], 7);
    stang(b, [-2, 3.05, 0.75], [1.9, 1.5, 0.95], 0.2, 0.18, GAMMEL[2], 7);
    stang(b, [0.2, 0.2, 1.5], [1.3, 2.6, 0.5], 0.13, 0.12, GAMMEL[0], 6);
    for (let i = 0; i < 4; i++)
        b.boks(
            0.5,
            0.09,
            1.5,
            GAMMEL[i % 3],
            -1 + i * 0.7,
            0.5 + i * 0.2,
            1.1,
            0.5 - i * 0.2,
            i,
            0.2
        );
    somBerg(() => {
        for (let i = 0; i < 15; i++) {
            const u = tilf() * 2 - 1,
                o = tilf();
            new Klump(
                0.35 + tilf() * 0.35,
                [0.5 + u * 1.5, o * 1.5 * (1 - Math.abs(u) * 0.5), 0.45 + (1 - o) * 1.1],
                [1.15, 0.85, 1],
                0.1,
                7
            ).legg(b, (_, n) => mellom('#55584f', '#96998a', 0.4 + n.y * 0.5), 2);
        }
    });
    return b;
};
/** Dammen som har fylt gruva. Kobberet i berget har farget vannet grønt. */
export const dammen = () => {
    fro(563);
    const b = ny();
    [1, 0.86, 0.62, 0.36].forEach((k, i) => {
        const g = new T.CircleGeometry(1, 40),
            p = g.attributes.position;
        for (let q = 1; q < p.count; q++) {
            const v = Math.atan2(p.getY(q), p.getX(q)),
                r = k * (1 + 0.13 * Math.sin(v * 3 + 1) + 0.07 * Math.sin(v * 5 + i));
            p.setXY(q, Math.cos(v) * r * 4.3, Math.sin(v) * r * 3);
        }
        b.legg(
            g,
            ['#7cc9ae', '#45b39d', '#23917f', '#156a63'][i],
            0,
            0.2 + i * 0.012,
            0,
            -Math.PI / 2
        );
    });
    somBerg(() => {
        for (let i = 0; i < 26; i++) {
            const v = (i / 26) * 6.283,
                r = 1 + 0.13 * Math.sin(-v * 3 + 1) + 0.07 * Math.sin(-v * 5),
                s = 0.22 + tilf() * 0.28;
            new Klump(
                s,
                [Math.cos(v) * r * 4.4, 0.1 + s * 0.1, Math.sin(v) * r * 3.1],
                [1.2, 0.75, 1],
                0.1,
                6
            ).legg(b, (_, n) => mellom('#5f7f74', '#a9bcae', 0.3 + n.y * 0.5), 1);
        }
    });
    // En stokk og en planke som flyter.
    stang(b, [-1.9, 0.24, 0.5], [0.4, 0.3, 1.3], 0.13, 0.11, GAMMEL[0], 7);
    b.boks(1.7, 0.07, 0.34, GAMMEL[2], 1.7, 0.27, -0.7, 0, 0.6, 0.04);
    return b;
};
/** Hjulet som en gang løftet vann ut av gruva. Nå står det skakt. */
export const vannhjul = () => {
    fro(564);
    const b = ny(),
        R = 2.3;
    for (const z of [-0.42, 0.42]) {
        ring(b, R, 0.12, GAMMEL[0], Math.PI * 2, 24, 0, 1.75, z);
        ring(b, R * 0.32, 0.1, GAMMEL[1], Math.PI * 2, 12, 0, 1.75, z);
        for (let i = 0; i < 8; i++) {
            const v = i * 0.785;
            // Én eike er borte.
            if (i === 2) continue;
            stang(
                b,
                [0, 1.75, z],
                [Math.cos(v) * R, 1.75 + Math.sin(v) * R, z],
                0.08,
                0.07,
                GAMMEL[i % 3],
                5
            );
        }
    }
    for (let i = 0; i < 16; i++) {
        if (i === 5 || i === 6 || i === 11) continue;
        const v = i * 0.3927;
        b.boks(0.62, 0.07, 1, GAMMEL[i % 3], Math.cos(v) * R, 1.75 + Math.sin(v) * R, 0, 0, 0, v);
    }
    stang(b, [0, 1.75, -1.2], [0, 1.75, 1.2], 0.14, 0.14, JERN, 8);
    for (const z of [-1.05, 1.05])
        for (const s of [-1, 1]) stang(b, [s * 0.9, -0.3, z], [0, 1.9, z], 0.12, 0.1, GAMMEL[1], 6);
    return b;
};
/** Et stillas i to høyder med stiger og heis, så de når malmen høyt oppe. */
export const stillas = () => {
    fro(565);
    const b = ny(),
        x = [-2, 0, 2],
        H = [2.5, 4.9];
    for (const a of x)
        for (const z of [-0.65, 0.65])
            stang(b, [a, -0.4, z], [a + (tilf() - 0.5) * 0.1, 6.2, z], 0.11, 0.08, TOMMER[1], 6);
    for (const y of H) {
        for (const z of [-0.65, 0.65])
            stang(b, [-2.4, y - 0.1, z], [2.4, y - 0.06, z], 0.08, 0.08, TOMMER[0], 6);
        for (let i = 0; i < 4; i++)
            b.boks(4.9 - (i % 2) * 0.3, 0.08, 0.36, TOMMER[i % 3], 0, y + 0.05, -0.57 + i * 0.38);
        stang(b, [-2.2, y + 0.95, 0.68], [2.2, y + 0.98, 0.68], 0.05, 0.05, TOMMER[2], 5);
    }
    stang(b, [-2, 0.1, 0.72], [0, 2.4, 0.72], 0.06, 0.06, TOMMER[2], 5);
    stang(b, [2, 2.6, 0.72], [0, 4.8, 0.72], 0.06, 0.06, TOMMER[2], 5);
    // Stigene står i hver sin ende.
    for (const [a, y0, y1] of [
        [1.1, 0, 3.2],
        [-1.1, 2.5, 5.7],
    ]) {
        for (const s of [-0.28, 0.28])
            stang(b, [a + s, y0, 1.15], [a + s, y1, 0.75], 0.05, 0.05, TOMMER[0], 5);
        for (let i = 1; i < 8; i++) {
            const u = i / 8;
            stang(
                b,
                [a - 0.28, bland(y0, y1, u), 1.15 - u * 0.4],
                [a + 0.28, bland(y0, y1, u), 1.15 - u * 0.4],
                0.035,
                0.035,
                TOMMER[2],
                4
            );
        }
    }
    // Heisen.
    stang(b, [2, 6, 0], [3.1, 6.5, 0.5], 0.1, 0.08, TOMMER[0], 6);
    ring(b, 0.2, 0.05, JERN, Math.PI * 2, 10, 3.1, 6.3, 0.5);
    stang(b, [3.1, 6.2, 0.5], [3.1, 1.9, 0.5], 0.03, 0.03, TAU, 4);
    b.legg(new T.CylinderGeometry(0.38, 0.3, 0.55, 10), TOMMER[1], 3.1, 1.6, 0.5);
    for (let i = 0; i < 5; i++)
        ball(b, 0.17, '#aebccf', 3 + (i % 3) * 0.1, 1.9, 0.4 + (i % 2) * 0.2, i, i, 0, 1, 0);
    // Årene de holder på med der oppe.
    somBerg(() => {
        for (let i = 0; i < 12; i++)
            ball(
                b,
                0.2 + tilf() * 0.2,
                i % 2 ? '#aebccf' : '#8f5a45',
                -1.8 + (i % 6) * 0.7,
                (i < 6 ? 3.3 : 5.6) + tilf() * 0.5,
                -1 - tilf() * 0.2,
                i,
                i,
                0,
                [1.2, 0.8, 0.8],
                0
            );
    });
    b.boks(0.19, 0.28, 0.19, '*#ffd777', -2.1, 3.1, 0.85);
    b.boks(0.27, 0.05, 0.27, JERN, -2.1, 3.27, 0.85);
    return b;
};
/** Røret lavaen rant ut gjennom. Innerst er den ennå varm. */
export const lavaror = () => {
    fro(566);
    const b = ny();
    [
        '#17131b',
        '#1d1419',
        '#2b1517',
        '#451a14',
        '#6d2210',
        '*#8f2c0b',
        '*#bf450e',
        '*#ee7420',
    ].forEach((f, i) =>
        b.legg(
            new T.CircleGeometry(2.7 - i * 0.29, 22),
            f,
            i * 0.05,
            1.9 - i * 0.21,
            0.2 + i * 0.025
        )
    );
    somBerg(() => {
        // Ringene i røret: ett lag utenpå det andre.
        for (const [k, z] of [
            [2.75, 0.35],
            [3.15, 0.1],
        ])
            for (let i = 0; i < 17; i++) {
                const v = -0.55 + (i / 16) * (Math.PI + 1.1);
                new Klump(
                    0.55 + tilf() * 0.22,
                    [Math.cos(v) * k, 1.9 + Math.sin(v) * k, z],
                    [1, 1, 1.25],
                    0.08,
                    12
                ).legg(b, (_, n) => mellom('#1d1b20', '#66616c', 0.3 + n.y * 0.5), 2);
            }
        // Størknede drypp i taket.
        for (let i = 0; i < 9; i++) {
            const u = (i / 8) * 2 - 1,
                h = 0.4 + tilf() * 0.8;
            b.legg(
                new T.ConeGeometry(0.13, h, 5),
                '#2d2638',
                u * 1.9,
                1.9 + Math.sqrt(1 - u * u * 0.55) * 2.45 - h / 2,
                0.55,
                Math.PI
            );
        }
    });
    somBerg(() => {
        // Strømmen som stivnet på vei ut, med glød i sprekkene.
        for (let i = 0; i < 13; i++) {
            const z = 0.4 + i * 0.2,
                w = 1.25 - i * 0.05;
            ball(
                b,
                0.5,
                i % 3 === 1 ? '*#e8571a' : '#2a2230',
                Math.sin(i * 0.8) * 0.2,
                0.02,
                z,
                0,
                i,
                0,
                [w * 1.7, i % 3 === 1 ? 0.42 : 0.5, 0.6]
            );
        }
    });
    return b;
};
/** Hodet til dyret som la seg ned her for lenge siden. */
export const skallen = () => {
    fro(567);
    const b = ny(),
        f: Maling = (p, n) =>
            mellom('#a3967d', '#f0e7d2', 0.45 + n.y * 0.4 + stoy(p.x * 2, p.y * 2 + p.z) * 0.5);
    somBerg(() => {
        new Klump(1.95, [0, 2.6, -0.5], [1.15, 0.95, 1.1], 0.05, 5).legg(b, f, 8);
        // Snuten, som ligger ned mot bakken.
        new Klump(1.25, [0, 1.45, 1.25], [1.05, 0.72, 1.5], 0.05, 6, 0.24).legg(b, f, 7);
        for (const s of [-1, 1]) {
            ball(b, 0.62, '#1b1722', s * 1.05, 2.7, 1.22, 0, s * 0.5, 0, [0.9, 0.8, 0.6]);
            ball(b, 0.1, '*#8ff0e6', s * 1.2, 2.62, 1.66, 0, 0, 0, 1);
            ball(b, 0.2, '#1b1722', s * 0.36, 1.75, 2.85, 0, 0, 0, [0.7, 1.1, 0.8]);
            // Brynene, og hornene som bøyer seg bakover.
            new Klump(0.6, [s * 1.1, 3.5, 1.05], [1.4, 0.45, 0.9], 0.06, 5, 0, 0, s * 0.3).legg(
                b,
                f,
                3
            );
            slange(
                b,
                [
                    [s * 1.5, 3.2, -0.6],
                    [s * 2.9, 4.1, -0.9],
                    [s * 3.7, 5.5, -0.5],
                    [s * 3.5, 6.9, 0.5],
                ],
                0.46,
                0.06,
                (_, y) => (Math.sin(y * 11) > 0.2 ? '#8d8069' : '#6b604e'),
                14,
                8
            );
        }
        for (let i = 0; i < 9; i++) {
            const u = (i / 8) * 2 - 1,
                h = 0.55 + (i % 2) * 0.22;
            b.legg(
                new T.ConeGeometry(0.13, h, 6),
                BEIN[0],
                u * 1.12,
                0.72 - h * 0.35,
                1.5 + Math.sqrt(1 - u * u * 0.8) * 1.4,
                Math.PI
            );
        }
    });
    return b;
};
/** Hvor ribbeina treffer bakken: til siden og fram. */
export const RIBBEIN = [-7.4, -4.6, -1.8, 1, 3.8, 6.6].map((c, i) => [10.7 - i * 0.28, c]);
/** Ribbeina som et tak over gruva, med ryggraden på toppen. */
export const ribbeina = (b: Bygg, a: number, c: number, plass: (a: number, c: number) => P3) => {
    fro(568);
    const f = (_: number, y: number, z: number) => BEIN[Math.sin(y * 3 + z * 2) > 0.5 ? 1 : 0],
        rygg = RIBBEIN.map(([, q], i): P3 => {
            const [x, , z] = plass(a, c + q);
            return [x, 8.4 - i * 0.42, z];
        });
    slange(b, rygg, 0.46, 0.26, BEIN[1], 24, 8);
    RIBBEIN.forEach(([ut, q], i) => {
        const topp = 8.4 - i * 0.42;
        for (const s of [-1, 1]) {
            // To av dem er brukket.
            const brukket = (i === 3 && s > 0) || (i === 5 && s < 0),
                p = (k: number, h: number, w = 0): P3 => {
                    const [x, y, z] = plass(a + s * ut * k, c + q + w);
                    return [x, h < 1 ? y + h : bland(y, 0, klem(h / topp, 0, 1)) + h, z];
                };
            if (brukket) {
                slange(b, [p(1, -0.5), p(1.06, 1.6, 0.1), p(1.03, 3.4, 0.2)], 0.36, 0.3, f, 7, 7);
                slange(
                    b,
                    [p(0, topp), p(0.32, topp * 1.0), p(0.55, topp * 0.93)],
                    0.24,
                    0.27,
                    f,
                    6,
                    7
                );
            } else
                slange(
                    b,
                    [
                        p(1, -0.5),
                        p(1.07, topp * 0.3, 0.1),
                        p(0.96, topp * 0.65, 0.2),
                        p(0.62, topp * 0.94, 0.1),
                        p(0.28, topp * 1.03),
                        p(0, topp),
                    ],
                    0.36,
                    0.23,
                    f,
                    15,
                    7
                );
        }
        const [x, y, z] = rygg[i];
        ball(b, 0.66, BEIN[0], x, y, z, 0, 0, 0, [1.1, 0.85, 0.8]);
        b.legg(new T.ConeGeometry(0.26, 1.3, 6), BEIN[1], x, y + 0.85, z, 0, 0, 0);
    });
};
/** Et hull inn i stubben, med lys fra malmen langt der inne. */
export const hulrom = () => {
    fro(569);
    const b = ny();
    ['#1b1628', '#241f3c', '#24405a', '*#2f8f92', '*#8ff5ea'].forEach((f, i) => {
        const g = new T.CircleGeometry(1.7 - i * 0.33, 14);
        g.scale(0.72, 1.4, 1);
        b.legg(g, f, i * 0.04, 1.7 - i * 0.2, 0.2 + i * 0.035, 0, 0, -0.08);
    });
    slange(
        b,
        Array.from({ length: 12 }, (_, i): P3 => {
            const v = -1.1 + (i / 11) * (Math.PI + 2.2);
            return [Math.cos(v) * 1.36, 1.7 + Math.sin(v) * 2.5, 0.22 + Math.sin(i * 1.7) * 0.08];
        }),
        0.42,
        0.3,
        (x, y) => (Math.sin(y * 7 + x * 3) > 0.2 ? '#877b9e' : '#655b7c'),
        28,
        7
    );
    return b;
};
