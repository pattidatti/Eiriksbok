// Modellbordet: tinnsoldater på et bygd landskap. Lampa står oppe til
// venstre, så alt har blanke lys, mørke sider og lange skygger ned mot høyre.

import { erMyr, erSkog, erVann, hoydeI } from '../terreng';
import type { EnhetType, Kart, Punkt } from '../typer';
import {
    elvLop,
    flate,
    fyllFlis,
    gaaLangs,
    iMyr,
    iRetning,
    kartFroe,
    kartLerret,
    kurve,
    lagFlis,
    mangekant,
    motFarge,
    mykStoy,
    nyttLerret,
    omkrets,
    pilform,
    planrammer,
    plantTraer,
    stoy,
    TAU,
    tegnIkon,
    ujevnEllipse,
    UT,
    vedSiden,
    type Ctx,
} from './felles';
import { stemple, Stempler } from './stempel';
import type { Form, Stil } from './typer';

/** Så mange bilder det er av en fane som vaier. */
export const VIFT = 8;

const FARGE = {
    0: { lys: '#2c62b4', mork: '#10264d' },
    1: { lys: '#c4321f', mork: '#54110a' },
} as const;

const FORM: Record<EnhetType, Form> = {
    spyd: { antall: 18, bredde: 6, dx: 9.6, dy: 10, r: 6 },
    sverd: { antall: 18, bredde: 6, dx: 9.6, dy: 10, r: 6 },
    bue: { antall: 15, bredde: 5, dx: 11, dy: 10, r: 6 },
    rytter: { antall: 8, bredde: 4, dx: 14.5, dy: 21, r: 9 },
};

/** Langt fra åsene er marka flat, og da trenger vi ikke regne. */
const naerAas = (kart: Kart, x: number, y: number) =>
    kart.aaser.some((a) => Math.abs(x - a.x) < a.rx + 60 && Math.abs(y - a.y) < a.ry + 60);

/** Høyden i hele kartet, regnet ut én gang i et rutenett. */
const hoydekart = (kart: Kart) => {
    const steg = 1.5;
    const b = Math.ceil(UT.b / steg) + 8;
    const h = Math.ceil(UT.h / steg) + 8;
    const z = new Float32Array(b * h);
    for (let j = 0, i = 0; j < h; j++)
        for (let k = 0; k < b; k++, i++)
            z[i] = plater(kart, UT.x + (k - 4) * steg, UT.y + (j - 4) * steg);
    return (x: number, y: number) => {
        const px = (x - UT.x) / steg + 4;
        const py = (y - UT.y) / steg + 4;
        const kx = Math.floor(px);
        const ky = Math.floor(py);
        const [u, v, i] = [px - kx, py - ky, ky * b + kx];
        return (
            (z[i] * (1 - u) + z[i + 1] * u) * (1 - v) + (z[i + b] * (1 - u) + z[i + b + 1] * u) * v
        );
    };
};

/** Så mye av lyset bakken får her: over 0 mot sola, under 0 i skyggen. */
const sol = (kart: Kart, x: number, y: number) => {
    if (!naerAas(kart, x, y)) return 0;
    const dx = 40 * (mykStoy(x / 110 + 3, y / 110) - 0.5);
    const dy = 40 * (mykStoy(x / 110, y / 110 + 17) - 0.5);
    const her = (a: number, b: number) => hoydeI(kart, x + dx + a, y + dy + b);
    return (her(7, 7) - her(-7, -7)) / 14;
};

/** Åsene er bygd av plater på fem meter, med en bratt og avrundet kant på hver. */
const plater = (kart: Kart, x: number, y: number) => {
    if (!naerAas(kart, x, y)) return 0;
    // Vi leser høyden litt ved siden av, så åsen får neser og viker og ikke blir en sirkel.
    const stor =
        52 * (mykStoy(x / 120 + 3, y / 120) - 0.5) + 20 * (mykStoy(x / 46, y / 46 + 9) - 0.5);
    const tverr =
        52 * (mykStoy(x / 120, y / 120 + 17) - 0.5) + 20 * (mykStoy(x / 46 + 31, y / 46) - 0.5);
    const z = hoydeI(kart, x + stor, y + tverr);
    if (z <= 0) return 0;
    const n = (z + 2.6 + (mykStoy(x / 24, y / 24) - 0.5) * 0.8) / 5;
    const hel = Math.floor(n);
    const t = Math.min(1, (n - hel) / 0.24);
    return hel + t * t * (3 - 2 * t) - 1 + Math.max(0, 1 - n) * 0.99;
};

const gress = () =>
    lagFlis(256, (x, y) => {
        const n = stoy(x, y);
        const m = stoy(x >> 1, y >> 1);
        if (n > 0.93) return [226, 220, 140, 70];
        if (n < 0.1) return [30, 40, 14, 85];
        return m > 0.5 ? [190, 196, 108, 22] : [40, 54, 20, 30];
    });

/** Et modelltre: en ball av små skumbiter, lys mot lampa og mørk på undersiden. */
const lagTre = (n: number, px: number, vaer: Kart['vaer']) => {
    const [lerret, c] = nyttLerret(36 * px, 44 * px);
    c.scale(px, px);
    c.translate(18, 38);
    const grunn = [
        [62, 104, 40],
        [78, 116, 42],
        [48, 92, 46],
        n === 11 ? [150, 118, 40] : [96, 120, 44],
    ][n % 4];
    const gran = n % 5 === 0;
    c.fillStyle = '#3c2a1a';
    c.fillRect(-1.4, -9, 2.8, 10);
    const biter: { x: number; y: number; r: number; l: number }[] = [];
    for (let i = 0; i < 260; i++) {
        const v = stoy(i, n) * TAU;
        if (gran) {
            const t = i / 260;
            const b = (1 - t) * 9.4 * (0.72 + 0.28 * Math.sin(t * 34));
            const d = Math.sqrt(stoy(n, i));
            const x = Math.cos(v) * b * d;
            biter.push({
                x,
                y: -5 - t * 29 + Math.sin(v) * b * 0.35 * d,
                r: 1.7,
                l: 0.4 - x / 15 + t * 0.35,
            });
        } else {
            // Krona er satt sammen av dusker, og hver dusk har sin egen lyse og mørke side.
            const k = i % 6;
            const kv = (k / 5) * TAU + n;
            const [kx, ky] = k === 5 ? [0, -1.5] : [Math.cos(kv) * 6.6, Math.sin(kv) * 5.2];
            const d = Math.sqrt(stoy(n, i)) * 5.6;
            const [bx, by] = [Math.cos(v) * d, Math.sin(v) * d * 0.9];
            biter.push({
                x: kx + bx,
                y: ky + by - 17,
                r: 1.5 + stoy(i, i) * 1.1,
                l: 0.47 - (kx + ky * 1.5) / 34 - (bx + by * 1.5) / 15,
            });
        }
    }
    biter.sort((a, b) => a.l - b.l);
    for (const b of biter) {
        const l = Math.max(0.16, Math.min(1.2, b.l + (stoy(b.x, b.y) - 0.5) * 0.24));
        // Snøen legger seg på toppen, der lampa treffer.
        c.fillStyle =
            vaer === 'snoe' && l > 0.5
                ? `rgb(${176 + l * 62}, ${188 + l * 54}, ${206 + l * 42})`
                : `rgb(${grunn[0] * (0.35 + l * 1.15)}, ${grunn[1] * (0.4 + l * 1.05)}, ${grunn[2] * (0.5 + l * 0.8)})`;
        c.beginPath();
        c.arc(b.x, b.y, b.r, 0, TAU);
        c.fill();
    }
    return lerret;
};

