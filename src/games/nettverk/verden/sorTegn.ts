// Tegningene av varene og byggene fra Innlandet og Middelhavet. De brukes av sildTegn.ts, som tegner alt det andre.
import { hus, SEPIA, sortre, tilfeldig, tre } from '../hansaKart';
import type { Byggslag, SildVare } from '../sild';

type C = CanvasRenderingContext2D;
const M = '#2a2833';
const TEGL = '#a8412a';
const TRE = '#8c6b35';
const HVIT = '#f6ecd2';

const strek = (c: C, b: number, f = SEPIA) => {
    c.strokeStyle = f;
    c.lineWidth = b;
    c.stroke();
};
const fyll = (c: C, f: string, b = 1, s = SEPIA) => {
    c.fillStyle = f;
    c.fill();
    if (b) strek(c, b, s);
};
const form = (c: C, p: number[], lukk = true) => {
    c.beginPath();
    c.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    if (lukk) c.closePath();
};
const oval = (c: C, x: number, y: number, a: number, b: number) => {
    c.beginPath();
    c.ellipse(x, y, a, b, 0, 0, 7);
};
const boks = (c: C, x: number, y: number, b: number, h: number) => {
    c.beginPath();
    c.rect(x, y, b, h);
};

export type Sorvare =
    'kobber' | 'solv' | 'vaapen' | 'olje' | 'silke' | 'krydder' | 'glass' | 'papir';