const mykSkygge = (c: Ctx, x: number, y: number, rx: number, ry: number, v: number, m: number) => {
    c.save();
    c.translate(x, y);
    c.rotate(v);
    c.scale(rx, ry);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, `rgba(14, 20, 24, ${m})`);
    g.addColorStop(0.55, `rgba(14, 20, 24, ${m * 0.72})`);
    g.addColorStop(1, 'rgba(14, 20, 24, 0)');
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
};

/** Leiren ved øvelsesmarka: telt, bål, halmdukker og et gjerde. Bare til pynt. */
const malLeir = (c: Ctx) => {
    // Nedtråkket jord mellom teltene.
    for (const [x, y, rx, ry] of [
        [92, 560, 120, 58],
        [1085, 66, 110, 40],
    ]) {
        c.save();
        c.translate(x, y);
        c.scale(rx, ry);
        const g = c.createRadialGradient(0, 0, 0.2, 0, 0, 1);
        g.addColorStop(0, 'rgba(150, 118, 74, 0.7)');
        g.addColorStop(1, 'rgba(150, 118, 74, 0)');
        c.fillStyle = g;
        c.fillRect(-1, -1, 2, 2);
        c.restore();
    }
    const telt = (x: number, y: number, s: number, lys: string, mork: string) => {
        mykSkygge(c, x + 16 * s, y + 3 * s, 40 * s, 13 * s, 0.12, 0.6);
        const flate3 = (farge: string, ...p: number[]) => {
            c.fillStyle = farge;
            c.beginPath();
            for (let i = 0; i < p.length; i += 2) c.lineTo(x + p[i] * s, y + p[i + 1] * s);
            c.closePath();
            c.fill();
            c.stroke();
        };
        c.strokeStyle = 'rgba(44, 28, 14, 0.75)';
        c.lineWidth = 1.2;
        c.lineJoin = 'round';
        flate3(lys, -28, 2, -14, -34, 18, -38, 6, 6);
        flate3(mork, 6, 6, 18, -38, 32, 0);
        flate3('#2c1c10', 13, 4.4, 18, -24, 23, 2.2);
        // Striper i duken, og en vimpel på toppen.
        c.strokeStyle = 'rgba(44, 98, 180, 0.75)';
        c.lineWidth = 3 * s;
        for (const t of [0.3, 0.7]) {
            c.beginPath();
            c.moveTo(x + (-28 + 34 * t) * s, y + (2 + 4 * t) * s);
            c.lineTo(x + (-14 + 32 * t) * s, y + (-34 - 4 * t) * s);
            c.stroke();
        }
        c.strokeStyle = '#4a2f18';
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(x + 18 * s, y - 38 * s);
        c.lineTo(x + 18 * s, y - 52 * s);
        c.stroke();
        c.fillStyle = FARGE[0].lys;
        c.beginPath();
        c.moveTo(x + 18 * s, y - 52 * s);
        c.lineTo(x + 32 * s, y - 48 * s);
        c.lineTo(x + 18 * s, y - 44 * s);
        c.fill();
    };
    telt(52, 536, 1, '#efe2c0', '#bfa878');
    telt(150, 578, 1.08, '#f3e8cb', '#c6af80');
    telt(34, 612, 1.1, '#e9dab4', '#b89f6e');

    // Bålet: en ring av stein, ved og glør.
    mykSkygge(c, 98, 566, 17, 8, 0, 0.6);
    for (let i = 0; i < 10; i++) {
        const v = (i / 10) * TAU;
        c.fillStyle = i % 2 ? '#8d8677' : '#a8a08e';
        c.beginPath();
        c.ellipse(96 + Math.cos(v) * 12, 564 + Math.sin(v) * 6.5, 3.4, 2.7, 0, 0, TAU);
        c.fill();
    }
    for (const [h, b, farge] of [
        [19, 6, '#e8742a'],
        [12, 4, '#ffc14d'],
        [7, 2.2, '#fff0b8'],
    ] as const) {
        c.fillStyle = farge;
        c.beginPath();
        c.moveTo(96 - b, 564);
        c.quadraticCurveTo(96 - b, 564 - h * 0.5, 97, 564 - h);
        c.quadraticCurveTo(96 + b, 564 - h * 0.5, 96 + b, 564);
        c.fill();
    }

    // Halmdukkene de øver på.
    for (const [x, y] of [
        [1030, 62],
        [1078, 50],
        [1126, 66],
    ]) {
        mykSkygge(c, x + 8, y + 2, 17, 6, 0.2, 0.6);
        c.strokeStyle = '#56381d';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(x, y + 2);
        c.lineTo(x, y - 34);
        c.moveTo(x - 13, y - 23);
        c.lineTo(x + 13, y - 23);
        c.stroke();
        for (const [dy, rx, ry] of [
            [-16, 7.5, 10.5],
            [-33, 5, 5.4],
        ]) {
            c.fillStyle = '#6e5220';
            c.beginPath();
            c.ellipse(x + 0.8, y + dy + 0.8, rx + 1, ry + 1, 0, 0, TAU);
            c.fill();
            c.fillStyle = '#d9b45c';
            c.beginPath();
            c.ellipse(x, y + dy, rx, ry, 0, 0, TAU);
            c.fill();
            c.fillStyle = 'rgba(255, 240, 180, 0.6)';
            c.beginPath();
            c.ellipse(x - rx * 0.35, y + dy - ry * 0.3, rx * 0.4, ry * 0.45, 0, 0, TAU);
            c.fill();
        }
        c.strokeStyle = '#a5281a';
        c.lineWidth = 2.2;
        c.beginPath();
        c.moveTo(x - 7, y - 16);
        c.lineTo(x + 7, y - 16);
        c.stroke();
    }
};

/** Enga: tusenvis av strå i bølger, og flekker med blomster. Snøen får bare noen få strå. */
const malEng = (c: Ctx, kart: Kart, f: number) => {
    const stort = (UT.b * UT.h) / (1760 * 900);
    const farger =
        kart.vaer === 'snoe'
            ? ['rgba(96, 104, 92, 0.3)', 'rgba(255, 255, 255, 0.5)']
            : kart.vaer === 'hete'
              ? [
                    'rgba(104, 78, 36, 0.3)',
                    'rgba(148, 120, 60, 0.36)',
                    'rgba(226, 200, 126, 0.34)',
                    'rgba(250, 230, 164, 0.3)',
                ]
              : [
                    'rgba(34, 62, 22, 0.34)',
                    'rgba(62, 98, 34, 0.36)',
                    'rgba(150, 178, 74, 0.32)',
                    'rgba(214, 220, 128, 0.28)',
                ];
    const antall = (kart.vaer === 'snoe' ? 1500 : 5200) * stort;
    farger.forEach((farge, k) => {
        c.strokeStyle = farge;
        c.lineWidth = 1;
        c.beginPath();
        for (let i = 0; i < antall; i++) {
            const x = UT.x + stoy(i, k + f) * UT.b;
            const y = UT.y + stoy(k + 61, i + f) * UT.h;
            // Mørke strå samler seg i søkkene og lyse på toppene, så enga får bølger.
            const b = mykStoy(x / 46 + f, y / 30);
            if (k * 2 < farger.length ? b > 0.55 : b < 0.45) continue;
            const h = 3 + stoy(i, 7) * 4;
            const vind = 1 + mykStoy(x / 130, y / 90) * 3;
            c.moveTo(x, y);
            c.quadraticCurveTo(x + vind * 0.2, y - h * 0.6, x + vind, y - h);
        }
        c.stroke();
    });
    if (kart.vaer) return;
    for (let i = 0; i < 9000 * stort; i++) {
        const x = UT.x + stoy(i, 91 + f) * UT.b;
        const y = UT.y + stoy(97, i + f) * UT.h;
        if (mykStoy(x / 58 + f * 2, y / 44) < 0.79) continue;
        const slag = Math.floor(mykStoy(x / 150 + 40, y / 150) * 3.99);
        c.fillStyle = ['#f4efd8', '#f0cf4c', '#c9b4ea', '#f4efd8'][slag];
        c.beginPath();
        c.arc(x + 0.8, y, 0.7 + stoy(i, 5) * 0.6, 0, TAU);
        c.fill();
        c.fillStyle = 'rgba(24, 40, 14, 0.5)';
        c.fillRect(x + 0.4, y + 1.5, 0.8, 2);
    }
};