const VARER: Record<Sorvare, (c: C) => void> = {
    // Runde kobberkaker i en stabel
    kobber: (c) => {
        for (const [x, y] of [
            [0, 6],
            [-0.8, 1.2],
            [0.8, -3.6],
        ]) {
            c.beginPath();
            c.ellipse(x, y, 9, 4, 0, 0, Math.PI);
            c.lineTo(x - 9, y - 2.4);
            c.ellipse(x, y - 2.4, 9, 4, 0, Math.PI, 0, true);
            c.closePath();
            fyll(c, '#a9531f', 1.7, M);
            oval(c, x, y - 2.4, 9, 4);
            fyll(c, '#e08645', 1.7, M);
            oval(c, x - 2.4, y - 3.2, 3.4, 1.1);
            fyll(c, '#f9c08a', 0);
        }
    },
    // Tre stabler med sølvmynter
    solv: (c) => {
        for (const [x, n] of [
            [-5, 3],
            [5, 4],
        ])
            for (let i = 0; i < n; i++) {
                oval(c, x, 7 - i * 3, 5, 2.5);
                fyll(c, i % 2 ? '#c3ced6' : '#dfe7ec', 1.5, M);
            }
        c.beginPath();
        c.arc(0, -4, 6, 0, 7);
        fyll(c, '#eef3f6', 1.9, M);
        c.beginPath();
        c.arc(0, -4, 3.9, 0, 7);
        strek(c, 0.9, '#8796a3');
        c.beginPath();
        c.moveTo(0, -7);
        c.lineTo(0, -1);
        c.moveTo(-3, -4);
        c.lineTo(3, -4);
        strek(c, 1.4, '#5d6b78');
    },
    // Skjold med sverd bak
    vaapen: (c) => {
        c.save();
        c.rotate(0.72);
        boks(c, -1.5, -13, 3, 19);
        fyll(c, '#dbe4ea', 1.6, M);
        boks(c, -5, 5.6, 10, 2.6);
        fyll(c, '#e0a838', 1.4, M);
        boks(c, -1.3, 8.2, 2.6, 4);
        fyll(c, '#8a5a2c', 1.3, M);
        c.restore();
        c.beginPath();
        c.moveTo(-8.6, -6.6);
        c.quadraticCurveTo(-1.6, -9, 5.4, -6.6);
        c.quadraticCurveTo(6.4, 5, -1.6, 10);
        c.quadraticCurveTo(-9.6, 5, -8.6, -6.6);
        c.closePath();
        fyll(c, '#c8371f', 0);
        c.save();
        c.clip();
        c.fillStyle = '#fbf1d6';
        c.fillRect(-1.6, -10, 9, 11);
        c.fillRect(-10, 1, 8.4, 11);
        c.restore();
        strek(c, 1.9, M);
    },
    // Krukke med en olivenkvist
    olje: (c) => {
        c.beginPath();
        c.moveTo(-3, -7);
        c.bezierCurveTo(-9.5, -4, -8, 6, -3, 9.6);
        c.lineTo(3, 9.6);
        c.bezierCurveTo(8, 6, 9.5, -4, 3, -7);
        c.closePath();
        fyll(c, '#c9773f', 1.9, M);
        c.beginPath();
        c.moveTo(-7.3, -1);
        c.quadraticCurveTo(0, 2, 7.3, -1);
        strek(c, 1.4, '#f3d9a4');
        boks(c, -4, -10, 8, 3.2);
        fyll(c, '#dc935a', 1.6, M);
        c.beginPath();
        c.arc(-7, -5, 3, 1.4, 4.7);
        c.moveTo(7, -8);
        c.arc(7, -5, 3, -1.6, 1.7);
        strek(c, 1.7, M);
        c.beginPath();
        c.moveTo(1, 7);
        c.quadraticCurveTo(6, 6, 10, 1);
        strek(c, 1.3, '#4d5a24');
        for (const [x, y, a] of [
            [4, 3.6, -0.9],
            [8, 6, 0.4],
        ]) {
            c.beginPath();
            c.ellipse(x, y, 3.6, 1.6, a, 0, 7);
            fyll(c, '#a9bd6a', 1.1, M);
        }
        oval(c, 7.6, 2.6, 2.1, 2.5);
        fyll(c, '#6d7f2c', 1.2, M);
    },
    // Stoff som faller i blanke bølger fra en rull
    silke: (c) => {
        c.beginPath();
        c.moveTo(-8, -5);
        c.bezierCurveTo(-9, 2, -6, 5, -9, 10);
        c.quadraticCurveTo(-2, 6.6, 2, 9.4);
        c.quadraticCurveTo(6, 11.4, 9, 8);
        c.bezierCurveTo(6.6, 3, 9, 0, 8, -5);
        c.closePath();
        fyll(c, '#c02f86', 1.8, M);
        c.beginPath();
        c.moveTo(-4, -3);
        c.bezierCurveTo(-5, 2, -2.4, 4, -4.4, 7.4);
        c.moveTo(1.4, -3);
        c.bezierCurveTo(0, 2, 3, 4, 1.8, 7.6);
        strek(c, 2, '#f08cc6');
        c.beginPath();
        c.moveTo(-8.6, 8);
        c.quadraticCurveTo(-2, 5, 2, 7.6);
        c.quadraticCurveTo(6, 9.4, 8.6, 6.4);
        strek(c, 1.2, '#ffd45e');
        c.beginPath();
        c.roundRect(-10, -9.6, 20, 6, 3);
        fyll(c, '#d9489c', 1.8, M);
        c.beginPath();
        c.moveTo(-6, -7.6);
        c.lineTo(3, -7.6);
        strek(c, 1.4, '#ffc2e4');
    },
    // Sekk med pepper og kanel
    krydder: (c) => {
        for (const [x, a] of [
            [-3.6, -0.3],
            [0.6, 0.02],
            [4.4, 0.3],
        ]) {
            c.save();
            c.translate(x, -4);
            c.rotate(a);
            boks(c, -1.5, -8, 3, 9);
            fyll(c, '#a65a24', 1.3, M);
            c.restore();
        }
        c.beginPath();
        c.ellipse(0, -2.6, 7.4, 4, 0, Math.PI, 0);
        c.closePath();
        fyll(c, '#e2641c', 1.6, M);
        for (const [x, y] of [
            [-4, -4],
            [-1, -5.4],
            [2.4, -4.6],
            [5, -3.4],
            [0.6, -3.2],
        ]) {
            c.beginPath();
            c.arc(x, y, 1, 0, 7);
            c.fillStyle = '#3a1d0c';
            c.fill();
        }
        c.beginPath();
        c.moveTo(-8, -2.6);
        c.quadraticCurveTo(-10.4, 5, -7.6, 9.6);
        c.lineTo(7.6, 9.6);
        c.quadraticCurveTo(10.4, 5, 8, -2.6);
        c.quadraticCurveTo(0, 1.4, -8, -2.6);
        c.closePath();
        fyll(c, '#e4c68c', 1.8, M);
        c.beginPath();
        c.moveTo(-5, 1.6);
        c.quadraticCurveTo(-6.4, 5, -5, 8);
        strek(c, 1.2, '#a9803f');
    },
    // Et beger av blått glass
    glass: (c) => {
        oval(c, 0, 8.6, 5.6, 2);
        fyll(c, '#8fd0dc', 1.6, M);
        boks(c, -1.2, 1.6, 2.4, 6.6);
        fyll(c, '#b8e6ec', 1.4, M);
        c.beginPath();
        c.arc(0, 4.4, 2, 0, 7);
        fyll(c, '#58b2c8', 1.2, M);
        c.beginPath();
        c.moveTo(-6.4, -9);
        c.bezierCurveTo(-7, -1, -4, 2.4, 0, 2.4);
        c.bezierCurveTo(4, 2.4, 7, -1, 6.4, -9);
        c.closePath();
        fyll(c, '#9fdce6', 1.8, M);
        c.beginPath();
        c.moveTo(-5.8, -3.6);
        c.quadraticCurveTo(0, -1.6, 5.8, -3.6);
        c.quadraticCurveTo(4, 1.8, 0, 1.8);
        c.quadraticCurveTo(-4, 1.8, -5.8, -3.6);
        fyll(c, '#4aa7c4', 0);
        oval(c, 0, -9, 6.4, 2);
        fyll(c, '#dff6f8', 1.4, M);
        c.beginPath();
        c.moveTo(-3.8, -6);
        c.lineTo(-3.2, -1.6);
        strek(c, 1.6, '#ffffff');
    },
    // Ark i en bunke, med ei fjær
    papir: (c) => {
        for (let i = 0; i < 4; i++) {
            const y = 6.6 - i * 2.4;
            form(c, [-9, y, -3, y - 4.6, 9, y - 2, 3, y + 3]);
            fyll(c, i === 3 ? '#fffdf4' : '#e9dcba', 1.4, M);
        }
        c.beginPath();
        for (const n of [0, 1.7, 3.4]) {
            c.moveTo(-4.6 + n * 1.3, -2.2 + n * 0.72 - 0.6);
            c.lineTo(1.6 + n * 1.3, -0.8 + n * 0.72 - 0.6);
        }
        strek(c, 0.9, '#6b5a44');
        c.beginPath();
        c.moveTo(2, -1.6);
        c.quadraticCurveTo(3, -9, 9.6, -12);
        c.quadraticCurveTo(10.4, -6, 3.4, -2.4);
        c.closePath();
        fyll(c, '#5b8fd6', 1.5, M);
        c.beginPath();
        c.moveTo(1, 0.4);
        c.quadraticCurveTo(4, -6, 9, -11);
        strek(c, 1, '#fffdf4');
    },
};
export const erSorvare = (v: SildVare): v is Sorvare => v in VARER;
export function tegnSorvare(c: C, v: Sorvare, r: number) {
    c.save();
    c.scale(r / 10, r / 10);
    c.lineCap = c.lineJoin = 'round';
    VARER[v](c);
    c.restore();
}
const vare = (c: C, v: Sorvare, x: number, y: number, r: number) => {
    c.save();
    c.translate(x, y);
    tegnSorvare(c, v, r);
    c.restore();
};