const malKart = (kart: Kart, skala: number) => {
    const [lerret, c] = kartLerret(skala);
    const f = kartFroe(kart);
    const snoe = kart.vaer === 'snoe';
    const hoyde = hoydekart(kart);
    flate(c, Math.min(0.8, skala / 2), (x, y, ut) => {
        const z = hoyde(x, y);
        const bak = hoyde(x - 3, y - 3);
        const foran = hoyde(x + 2, y + 2);
        const helning = foran - bak;
        const stor = mykStoy(x / 95 + f, y / 95);
        const mid = mykStoy(x / 27, y / 27 + f);
        const liten = mykStoy(x / 5, y / 5) - 0.5;
        const pukkel = mykStoy(x / 27 + 0.12, y / 27 + f + 0.12) - mid;
        const lys =
            1 +
            pukkel * 0.55 +
            liten * (snoe ? 0.05 : 0.14) +
            Math.max(-0.42, Math.min(0.34, sol(kart, x, y) * 2.3)) +
            Math.max(-0.2, Math.min(0.12, helning * 0.34)) +
            Math.min(6, z) * 0.026;
        // Gress nederst, tørrere og lysere for hver plate, og bar jord i kantene.
        const t = Math.min(1, z / 6);
        const torr = Math.min(1, Math.max(0, stor * 1.5 - 0.55 + t * 0.55));
        // Kantene mot lampa får lyst gress. På skyggesiden synes jorda.
        const jord = Math.min(0.42, Math.max(0, helning * -1.5 - 0.22));
        let r = 84 + torr * 58 + t * 30 + (mid - 0.5) * 16;
        let g = 122 + torr * 26 + t * 18 + (mid - 0.5) * 18;
        let b = 46 + torr * 22 + t * 22 + (mid - 0.5) * 8;
        if (snoe) {
            // Snøen ligger ujevnt, så gresset stikker fram her og der.
            const d = Math.min(
                0.94,
                Math.max(0.12, 1.75 - stor * 0.35 - mid * 0.85 + liten * 0.12)
            );
            r += (222 - r) * d;
            g += (230 - g) * d;
            b += (242 - b) * d;
        } else if (kart.vaer === 'hete') {
            const d = 0.42 + stor * 0.4;
            r += (178 - r) * d;
            g += (146 - g) * d;
            b += (88 - b) * d;
        }
        const straa = Math.min(0.3, Math.max(0, helning * 0.9));
        // På snø er lyssiden hvit og skyggesiden blå.
        const [jr, jg, jb] = snoe ? [112, 122, 146] : [142, 108, 68];
        const [sr, sg, sb] = snoe ? [232, 238, 246] : [182, 166, 104];
        ut[0] = (r + (jr - r) * jord + (sr - r) * straa) * lys;
        ut[1] = (g + (jg - g) * jord + (sg - g) * straa) * lys;
        ut[2] = (b + (jb - b) * jord + (sb - b) * straa) * lys;
    });
    fyllFlis(c, gress(), snoe ? 0.16 : 0.4);
    malEng(c, kart, f);

    for (const m of kart.myr) {
        for (const [vokst, farge] of [
            [7, 'rgba(64, 52, 28, 0.4)'],
            [0, 'rgba(56, 52, 30, 0.86)'],
        ] as const) {
            c.fillStyle = farge;
            c.beginPath();
            kurve(c, ujevnEllipse(m, 7, vokst), true);
            c.fill();
        }
        // Våte klumper og rygger i gjørma, lyse mot sola og mørke på baksiden.
        c.save();
        c.beginPath();
        kurve(c, ujevnEllipse(m, 7), true);
        c.clip();
        const areal = m.rx * m.ry * Math.PI;
        c.lineWidth = 2.2;
        for (let i = 0; i < areal / 55; i++) {
            const x = m.x + (stoy(i, 21) - 0.5) * 2 * m.rx;
            const y = m.y + (stoy(22, i) - 0.5) * 2 * m.ry;
            const l = 3 + stoy(i, 23) * 8;
            const vipp = (stoy(i, 24) - 0.5) * 3;
            for (const [farge, dy] of [
                ['rgba(22, 16, 8, 0.34)', 1.8],
                ['rgba(150, 128, 84, 0.3)', 0],
            ] as const) {
                c.strokeStyle = farge;
                c.beginPath();
                c.moveTo(x - l, y + dy);
                c.quadraticCurveTo(x, y + dy - 2.6, x + l, y + dy + vipp);
                c.stroke();
            }
        }
        c.restore();
        // Blanke dammer av lakk.
        const dammer = Math.min(64, Math.max(26, areal / 900));
        for (let i = 0; i < dammer; i++) {
            const v = stoy(i, m.y) * TAU;
            const d = Math.sqrt(stoy(m.x, i)) * 0.78;
            const x = m.x + Math.cos(v) * m.rx * d;
            const y = m.y + Math.sin(v) * m.ry * d;
            const r = 8 + stoy(i, 3) * 11;
            const g = c.createLinearGradient(x - r, y - r * 0.5, x + r, y + r * 0.5);
            g.addColorStop(0, '#a9b9a4');
            g.addColorStop(0.4, '#56706a');
            g.addColorStop(1, '#2b3f3c');
            c.fillStyle = 'rgba(20, 18, 8, 0.6)';
            c.beginPath();
            c.ellipse(x - 0.8, y - 1, r + 1.2, r * 0.46 + 1.2, 0, 0, TAU);
            c.fill();
            c.fillStyle = g;
            c.beginPath();
            c.ellipse(x, y, r, r * 0.46, 0, 0, TAU);
            c.fill();
        }
    }
    iMyr(kart, (m) => Math.min(170, Math.max(46, (m.rx * m.ry) / 150))).forEach((p, i) => {
        mykSkygge(c, p.x + 5, p.y + 1, 7, 2.4, 0.3, 0.5);
        for (let j = 0; j < 7; j++) {
            const d = (j - 3) * 1.1;
            c.strokeStyle = ['#8d9048', '#5d6a2c', '#b7ab62', '#474f20'][(i + j) % 4];
            c.lineWidth = 0.9;
            c.beginPath();
            c.moveTo(p.x + d * 0.5, p.y);
            c.quadraticCurveTo(p.x + d * 0.7, p.y - 6, p.x + d * 1.7, p.y - 9 - stoy(i, j) * 5);
            c.stroke();
        }
    });

    const lop = elvLop(kart);
    if (kart.elv) {
        const { bredde } = kart.elv;
        const strek = (farge: string, w: number, dx = 0, dy = 0) => {
            c.strokeStyle = farge;
            c.lineWidth = w;
            c.beginPath();
            kurve(
                c,
                lop.map((p) => ({ x: p.x + dx, y: p.y + dy }))
            );
            c.stroke();
        };
        strek(snoe ? 'rgba(236, 242, 248, 0.5)' : 'rgba(150, 126, 82, 0.5)', bredde + 20);
        strek(snoe ? '#dfe7ee' : '#a88f60', bredde + 11);
        strek(snoe ? '#7f8d9c' : '#6e5735', bredde + 4, -1, -1.4);
        const dyp = ['#5f8172', '#4a7674', '#39696f', '#2c5b66', '#234e5c', '#1e4654'];
        // Er elva bred, fordeler dybden seg over hele. Der de kan vade, er bunnen synlig.
        const grunn = kart.elv.grunn;
        (grunn ? ['#6f8c78', '#5f8a82', '#548488', '#4a7b84'] : dyp).forEach((farge, i, alle) =>
            strek(farge, bredde - i * Math.max(7.5, bredde / (alle.length * 2.2)), i * 0.5, i * 0.5)
        );
        // Bredden på lampesiden skygger for vannet.
        c.save();
        c.globalAlpha = 0.5;
        c.strokeStyle = '#10262a';
        c.lineWidth = 6;
        c.beginPath();
        kurve(
            c,
            vedSiden(lop, bredde / 2 - 2.5).map((p) => ({ x: p.x, y: p.y }))
        );
        if (!kart.broer.length) {
            c.beginPath();
            kurve(c, vedSiden(lop, -bredde / 2 + 2.5));
        }
        c.stroke();
        c.restore();
        // Småstein langs breddene.
        for (const s of [-1, 1]) {
            for (const p of gaaLangs(vedSiden(lop, s * (bredde / 2 + 4)), 4.2)) {
                const n = stoy(p.x, p.y);
                if (n > 0.62) continue;
                const x = p.x + (n - 0.3) * 12;
                const y = p.y + (stoy(p.y, p.x) - 0.5) * 7;
                const r = 1 + n * 3.2;
                c.fillStyle = 'rgba(20, 16, 10, 0.5)';
                c.beginPath();
                c.ellipse(x + r * 0.5, y + r * 0.5, r * 1.1, r * 0.8, 0, 0, TAU);
                c.fill();
                c.fillStyle = n > 0.3 ? '#a59c88' : '#857b68';
                c.beginPath();
                c.ellipse(x, y, r, r * 0.76, 0, 0, TAU);
                c.fill();
                c.fillStyle = 'rgba(255, 250, 230, 0.4)';
                c.beginPath();
                c.ellipse(x - r * 0.3, y - r * 0.3, r * 0.4, r * 0.26, 0, 0, TAU);
                c.fill();
            }
        }
        // Lakken er blank: brede, myke gjenskinn og tynne krusninger.
        for (let i = 0; i < 80; i++) {
            const p = gaaLangs(lop, 9)[Math.floor(stoy(i, f) * 70)];
            if (!p) continue;
            const d = (stoy(f, i) - 0.5) * bredde * 0.74;
            const x = p.x - Math.sin(p.v) * d;
            const y = p.y + Math.cos(p.v) * d;
            const l = 8 + stoy(i, i) * 26;
            const bred = i % 5 === 0;
            c.strokeStyle = bred ? 'rgba(196, 226, 222, 0.13)' : 'rgba(228, 246, 240, 0.42)';
            c.lineWidth = bred ? 6 : 0.9;
            c.beginPath();
            c.moveTo(x - Math.cos(p.v) * l, y - Math.sin(p.v) * l);
            c.quadraticCurveTo(
                x + Math.sin(p.v) * 3,
                y - Math.cos(p.v) * 3,
                x + Math.cos(p.v) * l,
                y + Math.sin(p.v) * l
            );
            c.stroke();
        }
    }
    for (const b of kart.broer) {
        const x = b.x - b.lengde / 2;
        const y = b.y - b.bredde / 2;
        c.fillStyle = 'rgba(8, 16, 18, 0.55)';
        c.fillRect(x + 12, y + 10, b.lengde - 16, b.bredde + 8);
        const planker = 16;
        for (let i = 0; i < planker; i++) {
            const n = stoy(i, 77);
            const px = x + (i * b.lengde) / planker;
            const pb = b.lengde / planker;
            const ut = (stoy(i, 5) - 0.5) * 3;
            c.fillStyle = `rgb(${142 + n * 42}, ${102 + n * 34}, ${62 + n * 24})`;
            c.fillRect(px, y + ut, pb, b.bredde);
            c.fillStyle = 'rgba(255, 232, 190, 0.38)';
            c.fillRect(px, y + ut, 0.9, b.bredde);
            c.fillStyle = 'rgba(28, 14, 4, 0.75)';
            c.fillRect(px + pb - 1, y + ut, 1, b.bredde);
            c.strokeStyle = 'rgba(60, 34, 12, 0.35)';
            c.lineWidth = 0.5;
            c.beginPath();
            c.moveTo(px + pb * (0.3 + n * 0.3), y + 3);
            c.lineTo(px + pb * (0.35 + n * 0.3), y + b.bredde - 3);
            c.stroke();
        }
        for (const ky of [y, y + b.bredde]) {
            c.fillStyle = 'rgba(12, 8, 4, 0.42)';
            c.fillRect(x - 2, ky + 1.5, b.lengde + 8, 5);
            c.fillStyle = '#6b4524';
            c.fillRect(x - 4, ky - 7, b.lengde + 8, 4.4);
            c.fillStyle = 'rgba(255, 220, 170, 0.5)';
            c.fillRect(x - 4, ky - 7, b.lengde + 8, 1.1);
            for (let i = 0; i <= 5; i++) {
                const px = x + (i * b.lengde) / 5;
                c.fillStyle = '#523318';
                c.fillRect(px - 2, ky - 9, 4, 12);
                c.fillStyle = '#b98a57';
                c.fillRect(px - 2, ky - 9, 1.2, 12);
                c.fillRect(px - 2, ky - 9, 4, 1.4);
            }
        }
    }

    // Løse tuer, steiner og blomster på sletta.
    for (let i = 0; i < 1150; i++) {
        const p = { x: UT.x + stoy(i, 51 + f) * UT.b, y: UT.y + stoy(53 + f, i) * UT.h };
        if (erSkog(kart, p.x, p.y) || erMyr(kart, p.x, p.y)) continue;
        if ([-9, 0, 9].some((d) => erVann(kart, p.x + d, p.y) || erVann(kart, p.x, p.y + d)))
            continue;
        if (kart.broer.some((b) => Math.abs(b.x - p.x) < 62 && Math.abs(b.y - p.y) < 40)) continue;
        if (i % 9 === 0) {
            const r = 1.4 + stoy(i, 1) * 2.4;
            mykSkygge(c, p.x + r, p.y + r * 0.8, r * 1.9, r * 1.2, 0.5, 0.7);
            c.fillStyle = '#9b9482';
            c.beginPath();
            c.ellipse(p.x, p.y, r, r * 0.8, 0.4, 0, TAU);
            c.fill();
            c.fillStyle = 'rgba(255, 250, 232, 0.55)';
            c.beginPath();
            c.ellipse(p.x - r * 0.3, p.y - r * 0.3, r * 0.5, r * 0.3, 0.4, 0, TAU);
            c.fill();
            continue;
        }
        if (kart.vaer && i % 3) continue;
        const h = 3 + stoy(i, 6) * 3.4;
        mykSkygge(c, p.x + 2.4, p.y + 0.8, 4.4, 1.8, 0.3, 0.5);
        c.lineWidth = 0.8;
        for (let j = 0; j < 5; j++) {
            c.strokeStyle = ['#a3a352', '#74813a', '#c2b66c', '#5d6b2c', '#8c9544'][j];
            c.beginPath();
            c.moveTo(p.x + (j - 2) * 0.6, p.y);
            c.lineTo(p.x + (j - 2) * 1.5, p.y - h + Math.abs(j - 2) * 0.8);
            c.stroke();
        }
    }

    for (const s of kart.skog) {
        c.fillStyle = kart.vaer === 'snoe' ? 'rgba(66, 72, 84, 0.42)' : 'rgba(52, 46, 22, 0.55)';
        c.beginPath();
        kurve(c, ujevnEllipse(s, 7, 1), true);
        c.fill();
    }
    const bilder = Array.from({ length: 12 }, (_, i) => lagTre(i + 1, skala * 1.4, kart.vaer));
    const traer = plantTraer(kart, 16);
    for (const t of traer) mykSkygge(c, t.x + 14, t.y + 9, 20, 9.5, 0.5, 0.66);
    for (const t of traer) {
        const s = 0.8 + stoy(t.x, t.y) * 0.42;
        const bilde = bilder[Math.floor(stoy(t.y, t.x) * bilder.length)];
        c.drawImage(bilde, t.x - 18 * s, t.y + 6 - 38 * s, 36 * s, 44 * s);
    }
    if (kart.leir) malLeir(c);

    // Lampelyset er sterkest oppe til venstre for midten.
    const lampe = c.createRadialGradient(470, 220, 80, 580, 320, 1050);
    lampe.addColorStop(0, 'rgba(255, 238, 190, 0.2)');
    lampe.addColorStop(0.45, 'rgba(255, 226, 170, 0)');
    lampe.addColorStop(1, `rgba(14, 20, 40, ${snoe ? 0.26 : 0.42})`);
    c.fillStyle = lampe;
    c.fillRect(UT.x, UT.y, UT.b, UT.h);
    return lerret;
};

/* --- Tinnsoldatene. Sokkelen står i (0, 0), og de ser mot høyre. ---------------- */

/** Lys, midt og skygge i lakken. */
type Lakk = readonly [string, string, string];

const lakk = (c: Ctx, x: number, b: number, ...[lys, farge, mork]: Lakk) => {
    const g = c.createLinearGradient(x - b, 0, x + b, 0);
    g.addColorStop(0, farge);
    g.addColorStop(0.3, lys);
    g.addColorStop(0.55, farge);
    g.addColorStop(1, mork);
    return g;
};

const DRAKT: Record<0 | 1, Lakk> = {
    0: ['#7fb2f2', '#2459ad', '#0e2550'],
    1: ['#ff8f6e', '#c02d1c', '#560f09'],
};
const STAAL: Lakk = ['#ffffff', '#a4adb8', '#454d5a'];
const GULL: Lakk = ['#fff2b8', '#d2a13a', '#6a4510'];

const flateMed = (
    c: Ctx,
    sti: Path2D,
    fyll: string | CanvasGradient,
    kant = 'rgba(16, 12, 14, 0.9)'
) => {
    c.strokeStyle = kant;
    c.lineWidth = 1.1;
    c.stroke(sti);
    c.fillStyle = fyll;
    c.fill(sti);
};
const sti = (d: string) => new Path2D(d);
const ellipse = (x: number, y: number, rx: number, ry: number) => {
    const p = new Path2D();
    p.ellipse(x, y, rx, ry, 0, 0, TAU);
    return p;
};

const malSokkel = (c: Ctx, rx: number, ry: number) => {
    flateMed(c, ellipse(0, 0.9, rx, ry), '#26331a');
    flateMed(
        c,
        ellipse(0, 0, rx, ry),
        lakk(c, 0, rx, '#a5b36a', '#6d7f3e', '#3b4a22'),
        'rgba(16, 20, 8, 0.6)'
    );
};

const malHode = (c: Ctx, side: 0 | 1, x: number, y: number) => {
    flateMed(c, ellipse(x + 0.3, y, 2, 2.2), lakk(c, x, 2.2, '#ffe3c2', '#e0aa80', '#8f5a3a'));
    // Egne har stålhjelm med hvit fjærbusk. Fienden har messinghjelm uten.
    const hjelm = sti(
        `M${x - 2.5} ${y - 0.2} C${x - 2.6} ${y - 4.6} ${x + 2.7} ${y - 4.6} ${x + 2.7} ${y - 0.2} Z`
    );
    if (side === 0) {
        flateMed(
            c,
            sti(
                `M${x} ${y - 3} C${x - 1} ${y - 7} ${x - 5} ${y - 6} ${x - 4.6} ${y - 1.6} C${x - 3} ${y - 3} ${x - 2} ${y - 3} ${x} ${y - 3} Z`
            ),
            '#fbf7ea'
        );
    }
    flateMed(c, hjelm, lakk(c, x, 2.7, ...(side ? GULL : STAAL)));
    c.fillStyle = 'rgba(255, 255, 255, 0.95)';
    c.beginPath();
    c.ellipse(x - 0.7, y - 2.4, 0.8, 0.55, -0.5, 0, TAU);
    c.fill();
};