/** Et lavt, hvitkalket hus med rødt tak, slik de bygde rundt Middelhavet. */
function sorhus(c: C, x: number, y: number, b: number, h: number, vegg = HVIT) {
    boks(c, x, y - h, b, h);
    fyll(c, vegg, 1);
    c.fillStyle = 'rgba(90,60,30,.16)';
    c.fillRect(x + b * 0.62, y - h, b * 0.38, h);
    form(c, [x - 2, y - h, x + 3, y - h - 5.4, x + b - 3, y - h - 5.4, x + b + 2, y - h]);
    fyll(c, '#c4623a', 1);
    c.beginPath();
    for (let a = x + 3.4; a < x + b - 2; a += 3.4) {
        c.moveTo(a, y - h - 5);
        c.lineTo(a - 0.6, y - h);
    }
    strek(c, 0.5, 'rgba(90,30,10,.6)');
}
const berg = (c: C, malm: string) => {
    const p = new Path2D('M-32 8L-24 -8L-15 -13L-8 -26L2 -20L9 -12L15 8Z');
    c.fillStyle = '#a99f8c';
    c.fill(p);
    c.save();
    c.clip(p);
    form(c, [-8, -26, -1, -7, -3, 9, 18, 9, 18, -26]);
    fyll(c, 'rgba(56,40,24,.32)', 0);
    c.beginPath();
    for (const [x, y, a, b] of [
        [-25, 0, -20, -8],
        [-10, -19, -6, -11],
        [4, -14, 9, -4],
    ]) {
        c.moveTo(x, y);
        c.lineTo(a, b);
    }
    strek(c, 2, malm);
    c.restore();
    c.strokeStyle = SEPIA;
    c.lineWidth = 1.1;
    c.stroke(p);
    form(c, [-17, 8, -15, -4, -5, -4, -3, 8]);
    fyll(c, '#231408', 2.4, TRE);
};
const flamme = (c: C, x: number, y: number, s: number) => {
    for (const [f, k] of [
        ['#f08a24', 1],
        ['#ffe07a', 0.55],
    ] as const) {
        c.beginPath();
        c.moveTo(x - 4 * s * k, y);
        c.quadraticCurveTo(x - 4 * s * k, y - 5 * s * k, x, y - 9 * s * k);
        c.quadraticCurveTo(x + 4 * s * k, y - 5 * s * k, x + 4 * s * k, y);
        c.closePath();
        c.fillStyle = f;
        c.fill();
    }
};
const bord = (c: C, x: number, y: number, b: number) => {
    c.beginPath();
    for (const a of [x + 2, x + b - 2]) {
        c.moveTo(a, y);
        c.lineTo(a, y + 7);
    }
    strek(c, 1.6, '#6b431c');
    boks(c, x, y - 2, b, 3);
    fyll(c, '#d9a766', 0.9);
};
/** Et stripete tak over et bord. */
const markise = (c: C, x: number, y: number, b: number, f: string) => {
    c.beginPath();
    for (const a of [x + 2, x + b - 2]) {
        c.moveTo(a, y);
        c.lineTo(a, y + 19);
    }
    strek(c, 1.6, '#6b431c');
    form(c, [x - 2, y + 2, x + 4, y - 7, x + b - 4, y - 7, x + b + 2, y + 2]);
    fyll(c, '#fbf1d6', 0);
    c.save();
    c.clip();
    c.fillStyle = f;
    for (let a = x; a < x + b; a += 8) c.fillRect(a, y - 9, 4, 13);
    c.restore();
    strek(c, 1);
};