const malSkjold = (c: Ctx, side: 0 | 1, x: number, y: number, s: number) => {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    if (side === 0) {
        const p = sti('M-3.2 -4.6 L3.2 -4.6 L3.2 0.4 C3 3.4 1.4 5 0 6 C-1.4 5 -3 3.4 -3.2 0.4 Z');
        flateMed(c, p, lakk(c, 0, 3.2, '#9cc6ff', '#2c66c2', '#123064'));
        c.fillStyle = '#f7f2e2';
        c.fillRect(-0.75, -4.4, 1.5, 9.4);
        c.fillRect(-3, -2, 6, 1.5);
    } else {
        flateMed(c, ellipse(0, 0, 4.2, 4.2), lakk(c, 0, 4.2, ...GULL));
        c.fillStyle = lakk(c, 0, 3.2, '#ff9a78', '#c93420', '#6e150c');
        c.beginPath();
        c.arc(0, 0, 3.1, 0, TAU);
        c.fill();
        flateMed(c, ellipse(0, 0, 1.2, 1.2), '#ffe9a6', 'rgba(60, 20, 8, 0.8)');
    }
    c.fillStyle = 'rgba(255, 255, 255, 0.6)';
    c.beginPath();
    c.ellipse(-1.6, -2.4, 0.7, 1.2, 0.5, 0, TAU);
    c.fill();
    c.restore();
};

const malMann = (c: Ctx, type: EnhetType, side: 0 | 1, n: number) => {
    malSokkel(c, 4.7, 2.2);
    const farge = DRAKT[side];
    const s = n - 1;
    flateMed(
        c,
        sti(`M-1.8 -7 L${-2.4 - s * 0.5} 0 L-0.4 0 L0 -6 L${1.2 + s * 0.4} 0 L3.2 0 L2 -7 Z`),
        lakk(c, 0, 3, '#8a7a68', '#4d4036', '#241c18')
    );
    const kjole = sti(
        'M-2.8 -13.4 C-1 -14.6 1.4 -14.6 3 -13.4 L4 -4.8 C1.6 -3.8 -1.6 -3.8 -3.8 -4.8 Z'
    );
    flateMed(c, kjole, type === 'sverd' ? lakk(c, 0, 4, ...STAAL) : lakk(c, 0, 4, ...farge));
    c.fillStyle = type === 'sverd' ? farge[1] : side ? '#f0cf74' : '#f7f2e2';
    c.fillRect(-3.4, -8.8, 7, 1.3);
    malHode(c, side, 0.2, -15.6);
    if (type === 'bue') {
        c.strokeStyle = '#2b1708';
        c.lineWidth = 2.2;
        c.beginPath();
        c.arc(1.6, -9.6, 6.6, -1.2, 1.2);
        c.stroke();
        c.strokeStyle = '#d99a4e';
        c.lineWidth = 1.2;
        c.stroke();
        c.strokeStyle = '#f7f2e2';
        c.lineWidth = 0.5;
        c.beginPath();
        c.moveTo(4, -15.7);
        c.lineTo(1, -9.6);
        c.lineTo(4, -3.5);
        c.stroke();
        flateMed(c, sti('M0 -12.4 L6 -10.6 L6 -9 L0 -10 Z'), farge[1]);
    } else malSkjold(c, side, 2, -8.6, type === 'spyd' ? 0.82 : 0.9);
};

const malRytter = (c: Ctx, side: 0 | 1, n: number) => {
    malSokkel(c, 9.5, 3);
    const hest = (
        side
            ? [
                  ['#a9744c', '#5d3218', '#25110a'],
                  ['#6e6460', '#2f2826', '#0e0b0b'],
                  ['#c9884f', '#7f4a20', '#3a1c0a'],
              ]
            : [
                  ['#ffffff', '#cfcac0', '#77706a'],
                  ['#e4d2b0', '#a98d63', '#574227'],
                  ['#f3f1ee', '#b3b2b4', '#5f5f68'],
              ]
    )[n] as [string, string, string];
    const bein =
        'M-7 -8 L-8.6 0 L-6.4 0 L-4.4 -7 Z M-4 -7 L-4.4 0 L-2.2 0 L-1.6 -7 Z M4 -7 L5.4 0 L7.4 0 L6.6 -8 Z M6 -8 L10.4 -3.6 L11.6 -5 L8.4 -9.6 Z';
    flateMed(c, sti(bein), lakk(c, 0, 9, ...hest));
    flateMed(c, sti('M-8.4 -12 C-12.6 -12 -12 -6 -11.4 -3 C-10 -5 -9.6 -8 -8 -9 Z'), hest[2]);
    flateMed(
        c,
        sti(
            'M-9 -10 C-8.6 -13.6 -3 -13.6 3 -13 C6 -14 8 -18 9.6 -21 L11.4 -22.6 L11.8 -20.4 L16 -16.4 L14.4 -14.4 L11.2 -15.6 C10.4 -12 9.4 -8 6.6 -6.4 C2 -5.4 -4 -5.4 -7.4 -6.6 C-8.8 -7.4 -9.2 -8.6 -9 -10 Z'
        ),
        lakk(c, 0, 13, ...hest)
    );
    flateMed(c, sti('M-5 -13.6 L3.4 -13.2 L4.4 -6.6 L-5.6 -6.6 Z'), lakk(c, 0, 5, ...DRAKT[side]));
    c.fillStyle = side ? '#f0cf74' : '#f7f2e2';
    c.fillRect(-5.5, -7.8, 9.8, 1.2);
    flateMed(
        c,
        sti('M-3 -20.6 C-1 -21.8 1 -21.8 2.4 -20.6 L3 -12 L-3.6 -12 Z'),
        lakk(c, 0, 3.4, ...STAAL)
    );
    flateMed(c, sti('M-1 -12.6 L2 -12.6 L3.6 -5 L1 -5 Z'), DRAKT[side][2]);
    malHode(c, side, -0.4, -22.8);
    malSkjold(c, side, -0.8, -15, 0.74);
};

export const lagModellbord = (): Stil => {
    const stempler = new Stempler();
    const figur = (type: EnhetType, side: 0 | 1, n: number, speil: boolean) =>
        stempler.hent(`${type}${side}${n}${speil}`, [-18, -32, 18, 5], (c) => {
            if (speil) c.scale(-1, 1);
            if (type === 'rytter') malRytter(c, side, n);
            else malMann(c, type, side, n);
        });
    const skygge = (rytter: boolean) =>
        stempler.hent(`skygge${rytter}`, [-14, -8, 32, 20], (c) =>
            rytter
                ? mykSkygge(c, 10, 5.4, 20, 7, 0.42, 0.62)
                : mykSkygge(c, 6.6, 3.6, 12.6, 4, 0.46, 0.62)
        );

    /** Piler av malt tre som ligger på bordet. */
    const pil = (
        ctx: Ctx,
        vei: Punkt[],
        lys: string,
        farge: string,
        bred: number,
        hode = bred * 2.7
    ) => {
        const p = pilform(vei, bred * 0.8, bred, hode);
        if (!p.length) return;
        ctx.lineJoin = 'round';
        ctx.fillStyle = 'rgba(10, 14, 12, 0.42)';
        ctx.beginPath();
        mangekant(
            ctx,
            p.map((q) => ({ x: q.x + 3.4, y: q.y + 4 }))
        );
        ctx.fill();
        ctx.beginPath();
        mangekant(
            ctx,
            p.map((q) => ({ x: q.x + 0.7, y: q.y + 1.4 }))
        );
        ctx.fillStyle = 'rgba(30, 14, 6, 0.95)';
        ctx.fill();
        ctx.beginPath();
        mangekant(ctx, p);
        ctx.fillStyle = farge;
        ctx.fill();
        ctx.strokeStyle = lys;
        ctx.lineWidth = 1;
        ctx.stroke();
    };

    return {
        form: FORM,
        stempler,
        pil: { farge: '#20150a', bredde: 1.3 },
        boks: { fyll: 'rgba(255, 236, 180, 0.18)', strek: '#fff2cc' },
        ring: { gaa: '#fff2cc', angrip: '#ff6a48' },
        malKart,
        malFallen: (c, f, e) => {
            // En veltet tinnsoldat ligger på siden med sokkelen i været.
            const s = figur(e.type === 'rytter' ? 'spyd' : e.type, e.side, f.n % 3, false);
            const hoyre = stoy(f.x, f.y) > 0.5;
            mykSkygge(c, f.x + 3, f.y + 5, 11, 4.4, 0.1, 0.6);
            c.save();
            c.translate(f.x, f.y);
            c.rotate((hoyre ? 1 : -1) * (1.35 + stoy(f.y, f.x) * 0.4));
            stemple(c, s, 0, 8);
            c.restore();
            // Litt støv, så de falne ikke forveksles med dem som står.
            c.fillStyle = 'rgba(112, 108, 62, 0.4)';
            c.beginPath();
            c.ellipse(f.x, f.y, 11, 5.4, 0, 0, TAU);
            c.fill();
        },
        tegnUnder: (ctx, { e, x, y, form, valgt, flykter, figurer }) => {
            if (!flykter) {
                const o = omkrets(form);
                const d = o.dybde + 5;
                const b = o.bredde + 7;
                iRetning(ctx, x, y, e.retning, () => {
                    ctx.beginPath();
                    if (valgt) {
                        // Brettet spillere flytter en hel avdeling på.
                        ctx.moveTo(-d - 3, -b);
                        ctx.lineTo(d, -b);
                        ctx.lineTo(d + 13, 0);
                        ctx.lineTo(d, b);
                        ctx.lineTo(-d - 3, b);
                        ctx.closePath();
                        ctx.lineJoin = 'round';
                        ctx.strokeStyle = 'rgba(12, 14, 8, 0.5)';
                        ctx.lineWidth = 8;
                        ctx.stroke();
                        // I kampen skinner gresset gjennom, så brettene ikke dekker de andre.
                        ctx.fillStyle = `rgba(255, 236, 176, ${e.tilstand === 'kamp' ? 0.12 : 0.4})`;
                        ctx.fill();
                        ctx.strokeStyle = '#fff6d8';
                        ctx.lineWidth = 3;
                        ctx.stroke();
                    } else {
                        ctx.moveTo(d + 5, -7);
                        ctx.lineTo(d + 12, 0);
                        ctx.lineTo(d + 5, 7);
                        ctx.closePath();
                        ctx.fillStyle = e.side ? '#ff9b7d' : '#a9cdff';
                        ctx.strokeStyle = FARGE[e.side].mork;
                        ctx.lineWidth = 1.2;
                        ctx.fill();
                        ctx.stroke();
                    }
                });
            }
            const s = skygge(e.type === 'rytter');
            for (const p of figurer) stemple(ctx, s, p.x, p.y + 6);
        },
        tegnFolk: (ctx, { e, figurer, form, fx, fy, flykter, jubel, steg }) => {
            ctx.globalAlpha = flykter ? 0.75 : e.skjult ? 0.75 : 1;
            const speil = fx < 0;
            const bilder = [0, 1, 2].map((n) => figur(e.type, e.side, n, speil));
            const rekke = [...figurer].sort((a, b) => a.y - b.y);
            // Til fots bytter de bein mens de går. Hos rytterne er bildene ulike hester.
            const gang = e.type === 'rytter' ? 0 : steg;
            for (const p of rekke) stemple(ctx, bilder[(p.n + gang) % 3], p.x, p.y + 6);
            if (e.type !== 'bue' && !flykter) {
                // De som jubler, løfter våpnene rett opp.
                const lang =
                    (e.type === 'spyd' ? 18 : e.type === 'rytter' ? 16 : 9) * (jubel ? 0.25 : 1);
                const hoyde = e.type === 'rytter' ? 10 : 3.5;
                const loft = jubel
                    ? e.type === 'spyd'
                        ? 20
                        : 14
                    : e.tilstand === 'kamp'
                      ? 1
                      : e.type === 'spyd'
                        ? 9
                        : 5;
                const antall = Math.min(figurer.length, form.bredde * (e.type === 'spyd' ? 2 : 1));
                const bak = e.type === 'sverd' ? 0 : 5;
                ctx.lineCap = 'round';
                for (const [farge, tykk, flytt] of [
                    ['#17110c', e.type === 'sverd' ? 2.7 : 2.1, 0],
                    [
                        e.type === 'sverd' ? '#dfe7ee' : '#b98a55',
                        e.type === 'sverd' ? 1.4 : 1,
                        -0.2,
                    ],
                ] as const) {
                    ctx.strokeStyle = farge;
                    ctx.lineWidth = tykk;
                    ctx.beginPath();
                    for (let i = 0; i < antall; i++) {
                        const p = figurer[i];
                        ctx.moveTo(p.x - fx * bak, p.y - hoyde - fy * bak + flytt);
                        ctx.lineTo(p.x + fx * lang, p.y - hoyde + fy * lang - loft + flytt);
                    }
                    ctx.stroke();
                }
                if (e.type !== 'sverd') {
                    // Blanke spydspisser
                    ctx.strokeStyle = '#ffffff';
                    ctx.lineWidth = 1.7;
                    ctx.beginPath();
                    for (let i = 0; i < antall; i++) {
                        const p = figurer[i];
                        const x = p.x + fx * lang;
                        const y = p.y - hoyde + fy * lang - loft;
                        ctx.moveTo(x, y);
                        ctx.lineTo(x + fx * 2.6, y + fy * 2.6 - loft * 0.12);
                    }
                    ctx.stroke();
                }
                ctx.lineCap = 'butt';
            }
            ctx.globalAlpha = 1;
        },
        tegnMerke: (ctx, { e, x, y, valgt, blink, vift }) => {
            const s = stempler.hent(
                `flagg${e.type}${e.side}${valgt}${blink}${vift}`,
                [-18, -23, 25, 15],
                (c) => {
                    // Duken bølger mer jo lenger ut fra stanga.
                    const fase = (vift / VIFT) * TAU;
                    const bolge = (px: number) =>
                        (Math.sin(px * 0.3 - fase) * 1.9 * (px + 12)) / 25;
                    const lang = e.side ? 17 : 13;
                    const kant = Array.from({ length: 9 }, (_, i) => -12 + ((lang + 12) * i) / 8);
                    const duk = new Path2D();
                    for (const px of kant) duk.lineTo(px, -14 + bolge(px));
                    if (e.side) duk.lineTo(11.6, -4 + bolge(11.6));
                    for (const px of kant.reverse()) duk.lineTo(px, 6 + bolge(px));
                    duk.closePath();
                    c.save();
                    c.translate(2.4, 3);
                    c.fillStyle = 'rgba(8, 10, 10, 0.4)';
                    c.fill(duk);
                    c.restore();
                    if (valgt) {
                        c.strokeStyle = '#1c130a';
                        c.lineWidth = 6.4;
                        c.stroke(duk);
                        c.strokeStyle = '#fff2c4';
                        c.lineWidth = 4;
                        c.stroke(duk);
                    }
                    const g = c.createLinearGradient(-12, -4, 14, 0);
                    const [lys, midt, mork] = blink
                        ? ['#ffffff', '#f4eee0', '#cfc6b2']
                        : DRAKT[e.side];
                    // Lyset følger bølgene utover duken.
                    for (let i = 0; i <= 8; i++) {
                        const b = Math.cos((-12 + i * 3.25) * 0.3 - fase);
                        g.addColorStop(i / 8, b > 0.45 ? lys : b < -0.35 ? mork : midt);
                    }
                    c.strokeStyle = '#150e0a';
                    c.lineWidth = 1.5;
                    c.stroke(duk);
                    c.fillStyle = blink ? '#fff' : midt;
                    c.fill(duk);
                    c.globalAlpha = 0.5;
                    c.fillStyle = g;
                    c.fill(duk);
                    c.globalAlpha = 1;
                    c.fillStyle = lakk(c, -12.6, 1.4, ...GULL);
                    c.fillRect(-14, -18, 2.6, 28);
                    flateMed(c, ellipse(-12.7, -18.6, 2.1, 2.1), '#ffe28a');
                    tegnIkon(
                        c,
                        e.type,
                        0.6,
                        -3.6,
                        16,
                        blink ? '#ffffff' : 'rgba(16, 10, 10, 0.75)',
                        5.2
                    );
                    tegnIkon(c, e.type, 0.6, -4, 16, blink ? FARGE[e.side].mork : '#ffffff', 2.9);
                }
            );
            // Når motet synker, synker fana også.
            const heng = Math.max(0, (65 - e.mot) / 50) * 0.75;
            ctx.save();
            ctx.translate(x - 12, y + 9);
            ctx.rotate(heng);
            stemple(ctx, s, 12, -9);
            ctx.restore();
            for (let i = 0; i < e.erfaring; i++) {
                // Én vinkel for hvert slag de har overlevd.
                const v = sti('M-4 2.4 L0 -1.8 L4 2.4');
                ctx.save();
                ctx.translate(x + 20.5, y + 11 - i * 5.4);
                ctx.lineCap = ctx.lineJoin = 'round';
                ctx.strokeStyle = '#17110c';
                ctx.lineWidth = 5;
                ctx.stroke(v);
                ctx.strokeStyle = '#ffd25e';
                ctx.lineWidth = 2.6;
                ctx.stroke(v);
                ctx.restore();
            }
            if (e.holder) {
                const skjold = sti('M-6 -6.5 L0 -8 L6 -6.5 C6 1 4 5 0 8 C-4 5 -6 1 -6 -6.5 Z');
                ctx.save();
                ctx.translate(x - 22, y + 8);
                ctx.strokeStyle = '#17110c';
                ctx.lineWidth = 3.4;
                ctx.stroke(skjold);
                ctx.fillStyle = '#ffd25e';
                ctx.fill(skjold);
                ctx.restore();
            }
            ctx.fillStyle = '#17110c';
            ctx.fillRect(x - 14.5, y + 8.6, 29, 7);
            ctx.fillStyle = '#4a4136';
            ctx.fillRect(x - 13, y + 10, 26, 4.2);
            ctx.fillStyle = motFarge(e.mot, ['#86d356', '#ffc838', '#ff5b3a']);
            const b = (26 * Math.max(0, e.mot)) / 100;
            ctx.fillRect(x - 13, y + 10, b, 4.2);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
            ctx.fillRect(x - 13, y + 10, b, 1.3);
        },
        tegnOrdre: (ctx, vei, slag) =>
            slag === 'angrip'
                ? pil(ctx, vei, '#ffb39c', '#d23a22', 3.8)
                : pil(ctx, vei, '#ffffff', '#f3e7c8', 3.8),
        tegnPlan: (ctx, { slag, punkter: p, plasser, angrip }) => {
            planrammer(ctx, plasser);
            ctx.fillStyle = 'rgba(255, 238, 186, 0.4)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(12, 14, 8, 0.55)';
            ctx.lineWidth = 4;
            ctx.stroke();
            ctx.strokeStyle = '#fff6d8';
            ctx.lineWidth = 2;
            ctx.stroke();
            // En linje har ikke noe pilhode, for dit skal de stille seg opp.
            const hode = slag === 'linje' ? 4 : 11;
            if (angrip) pil(ctx, p, '#ffb39c', '#d23a22', 3.6, hode);
            else pil(ctx, p, '#fff0b4', '#f2bb35', 3.6, hode);
        },
        tegnSone: (ctx, soneX) => {
            ctx.fillStyle = 'rgba(12, 16, 26, 0.27)';
            ctx.fillRect(soneX, UT.y, UT.b, UT.h);
            // En spent snor mellom to messingstifter.
            ctx.strokeStyle = 'rgba(8, 10, 10, 0.5)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(soneX + 3, UT.y);
            ctx.lineTo(soneX + 3, UT.y + UT.h);
            ctx.stroke();
            ctx.strokeStyle = '#fff2cc';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(soneX, UT.y);
            ctx.lineTo(soneX, UT.y + UT.h);
            ctx.stroke();
            ctx.setLineDash([5, 5]);
            ctx.strokeStyle = '#c4321f';
            ctx.stroke();
            ctx.setLineDash([]);
        },
    };
};