export const SORBYGG = {
    kobbergruve: (c: C) => {
        berg(c, '#d9763a');
        // Smelteovnen
        form(c, [16, 9, 18, -8, 27, -8, 30, 9]);
        fyll(c, '#b9876a', 1.1);
        flamme(c, 23, 9, 0.9);
        vare(c, 'kobber', 4, 11, 5.4);
        vare(c, 'kobber', 14, 14, 5);
    },
    solvgruve: (c: C) => {
        berg(c, '#eef3f6');
        // Vinsjen over sjakta
        c.beginPath();
        c.moveTo(13, 12);
        c.lineTo(19, -12);
        c.lineTo(25, 12);
        c.moveTo(23, 12);
        c.lineTo(28, -12);
        c.lineTo(33, 12);
        strek(c, 1.8, '#6b431c');
        boks(c, 17, -11, 13, 4);
        fyll(c, '#c98f4e', 1);
        c.beginPath();
        c.moveTo(23.5, -7);
        c.lineTo(23.5, 3);
        strek(c, 1);
        boks(c, 20.5, 3, 6, 5);
        fyll(c, '#8c5a2b', 1);
        for (const [x, y, q] of [
            [2, 11, 3.4],
            [7, 12.6, 3],
            [4, 8.6, 2.6],
        ]) {
            c.beginPath();
            c.arc(x, y, q, 0, 7);
            fyll(c, '#dfe7ec', 1);
        }
    },
    vaapensmie: (c: C) => {
        hus(c, -29, 6, 14, 14, '#5d5a66', 24);
        boks(c, -5, -24, 7, 11);
        fyll(c, '#8c4a34', 0.9);
        c.fillStyle = '#3a1d0c';
        c.fillRect(-12, -5, 15, 11);
        flamme(c, -4.5, 6, 1.1);
        // Rustning på et stativ, og sverd mot en bom
        c.beginPath();
        c.moveTo(17, 14);
        c.lineTo(17, -8);
        strek(c, 2, '#6b431c');
        form(c, [11, -5, 23, -5, 22, 6, 12, 6]);
        fyll(c, '#c3ced6', 1.2);
        c.beginPath();
        c.moveTo(17, -5);
        c.lineTo(17, 6);
        strek(c, 0.9);
        c.beginPath();
        c.arc(17, -10, 4.6, Math.PI, 0);
        c.lineTo(21.6, -6.6);
        c.lineTo(12.4, -6.6);
        c.closePath();
        fyll(c, '#dfe7ec', 1.2);
        c.beginPath();
        c.moveTo(13.6, -9);
        c.lineTo(20.4, -9);
        strek(c, 1.4, M);
        vare(c, 'vaapen', 30, 9, 6);
        vare(c, 'vaapen', 7, 13, 4.6);
    },
    saltdam: (c: C) => {
        for (let j = 0; j < 2; j++)
            for (let i = 0; i < 3; i++) {
                const [x, y] = [-33 + i * 21 + j * 4, -5 + j * 9.6];
                form(c, [x, y + 8, x + 4, y, x + 23, y, x + 19, y + 8]);
                fyll(c, (i + j) % 3 ? '#9cc9c6' : '#dfece8', 1.6, '#a98a54');
            }
        for (const [x, y, b] of [
            [-14, -5, 6],
            [18, -6, 7.4],
            [29, 7, 5.6],
            [-2, 8, 5],
        ]) {
            form(c, [x - b, y + 3, x, y - b * 1.2, x + b, y + 3]);
            fyll(c, '#ffffff', 1);
            form(c, [x, y - b * 1.2, x + b, y + 3, x + 1, y + 3]);
            fyll(c, 'rgba(90,110,130,.22)', 0);
        }
        // Riva saltarbeideren bruker
        c.beginPath();
        c.moveTo(-28, 13);
        c.lineTo(-17, -9);
        c.moveTo(-21, -11);
        c.lineTo(-13, -7);
        strek(c, 1.6, '#6b431c');
    },
    oljepresse: (c: C) => {
        const r = tilfeldig(5);
        for (const [x, y] of [
            [-29, -3],
            [28, -6],
        ])
            sortre(c, x, y, 1.5, 'oliven', r);
        sorhus(c, -25, 6, 20, 14);
        boks(c, -18, -2, 5, 8);
        fyll(c, '#4a2c14', 0.8);
        // Den runde steinen som knuser oliven
        oval(c, 12, 8, 14, 5);
        fyll(c, '#b8ac94', 1.1);
        oval(c, 12, 6.6, 11, 3.6);
        fyll(c, '#7d8c3a', 0.8);
        c.beginPath();
        c.moveTo(12, 6);
        c.lineTo(12, -13);
        strek(c, 2.4, '#6b431c');
        oval(c, 6, 1, 3.6, 7);
        fyll(c, '#cfc6b0', 1.1);
        c.beginPath();
        c.moveTo(3, 1);
        c.lineTo(29, -2);
        strek(c, 1.8, '#8a5a2c');
        vare(c, 'olje', -9, 12, 4.6);
        vare(c, 'olje', 29, 11, 5);
    },
    silkebod: (c: C) => {
        sorhus(c, -31, 6, 24, 17);
        c.beginPath();
        c.arc(-19, -2, 4, Math.PI, 0);
        c.lineTo(-15, 6);
        c.lineTo(-23, 6);
        c.closePath();
        fyll(c, '#4a2c14', 0.9);
        c.beginPath();
        c.moveTo(-3, 13);
        c.lineTo(-3, -17);
        c.moveTo(33, 13);
        c.lineTo(33, -17);
        c.moveTo(-5, -16);
        c.lineTo(35, -16);
        strek(c, 1.9, '#6b431c');
        ['#c02f86', '#5a49b8', '#e0a838', '#1d8f8a'].forEach((f, i) => {
            const x = -1.6 + i * 8.6;
            c.beginPath();
            c.moveTo(x, -16);
            c.lineTo(x + 7.6, -16);
            c.bezierCurveTo(x + 10, -6, x + 6, 0, x + 8.4, 10 - (i % 2) * 3);
            c.quadraticCurveTo(x + 3, 7, x - 0.6, 10 - (i % 2) * 3);
            c.bezierCurveTo(x + 2, 0, x - 2, -6, x, -16);
            c.closePath();
            fyll(c, f, 1);
            c.beginPath();
            c.moveTo(x + 2.6, -14);
            c.bezierCurveTo(x + 4, -6, x + 1.4, 0, x + 3, 7 - (i % 2) * 3);
            strek(c, 1.2, 'rgba(255,255,255,.5)');
        });
    },
    krydderbod: (c: C) => {
        const r = tilfeldig(8);
        sortre(c, -30, 3, 1.5, 'palme', r);
        markise(c, -21, -10, 42, '#1d7a6a');
        bord(c, -19, 4, 38);
        [
            ['#d8521c', -13],
            ['#e8a92c', -4.4],
            ['#3a2a20', 4.4],
            ['#9c5a2c', 13],
        ].forEach(([f, x]) => {
            form(c, [+x - 4.6, 2, +x, -5, +x + 4.6, 2]);
            fyll(c, f as string, 0.9);
        });
        vare(c, 'krydder', -16, 14, 5);
        vare(c, 'krydder', 17, 14, 5);
        // Kamelen har gått langt
        c.save();
        c.translate(29, 6);
        c.scale(0.92, 0.92);
        c.beginPath();
        for (const x of [-5, -2, 4, 7]) {
            c.moveTo(x, 0);
            c.lineTo(x + 0.4, 9);
        }
        strek(c, 2.6);
        strek(c, 1.4, '#c99a58');
        c.beginPath();
        c.moveTo(-7, 1);
        c.quadraticCurveTo(-7, -5, -3, -6);
        c.quadraticCurveTo(0.6, -13, 4, -6);
        c.quadraticCurveTo(8, -5, 9.4, -9);
        c.lineTo(10, -15);
        c.quadraticCurveTo(12, -17.4, 16, -14.6);
        c.lineTo(15.4, -12.8);
        c.lineTo(12.6, -12.4);
        c.quadraticCurveTo(12.6, -2, 8, 1.4);
        c.closePath();
        fyll(c, '#dcae6c', 1.2);
        c.beginPath();
        c.arc(12.6, -14.4, 0.7, 0, 7);
        fyll(c, M, 0);
        form(c, [-4.6, -5, 0.6, -10, 5.4, -5, 4, 0, -4, 0]);
        fyll(c, '#b3301e', 0.9);
        c.restore();
    },
    glassverk: (c: C) => {
        sorhus(c, -33, 5, 19, 14, '#e8c9a0');
        // Den runde ovnen
        c.beginPath();
        c.moveTo(-9, 9);
        c.lineTo(-9, -2);
        c.quadraticCurveTo(-8, -15, 0, -17);
        c.lineTo(0, -23);
        c.lineTo(6, -23);
        c.lineTo(6, -17);
        c.quadraticCurveTo(14, -15, 15, -2);
        c.lineTo(15, 9);
        c.closePath();
        fyll(c, '#c47a52', 1.2);
        c.beginPath();
        for (const y of [-9, -3, 3]) {
            c.moveTo(-8, y);
            c.lineTo(14, y);
        }
        strek(c, 0.6, 'rgba(70,24,8,.5)');
        c.beginPath();
        c.arc(3, 3, 5, Math.PI, 0);
        c.lineTo(8, 9);
        c.lineTo(-2, 9);
        c.closePath();
        fyll(c, '#3a1d0c', 1);
        flamme(c, 3, 9, 1.05);
        bord(c, 17, 7, 18);
        ['#58b2c8', '#d9489c', '#7dbb6a'].forEach((f, i) => {
            c.beginPath();
            const x = 20.6 + i * 5.4;
            c.moveTo(x - 1, -2.6);
            c.lineTo(x - 1, 0);
            c.quadraticCurveTo(x - 3.2, 1, x - 2.4, 5);
            c.lineTo(x + 2.4, 5);
            c.quadraticCurveTo(x + 3.2, 1, x + 1, 0);
            c.lineTo(x + 1, -2.6);
            c.closePath();
            fyll(c, f, 0.9);
        });
        vare(c, 'glass', -16, 11, 5);
    },
    papirmolle: (c: C) => {
        const r = tilfeldig(6);
        tre(c, -30, -4, 1.2, false, r);
        hus(c, -20, 5, 14, 15, TEGL, 20);
        // Vannhjulet driver hammerne
        c.beginPath();
        c.arc(-20, 4, 10, 0, 7);
        strek(c, 3.4);
        strek(c, 1.8, '#a9773a');
        c.beginPath();
        for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 4 + 0.2;
            c.moveTo(-20 - Math.cos(a) * 10, 4 - Math.sin(a) * 10);
            c.lineTo(-20 + Math.cos(a) * 10, 4 + Math.sin(a) * 10);
        }
        strek(c, 1.5, '#7a4c22');
        c.beginPath();
        c.moveTo(-34, 14);
        c.quadraticCurveTo(-24, 11, -14, 14);
        strek(c, 3, '#8ab3ac');
        // Ark til tørk
        c.beginPath();
        c.moveTo(16, 12);
        c.lineTo(16, -10);
        c.moveTo(35, 12);
        c.lineTo(35, -10);
        c.moveTo(15, -9);
        c.lineTo(36, -9);
        c.moveTo(15, 1);
        c.lineTo(36, 1);
        strek(c, 1.3, '#6b431c');
        for (const y of [-9, 1])
            for (let i = 0; i < 3; i++) {
                boks(c, 17 + i * 6, y, 5, 7.4);
                fyll(c, '#fffdf4', 0.8);
            }
        vare(c, 'papir', 5, 12, 5.4);
    },
} satisfies Partial<Record<Byggslag, (c: C) => void>>;
