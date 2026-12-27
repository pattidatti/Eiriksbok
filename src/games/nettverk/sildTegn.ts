// Tegningene til «Sild og salt»: varene, byggene og bykartene. Lyset kommer fra øverst til venstre.
import natur from './kart/sild-natur.json';
import kart from './kart/sild.json';
import osterNatur from './kart/oster-natur.json';
import osterKart from './kart/oster.json';
import nordNatur from './kart/nord-natur.json';
import nordKart from './kart/nord.json';
import kongeNatur from './kart/konge-natur.json';
import kongeKart from './kart/konge.json';
import { aaker, hus, type Kartpynt, SEPIA, stoy, taarn, tilfeldig, tre } from './hansaKart';
import { bilde, medKant } from './hansaTegn';
import { type Byggslag, type SildVare } from './sild';
import { type DelId } from './sildDeler';
import { tegnVare } from './varer';

type C = CanvasRenderingContext2D;
const strek = (c: C, b: number, f = SEPIA) => {
    c.strokeStyle = f;
    c.lineWidth = b;
    c.stroke();
};

const SILDPYNT: Kartpynt = {
    natur,
    byer: kart.byer,
    navn: [
        ['DANMARK', 548, 360, 27, -1.45, 7],
        ['SVERIGE', 1130, 175, 32, -0.35, 11],
        ['NORGE', 430, 28, 28, 0.02, 9],
        ['DET TYSK-ROMERSKE RIKET', 1080, 672, 27, -0.05, 6],
        ['Nordsjøen', 230, 250, 36, -0.06, 3, true],
        ['Østersjøen', 1235, 415, 32, -0.12, 3, true],
    ],
    skilt: { x: 1190, y: 800, tittel: 'SILD OG SALT', under: 'Hansaen, del 1' },
    kompass: { x: 215, y: 445 },
    sjoorm: { x: 1330, y: 300 },
    hval: { x: 110, y: 170 },
    sor: 170,
    luft: 1.45,
};

const OSTERPYNT: Kartpynt = {
    natur: osterNatur,
    byer: osterKart.byer,
    navn: [
        ['DANMARK', 353, 560, 21, -1.45, 5],
        ['SVERIGE', 620, 290, 38, -1.1, 16],
        ['NORGE', 345, 130, 32, -0.3, 11],
        ['DET TYSK-ROMERSKE RIKET', 600, 838, 24, -0.02, 5],
        ['POLEN', 1010, 838, 26, 0.02, 9],
        ['LITAUEN', 1300, 640, 32, -0.1, 13],
        ['Østersjøen', 1010, 520, 32, -1.2, 3, true],
        ['Nordsjøen', 150, 480, 34, -0.06, 3, true],
    ],
    skilt: { x: 1330, y: 800, tittel: 'KORN OG IS', under: 'Hansaen, del 2' },
    kompass: { x: 150, y: 640 },
    sjoorm: { x: 1045, y: 330 },
    hval: { x: 110, y: 330 },
    sor: 0,
    luft: 1.45,
};
const NORDPYNT: Kartpynt = {
    natur: nordNatur,
    byer: nordKart.byer,
    navn: [
        ['ENGLAND', 415, 640, 25, -1.2, 7],
        ['SKOTTLAND', 372, 330, 21, -1.0, 4],
        ['IRLAND', 105, 560, 24, -0.2, 7],
        ['NORGE', 1075, 105, 32, -0.4, 11],
        ['SVERIGE', 1290, 215, 30, -1.1, 10],
        ['DANMARK', 1056, 420, 20, -1.45, 4],
        ['DET TYSK-ROMERSKE RIKET', 1245, 705, 25, -0.04, 5],
        ['FRANKRIKE', 775, 885, 26, 0.02, 9],
        ['Nordsjøen', 660, 400, 38, -0.12, 4, true],
        ['Østersjøen', 1450, 425, 24, -0.9, 2, true],
    ],
    skilt: { x: 1330, y: 800, tittel: 'ULL OG TØRRFISK', under: 'Hansaen, del 3' },
    kompass: { x: 165, y: 790 },
    sjoorm: { x: 690, y: 190 },
    hval: { x: 180, y: 250 },
    sor: 60,
    luft: 1.45,
};
const KONGEPYNT: Kartpynt = {
    natur: kongeNatur,
    byer: kongeKart.byer,
    navn: [
        ['DANMARK', 596, 330, 25, -1.45, 6],
        ['SVERIGE', 1010, 120, 34, -0.5, 13],
        ['DET TYSK-ROMERSKE RIKET', 760, 790, 28, -0.03, 8],
        ['POLEN', 1160, 655, 28, -0.05, 9],
        ['Nordsjøen', 250, 330, 36, -0.5, 4, true],
        ['Østersjøen', 1190, 330, 32, -0.35, 3, true],
    ],
    skilt: { x: 1330, y: 800, tittel: 'BYENE MOT KONGEN', under: 'Hansaen, del 4' },
    kompass: { x: 165, y: 190 },
    sjoorm: { x: 380, y: 190 },
    hval: { x: 165, y: 480 },
    sor: 90,
    luft: 1.45,
};
export const PYNT: Record<DelId, Kartpynt> = {
    sild: SILDPYNT,
    oster: OSTERPYNT,
    nord: NORDPYNT,
    konge: KONGEPYNT,
};

/** Snø på land og, i nord, is på havet. Males én gang og legges over kartet når det er vinter. */
export const VINTERFELT = { x: -300, y: -150, b: 2200, h: 1200 };
export function malVinter(land: Path2D, is: boolean): HTMLCanvasElement {
    const k = 0.7;
    const l = document.createElement('canvas');
    l.width = VINTERFELT.b * k;
    l.height = VINTERFELT.h * k;
    const c = l.getContext('2d')!;
    c.setTransform(k, 0, 0, k, -VINTERFELT.x * k, -VINTERFELT.y * k);
    c.lineJoin = 'round';
    const r = tilfeldig(12);
    if (is) {
        for (const [b, a] of [
            [96, 0.16],
            [60, 0.22],
            [30, 0.4],
        ])
            strek2(c, land, b, `rgba(238,247,250,${a})`);
        // Isflak
        for (let i = 0; i < 900; i++) {
            const [x, y] = [-200 + r() * 2000, -100 + r() * 1100];
            const [a, d] = [(x - VINTERFELT.x) * k, (y - VINTERFELT.y) * k];
            if (c.isPointInPath(land, a, d)) continue;
            const s = 7 + r() * 17;
            const n = 5 + ((r() * 3) | 0);
            c.beginPath();
            for (let j = 0; j < n; j++) {
                const v = (j / n) * Math.PI * 2 + r() * 0.5;
                const q = s * (0.7 + r() * 0.4);
                c.lineTo(x + Math.cos(v) * q, y + Math.sin(v) * q * 0.62);
            }
            c.closePath();
            c.fillStyle = 'rgba(246,251,252,.82)';
            c.fill();
            strek(c, 1.2, 'rgba(70,110,125,.5)');
        }
    }
    c.save();
    c.clip(land);
    c.fillStyle = 'rgba(250,252,253,.6)';
    c.fillRect(-300, -150, 2200, 1200);
    for (let i = 0; i < 1500; i++) {
        c.beginPath();
        c.ellipse(-250 + r() * 2100, -100 + r() * 1100, 12 + r() * 34, 5 + r() * 12, 0, 0, 7);
        c.fillStyle = 'rgba(255,255,255,.13)';
        c.fill();
    }
    c.restore();
    return l;
}

// --- Varene ----------------------------------------------------------------------------

function toenne(c: C, x: number, y: number, r: number) {
    c.save();
    c.translate(x, y);
    c.scale(r / 10, r / 10);
    c.beginPath();
    c.moveTo(-6, -9);
    c.quadraticCurveTo(-10.5, 0, -6, 9);
    c.lineTo(6, 9);
    c.quadraticCurveTo(10.5, 0, 6, -9);
    c.closePath();
    c.fillStyle = '#c98f4e';
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = 'rgba(56,30,10,.28)';
    c.fillRect(2, -10, 10, 20);
    c.restore();
    strek(c, 1.8, '#2a2833');
    c.beginPath();
    for (const b of [-4.6, 4.6]) {
        c.moveTo(-8, b);
        c.lineTo(8, b);
    }
    strek(c, 2.2, '#4a4650');
    c.restore();
}

function nyeVarer(c: C, v: 'ol' | 'jern' | 'redskap', r: number) {
    const M = '#2a2833';
    c.save();
    c.scale(r / 10, r / 10);
    if (v === 'ol') {
        c.beginPath();
        c.arc(6, 1.5, 4, -1.4, 1.4);
        strek(c, 4.6, M);
        strek(c, 1.8, '#c98f4e');
        c.beginPath();
        c.moveTo(-7.5, -4);
        c.lineTo(-6.5, 9);
        c.lineTo(5, 9);
        c.lineTo(6, -4);
        c.closePath();
        c.fillStyle = '#e39a1c';
        c.fill();
        strek(c, 1.8, M);
        c.beginPath();
        for (const [x, y, q] of [
            [-5, -5, 3.4],
            [0, -7, 4],
            [4.4, -5, 3],
        ]) {
            c.moveTo(x + q, y);
            c.arc(x, y, q, 0, 7);
        }
        strek(c, 3, M);
        c.fillStyle = '#fffdf6';
        c.fill();
    } else if (v === 'jern') {
        for (const [x, y] of [
            [-4.8, 5],
            [4.8, 5],
            [0, -2.5],
        ]) {
            c.beginPath();
            c.moveTo(x - 5.4, y + 3.6);
            c.lineTo(x - 3.4, y - 3.4);
            c.lineTo(x + 3.4, y - 3.4);
            c.lineTo(x + 5.4, y + 3.6);
            c.closePath();
            c.fillStyle = '#8796a3';
            c.fill();
            strek(c, 1.6, M);
            c.beginPath();
            c.moveTo(x - 2.4, y - 1.4);
            c.lineTo(x + 1.6, y - 1.4);
            strek(c, 1.4, '#dbe4ea');
        }
    } else {
        c.rotate(0.7);
        c.beginPath();
        c.moveTo(0, -6);
        c.lineTo(0, 10);
        strek(c, 5, M);
        strek(c, 2.4, '#c98f4e');
        c.beginPath();
        c.moveTo(-1, -9);
        c.lineTo(3, -9);
        c.quadraticCurveTo(9, -9.5, 9.5, -12);
        c.quadraticCurveTo(12, -5, 9.5, 1);
        c.quadraticCurveTo(8, -3, 3, -3.5);
        c.lineTo(-1, -3.5);
        c.closePath();
        c.fillStyle = '#aebac4';
        c.fill();
        strek(c, 1.8, M);
    }
    c.restore();
}

/** To torsk uten hode, bundet sammen i halen og tørket. */
function toerrfisk(c: C, r: number) {
    c.save();
    c.scale(r / 10, r / 10);
    for (const s of [-1, 1]) {
        c.save();
        c.translate(0, -8);
        c.rotate(s * -0.34);
        c.beginPath();
        c.moveTo(-1.4, 0);
        c.lineTo(-3.6, -3);
        c.lineTo(3.6, -3);
        c.lineTo(1.4, 0);
        c.quadraticCurveTo(5.6, 8, 3.6, 18);
        c.lineTo(-3.6, 18);
        c.quadraticCurveTo(-5.6, 8, -1.4, 0);
        c.closePath();
        c.fillStyle = s < 0 ? '#e9cf93' : '#dbb974';
        c.fill();
        strek(c, 1.8, '#2a2833');
        c.beginPath();
        c.moveTo(0, 3);
        c.lineTo(0, 15);
        strek(c, 1.1, '#9a7434');
        c.restore();
    }
    c.beginPath();
    c.moveTo(-3, -8);
    c.lineTo(3, -8);
    strek(c, 3, '#a8412a');
    c.restore();
}

/** Tegner varen midt på (0, 0). `r` er omtrent halve bredden. */
export function tegnSildvare(c: C, v: SildVare, r: number) {
    c.lineCap = c.lineJoin = 'round';
    if (v === 'sild') return tegnVare(c, 'fisk', r);
    if (v === 'torrfisk') return toerrfisk(c, r);
    if (v === 'salt' || v === 'korn' || v === 'ull' || v === 'klede') return tegnVare(c, v, r);
    if (v === 'ol' || v === 'jern' || v === 'redskap') return nyeVarer(c, v, r);
    if (v === 'tonner') return toenne(c, 0, 0, r);
    if (v === 'saltsild') {
        // Silda stikker opp av tønna
        c.save();
        c.translate(r * 0.1, -r * 0.55);
        c.rotate(-1.1);
        tegnVare(c, 'fisk', r * 0.75);
        c.restore();
        return toenne(c, 0, r * 0.22, r * 0.86);
    }
    c.save();
    c.scale(r / 10, r / 10);
    for (const [x, y] of [
        [-4.6, 4],
        [4.6, 4],
        [0, -4],
    ]) {
        c.beginPath();
        c.arc(x, y, 4.7, 0, 7);
        c.fillStyle = '#d9a766';
        c.fill();
        strek(c, 1.8, '#5a3516');
        c.beginPath();
        c.arc(x, y, 2, 0, 7);
        strek(c, 0.9, '#8a5a2c');
    }
    c.restore();
}

// --- Byggene ---------------------------------------------------------------------------
// Tegnes rundt (0, 0) midt på tomta, omtrent 60 enheter brede. Skaleres opp i bykartet.

const TEGL = '#a8412a';
const TRE = '#8c6b35';

const stabel = (c: C, x: number, y: number, n: number) => {
    for (let rad = n; rad > 0; rad--)
        for (let i = 0; i < rad; i++) {
            const [a, b] = [x + (i - (rad - 1) / 2) * 4.2, y - (n - rad) * 3.6];
            c.beginPath();
            c.arc(a, b, 2.1, 0, 7);
            c.fillStyle = '#d9a766';
            c.fill();
            strek(c, 0.7, '#5a3516');
        }
};

const BYGGTEGN: Record<Byggslag, (c: C, trinn?: number) => void> = {
    hogst: (c) => {
        const r = tilfeldig(4);
        for (const [x, y, s] of [
            [-26, -4, 1.1],
            [-17, -8, 1.25],
            [22, -7, 1.2],
            [28, 0, 1],
        ])
            tre(c, x, y, s, x < 0, r);
        hus(c, -9, 3, 10, 9, TRE, 13);
        stabel(c, -18, 13, 4);
        for (const [x, y] of [
            [7, 12],
            [16, 9],
            [24, 13],
        ]) {
            c.beginPath();
            c.ellipse(x, y, 2.6, 1.5, 0, 0, 7);
            c.fillStyle = '#e4bd82';
            c.fill();
            strek(c, 0.8);
        }
        // Øksa i stubben
        c.beginPath();
        c.moveTo(16, 8.5);
        c.lineTo(21, 1.5);
        strek(c, 1.4, '#7a4c22');
        c.beginPath();
        c.moveTo(15, 9);
        c.lineTo(18.6, 7.8);
        c.lineTo(16, 5.4);
        c.closePath();
        c.fillStyle = '#c9d2d6';
        c.fill();
        strek(c, 0.7);
    },
    saltverk: (c) => {
        hus(c, -26, 5, 15, 12, TRE, 29);
        c.beginPath();
        c.rect(-4, -21, 5, 9);
        c.rect(9, -21, 5, 9);
        c.fillStyle = '#b9876a';
        c.fill();
        strek(c, 0.9);
        // Ilden under pannene
        for (const x of [-5, 5, 14]) {
            c.beginPath();
            c.arc(x, 3.5, 3, Math.PI, 0);
            c.closePath();
            c.fillStyle = '#f08a24';
            c.fill();
            strek(c, 0.8);
        }
        for (const [x, y, b] of [
            [23, 13, 6.5],
            [14, 14, 5],
        ]) {
            c.beginPath();
            c.moveTo(x - b, y);
            c.quadraticCurveTo(x - 1, y - b * 1.9, x + b, y);
            c.closePath();
            c.fillStyle = '#ffffff';
            c.fill();
            strek(c, 0.9);
        }
        stabel(c, -20, 14, 3);
    },
    bokker: (c) => {
        hus(c, -20, 4, 14, 12, TEGL, 24);
        c.fillStyle = '#4a2c14';
        c.fillRect(-2, -5, 16, 9);
        toenne(c, 6, 0.5, 4);
        for (const [x, y] of [
            [-17, 11],
            [-9, 12],
            [24, 9],
        ])
            toenne(c, x, y, 5);
        toenne(c, -13, 5, 4.4);
        for (let i = 0; i < 4; i++) {
            c.beginPath();
            c.rect(5, 8 + i * 1.8, 13, 1.6);
            c.fillStyle = i % 2 ? '#d9a766' : '#c4904e';
            c.fill();
            strek(c, 0.5);
        }
    },
    fiske: (c) => {
        hus(c, -27, 1, 9, 8, TRE, 9);
        hus(c, -4, -2, 9, 8, '#6f8a94', 9);
        // Garn til tørk
        c.beginPath();
        c.moveTo(17, 5);
        c.lineTo(17, -8);
        c.moveTo(30, 6);
        c.lineTo(30, -7);
        strek(c, 1.4, '#6b431c');
        c.beginPath();
        c.moveTo(17, -7);
        c.quadraticCurveTo(24, -2, 30, -6);
        c.lineTo(29, 4);
        c.quadraticCurveTo(23, 7, 18, 3);
        c.closePath();
        c.fillStyle = 'rgba(70,80,70,.35)';
        c.fill();
        strek(c, 0.8, '#3f4a40');
        // Båter på stranda
        for (const [x, y, f] of [
            [-13, 13, '#c98f4e'],
            [12, 15, '#a8412a'],
        ] as const) {
            c.beginPath();
            c.moveTo(x - 11, y - 4);
            c.quadraticCurveTo(x, y - 1, x + 12, y - 5);
            c.quadraticCurveTo(x + 7, y + 3, x - 1, y + 3);
            c.quadraticCurveTo(x - 9, y + 3, x - 11, y - 4);
            c.closePath();
            c.fillStyle = f;
            c.fill();
            strek(c, 1);
            c.beginPath();
            c.moveTo(x - 7, y - 1);
            c.quadraticCurveTo(x, y + 1, x + 8, y - 2);
            strek(c, 0.7, 'rgba(56,30,10,.6)');
        }
    },
    salteri: (c) => {
        // Et langt telt med åpen side og bord under
        for (const x of [-26, -9, 9, 26]) {
            c.beginPath();
            c.moveTo(x, 6);
            c.lineTo(x, -9);
            strek(c, 1.5, '#6b431c');
        }
        c.beginPath();
        c.rect(-23, -1, 46, 4);
        c.fillStyle = '#d9a766';
        c.fill();
        strek(c, 0.9);
        for (const x of [-17, -6, 5, 16]) {
            c.save();
            c.translate(x, -2.5);
            tegnVare(c, 'fisk', 3.4);
            c.restore();
        }
        c.beginPath();
        c.moveTo(-30, -8);
        c.lineTo(-22, -20);
        c.lineTo(24, -20);
        c.lineTo(31, -8);
        c.closePath();
        c.fillStyle = '#fbf1d6';
        c.fill();
        c.save();
        c.clip();
        c.fillStyle = '#b3301e';
        for (let i = 0; i < 4; i++) c.fillRect(-26 + i * 15, -22, 7, 15);
        c.fillStyle = 'rgba(56,30,10,.16)';
        c.fillRect(-32, -11, 66, 4);
        c.restore();
        strek(c, 1.1);
        for (const [x, y] of [
            [-23, 12],
            [-14, 13.5],
            [15, 13],
            [24, 12],
        ])
            toenne(c, x, y, 4.8);
        c.beginPath();
        c.moveTo(-6, 13);
        c.quadraticCurveTo(0, 2, 6, 13);
        c.closePath();
        c.fillStyle = '#fff';
        c.fill();
        strek(c, 0.9);
    },
    korngard: (c) => {
        const r = tilfeldig(9);
        for (let i = 0; i < 5; i++) {
            c.beginPath();
            c.moveTo(-32 + i * 2, 1 + i * 3);
            c.lineTo(32 - i * 1.5, 1 + i * 3);
            strek(c, 2.6, i % 2 ? '#d9a02c' : '#efc04a');
        }
        for (let i = 0; i < 46; i++) {
            const [x, y] = [-29 + r() * 58, 3 + r() * 11];
            c.beginPath();
            c.moveTo(x, y);
            c.lineTo(x + 0.8, y - 4.5);
            strek(c, 1, r() > 0.5 ? '#a86f14' : '#fbe08a');
        }
        hus(c, -25, 0, 13, 12, TEGL, 20);
        // Kornband på rekke
        for (const x of [16, 23, 30]) {
            c.beginPath();
            c.moveTo(x - 3.4, 5);
            c.lineTo(x, -7);
            c.lineTo(x + 3.4, 5);
            c.closePath();
            c.fillStyle = '#f2c14e';
            c.fill();
            strek(c, 0.9);
        }
    },
    gruve: (c) => {
        const berg = new Path2D('M-31 8L-22 -9L-14 -14L-7 -25L3 -19L11 -11L17 8Z');
        c.fillStyle = '#a99f8c';
        c.fill(berg);
        c.save();
        c.clip(berg);
        c.beginPath();
        c.moveTo(-7, -25);
        c.lineTo(0, -6);
        c.lineTo(-2, 9);
        c.lineTo(20, 9);
        c.lineTo(20, -25);
        c.fillStyle = 'rgba(56,40,24,.32)';
        c.fill();
        c.restore();
        strek2(c, berg, 1.1, SEPIA);
        c.beginPath();
        c.moveTo(-15, 8);
        c.lineTo(-13, -5);
        c.lineTo(-3, -5);
        c.lineTo(-1, 8);
        c.closePath();
        c.fillStyle = '#231408';
        c.fill();
        strek(c, 2.4, '#8c6b35');
        // Vogna med malm på skinner
        c.beginPath();
        c.moveTo(-10, 13.5);
        c.lineTo(31, 13.5);
        strek(c, 1.4, '#6b431c');
        for (const [x, y, q] of [
            [14, 2, 3.6],
            [20, 0.5, 4],
            [26, 2.4, 3.4],
        ]) {
            c.beginPath();
            c.arc(x, y, q, 0, 7);
            c.fillStyle = '#76838f';
            c.fill();
            strek(c, 0.9);
        }
        c.beginPath();
        c.moveTo(8, 2.5);
        c.lineTo(31, 2.5);
        c.lineTo(28, 10.5);
        c.lineTo(11, 10.5);
        c.closePath();
        c.fillStyle = '#8c5a2b';
        c.fill();
        strek(c, 1);
        for (const x of [14.5, 25]) {
            c.beginPath();
            c.arc(x, 11.5, 2.6, 0, 7);
            c.fillStyle = '#4a4650';
            c.fill();
            strek(c, 0.8);
        }
    },
    bryggeri: (c) => {
        hus(c, -28, 5, 13, 13, TEGL, 22);
        c.beginPath();
        c.rect(-3, -21, 5, 9);
        c.fillStyle = '#b9876a';
        c.fill();
        strek(c, 0.9);
        // Kobberkjelen over ilden
        c.beginPath();
        c.arc(18, 10, 4, Math.PI, 0);
        c.closePath();
        c.fillStyle = '#f08a24';
        c.fill();
        c.beginPath();
        c.moveTo(8, -5);
        c.quadraticCurveTo(7, 7, 18, 7);
        c.quadraticCurveTo(29, 7, 28, -5);
        c.closePath();
        c.fillStyle = '#c8733a';
        c.fill();
        strek(c, 1.1);
        c.beginPath();
        c.ellipse(18, -5, 10.5, 3, 0, 0, 7);
        c.fillStyle = '#fbe9b0';
        c.fill();
        strek(c, 1);
        for (const [x, y] of [
            [-23, 12],
            [-13, 13],
        ])
            toenne(c, x, y, 4.8);
    },
    smie: (c) => {
        hus(c, -27, 5, 14, 12, '#5d5a66', 26);
        c.beginPath();
        c.rect(-1, -21, 7, 10);
        c.fillStyle = '#8c4a34';
        c.fill();
        strek(c, 0.9);
        c.fillStyle = '#3a1d0c';
        c.fillRect(-9, -4, 17, 9);
        c.beginPath();
        c.ellipse(-0.5, 4.5, 6, 4.5, 0, Math.PI, 0);
        c.fillStyle = '#f5a02c';
        c.fill();
        c.beginPath();
        c.ellipse(-0.5, 4.5, 3, 2.6, 0, Math.PI, 0);
        c.fillStyle = '#ffe07a';
        c.fill();
        // Ambolten
        c.beginPath();
        c.rect(19, 9, 6, 5);
        c.fillStyle = '#8c5a2b';
        c.fill();
        strek(c, 0.9);
        c.beginPath();
        c.moveTo(12, 3);
        c.lineTo(30, 3);
        c.lineTo(28, 6.5);
        c.lineTo(24.5, 9);
        c.lineTo(19.5, 9);
        c.closePath();
        c.fillStyle = '#76838f';
        c.fill();
        strek(c, 1);
        stabel(c, -21, 14, 3);
    },
    // Sjøbod og hjell med fisk til tørk
    torrfisk: (c) => {
        hus(c, -30, 7, 13, 15, '#8c3a22', 14);
        c.beginPath();
        c.rect(-26, -3, 6, 10);
        c.fillStyle = '#4a2c14';
        c.fill();
        for (const x of [2, 17, 31]) {
            c.beginPath();
            c.moveTo(x - 4, 11);
            c.lineTo(x + 1, -16);
            c.moveTo(x + 5, 11);
            c.lineTo(x - 1, -16);
            strek(c, 1.7, '#7a4c22');
        }
        for (const y of [-13, -1]) {
            c.beginPath();
            c.moveTo(-1, y);
            c.lineTo(34, y);
            strek(c, 1.6, '#6b431c');
            for (let x = 4; x < 33; x += 5.6) {
                c.save();
                c.translate(x, y + 4.4);
                toerrfisk(c, 4.3);
                c.restore();
            }
        }
        toenne(c, -9, 12, 4.4);
    },
    sauegard: (c) => {
        c.beginPath();
        c.ellipse(4, 4, 33, 12, 0, 0, 7);
        c.fillStyle = '#9fb56a';
        c.fill();
        strek(c, 0.9, 'rgba(56,80,30,.7)');
        hus(c, -30, -1, 11, 10, TRE, 15);
        for (const [x, y, s] of [
            [8, -3, 1],
            [23, 1, -1],
            [-6, 9, 1],
            [14, 11, 1],
        ]) {
            c.save();
            c.translate(x, y);
            c.scale(s, 1);
            c.beginPath();
            for (const b of [-3, 3]) {
                c.moveTo(b, 2);
                c.lineTo(b, 6.4);
            }
            strek(c, 1.5, '#3a2a1c');
            c.beginPath();
            for (const [a, b, q] of [
                [-4, 0, 3.4],
                [0, -2, 3.8],
                [4, 0, 3.3],
                [0, 1.6, 3.6],
            ]) {
                c.moveTo(a + q, b);
                c.arc(a, b, q, 0, 7);
            }
            strek(c, 1.8);
            c.fillStyle = '#fffdf6';
            c.fill();
            c.beginPath();
            c.ellipse(8.4, -1.6, 2.7, 2, 0.5, 0, 7);
            c.fillStyle = '#4a3a30';
            c.fill();
            c.restore();
        }
        c.beginPath();
        for (let x = -28; x <= 34; x += 8.8) {
            c.moveTo(x, 11);
            c.lineTo(x, 18);
        }
        c.moveTo(-30, 14);
        c.lineTo(36, 14);
        strek(c, 1.5, '#7a4c22');
    },
    // Klede i sterke farger henger til tørk ved siden av huset
    veveri: (c) => {
        hus(c, -29, 6, 14, 15, TEGL, 18);
        c.beginPath();
        c.rect(-10, -4, 11, 8);
        c.fillStyle = '#fbf1d6';
        c.fill();
        strek(c, 0.9);
        c.beginPath();
        for (let x = -8; x < 1; x += 2) {
            c.moveTo(x, -4);
            c.lineTo(x, 4);
        }
        strek(c, 0.5);
        for (const x of [8, 33]) {
            c.beginPath();
            c.moveTo(x, 13);
            c.lineTo(x, -15);
            strek(c, 1.8, '#6b431c');
        }
        ['#b3301e', '#1f5fa8', '#d99a1c'].forEach((f, i) => {
            const x = 9.4 + i * 7.8;
            c.beginPath();
            c.moveTo(x, -14);
            c.lineTo(x + 7, -14);
            c.quadraticCurveTo(x + 8.4, -2, x + 6.6, 9 - i * 2);
            c.quadraticCurveTo(x + 3, 11 - i * 2, x + 0.4, 9 - i * 2);
            c.closePath();
            c.fillStyle = f;
            c.fill();
            strek(c, 0.9);
            c.beginPath();
            c.moveTo(x + 3.4, -12);
            c.lineTo(x + 3.2, 6 - i * 2);
            strek(c, 0.9, 'rgba(255,255,255,.35)');
        });
        c.beginPath();
        c.moveTo(6, -14.5);
        c.lineTo(35, -14.5);
        strek(c, 1.6, '#6b431c');
    },
    // Smale trehus side om side, slik de står på Bryggen
    kontor: (c) => {
        ['#a8412a', '#d99a2c', '#8c3a22', '#efe0b8'].forEach((f, i) => {
            const x = -31 + i * 15.6;
            const topp = i % 2 ? -23 : -20;
            c.beginPath();
            c.moveTo(x, 11);
            c.lineTo(x, -9);
            c.lineTo(x + 7.6, topp);
            c.lineTo(x + 15.2, -9);
            c.lineTo(x + 15.2, 11);
            c.closePath();
            c.fillStyle = f;
            c.fill();
            strek(c, 1.1);
            c.beginPath();
            for (let y = -7; y < 11; y += 3.4) {
                c.moveTo(x + 1, y);
                c.lineTo(x + 14.2, y);
            }
            strek(c, 0.45, 'rgba(56,24,10,.45)');
            c.beginPath();
            c.moveTo(x - 1, -8);
            c.lineTo(x + 7.6, topp - 1);
            c.lineTo(x + 16.2, -8);
            strek(c, 2, '#5a3516');
            for (const [a, b] of [
                [3, -5],
                [8.8, -5],
            ]) {
                c.beginPath();
                c.rect(x + a, b, 3.6, 4.6);
                c.fillStyle = '#fbf1d6';
                c.fill();
                strek(c, 0.7);
            }
            c.beginPath();
            c.rect(x + 5, 3, 5.4, 8);
            c.fillStyle = '#3a1d0c';
            c.fill();
        });
        // Skjoldet i hvitt og rødt
        c.beginPath();
        c.moveTo(-6, -16);
        c.lineTo(6, -16);
        c.lineTo(6, -9);
        c.quadraticCurveTo(5, -4, 0, -2);
        c.quadraticCurveTo(-5, -4, -6, -9);
        c.closePath();
        c.fillStyle = '#fffdf6';
        c.fill();
        c.save();
        c.clip();
        c.fillStyle = '#b3301e';
        c.fillRect(-7, -9, 14, 9);
        c.restore();
        strek(c, 1.1);
    },
    // En kogge på beddingen, halvferdig, med planker og en kran
    verft: (c) => {
        hus(c, -35, 6, 11, 11, '#8c6b35', 12);
        c.beginPath();
        c.moveTo(-14, 12);
        c.lineTo(34, 12);
        c.moveTo(-8, 12);
        c.lineTo(-5, 6);
        c.moveTo(8, 12);
        c.lineTo(8, 7);
        c.moveTo(24, 12);
        c.lineTo(22, 6);
        strek(c, 2.4, '#6b431c');
        // Spantene stikker opp der bordene mangler
        c.beginPath();
        for (let i = 0; i < 6; i++) {
            c.moveTo(-3 + i * 5, 4);
            c.quadraticCurveTo(-5 + i * 5.2, -4, -4 + i * 5.6, -12);
        }
        strek(c, 2.6);
        strek(c, 1.3, '#d9a765');
        const skrog = new Path2D(
            'M-14,-8 L-12,-2 L26,-2 Q31,-5 34,-11 Q34,2 23,7 L-3,7 Q-12,5 -14,-8 Z'
        );
        c.fillStyle = '#c98f4e';
        c.fill(skrog);
        c.save();
        c.clip(skrog);
        c.beginPath();
        for (const y of [0.6, 3.6]) {
            c.moveTo(-15, y - 2);
            c.quadraticCurveTo(8, y + 2, 34, y - 4);
        }
        strek(c, 0.8, 'rgba(40,18,4,.75)');
        c.restore();
        c.strokeStyle = SEPIA;
        c.lineWidth = 1.3;
        c.stroke(skrog);
        // Masta med seilet på plass
        c.beginPath();
        c.moveTo(9, -3);
        c.lineTo(9, -34);
        strek(c, 2.8);
        strek(c, 1.4, '#c98f4e');
        c.beginPath();
        c.moveTo(-2, -29);
        c.quadraticCurveTo(10, -32, 21, -29);
        c.quadraticCurveTo(26, -20, 20, -12);
        c.quadraticCurveTo(9, -9, -1, -12);
        c.quadraticCurveTo(5, -20, -2, -29);
        c.closePath();
        c.fillStyle = '#fbf1d6';
        c.fill();
        c.save();
        c.clip();
        c.fillStyle = '#b3301e';
        c.fillRect(-4, -20, 32, 12);
        c.restore();
        strek(c, 1.1);
        for (let i = 0; i < 3; i++) {
            c.beginPath();
            c.rect(-37 + i, 9 - i * 2.6, 17, 2.4);
            c.fillStyle = i % 2 ? '#e0b377' : '#c98f4e';
            c.fill();
            strek(c, 0.8);
        }
    },
    // Vokser for hvert trinn: først skipet med stillas, så ett tårn, til slutt begge spirene
    katedral: (c, trinn = 3) => {
        const s = (x: number, y: number, b: number, h: number, f: string) => {
            c.beginPath();
            c.rect(x, y - h, b, h);
            c.fillStyle = f;
            c.fill();
            strek(c, 1.1);
        };
        const G = '#3f7a68';
        s(-7, 11, 40, 21, '#c4573a');
        c.beginPath();
        c.moveTo(-9, -10);
        c.lineTo(-2, -24);
        c.lineTo(31, -24);
        c.lineTo(35, -10);
        c.closePath();
        c.fillStyle = trinn > 1 ? G : '#a9834e';
        c.fill();
        strek(c, 1.1);
        for (let i = 0; i < 4; i++) {
            const x = -2 + i * 9;
            c.beginPath();
            c.moveTo(x, 6);
            c.lineTo(x, -3);
            c.quadraticCurveTo(x + 0.4, -6.5, x + 2.5, -8);
            c.quadraticCurveTo(x + 4.6, -6.5, x + 5, -3);
            c.lineTo(x + 5, 6);
            c.closePath();
            c.fillStyle = ['#3e6f8c', '#d8a531', '#a8412a', '#3e6f8c'][i];
            c.fill();
            strek(c, 0.9);
        }
        if (trinn > 2) taarn(c, -13, 9, 9, 33, 19, G);
        if (trinn > 1) taarn(c, -29, 11, 11, 35, 19, G);
        else {
            s(-29, 11, 11, 20, '#c4573a');
            c.beginPath();
            for (const x of [-32, -24, -16]) {
                c.moveTo(x, 12);
                c.lineTo(x, -22);
            }
            for (const y of [2, -8, -18]) {
                c.moveTo(-34, y);
                c.lineTo(-14, y);
            }
            strek(c, 1.4, '#7a4c22');
        }
        s(-18, 11, 12, 19, '#cf6446');
        c.beginPath();
        c.arc(-12, -2, 3.4, 0, 7);
        c.fillStyle = '#f2c14e';
        c.fill();
        strek(c, 1);
        c.beginPath();
        c.moveTo(-15, 11);
        c.lineTo(-15, 7);
        c.arc(-12, 7, 3, Math.PI, 0);
        c.lineTo(-9, 11);
        c.fillStyle = '#3a1d0c';
        c.fill();
    },
    raadhus: (c) => {
        const G = '#3f7a68';
        hus(c, -31, 9, 10, 15, TEGL, 5);
        hus(c, 18, 9, 9, 15, TEGL, 4);
        // Den høye forsiden med takker, slik de bygde i Hansabyene
        c.beginPath();
        c.moveTo(-15, 10);
        c.lineTo(-15, -13);
        for (const [x, y] of [
            [-15, -17],
            [-9, -17],
            [-9, -23],
            [-3, -23],
            [-3, -28],
            [4, -28],
            [4, -23],
            [10, -23],
            [10, -17],
            [16, -17],
        ])
            c.lineTo(x, y);
        c.lineTo(16, 10);
        c.closePath();
        c.fillStyle = '#c4573a';
        c.fill();
        c.save();
        c.clip();
        c.fillStyle = 'rgba(56,24,10,.22)';
        c.fillRect(8, -30, 10, 42);
        c.restore();
        strek(c, 1.2);
        for (const x of [-11, -2.5, 6]) {
            for (const y of [-6, -15]) {
                c.beginPath();
                c.rect(x, y, 5, 6);
                c.fillStyle = '#fbf1d6';
                c.fill();
                strek(c, 0.8);
            }
        }
        for (const x of [-11, -2.5, 6]) {
            c.beginPath();
            c.moveTo(x, 10);
            c.lineTo(x, 5);
            c.arc(x + 2.5, 5, 2.5, Math.PI, 0);
            c.lineTo(x + 5, 10);
            c.fillStyle = '#4a2414';
            c.fill();
        }
        taarn(c, -20, 10, 6, 31, 12, G);
        taarn(c, 15, 10, 6, 31, 12, G);
        c.beginPath();
        c.arc(0.5, -21, 2.6, 0, 7);
        c.fillStyle = '#f2c14e';
        c.fill();
        strek(c, 0.8);
    },
    lager: (c) => {
        hus(c, -20, 11, 20, 20, TEGL, 20);
        c.fillStyle = '#4a2c14';
        c.fillRect(-13, -3, 6, 5);
        c.fillRect(-13, -14, 6, 5);
        // Bjelken som heiser varene opp
        c.beginPath();
        c.moveTo(-10, -19);
        c.lineTo(-25, -19);
        strek(c, 1.6, '#6b431c');
        c.beginPath();
        c.moveTo(-24, -19);
        c.lineTo(-24, -4);
        strek(c, 0.7);
        toenne(c, -24, -1, 3.6);
        toenne(c, 24, 13, 4.6);
        toenne(c, -26, 13, 4.6);
    },
};

/** Bygget med en mørk strek rundt. `px` er skjermpiksler per enhet i bykartet. */
export function tegnBygg(c: C, slag: Byggslag, px: number, k = 2.9, trinn = 3) {
    bilde(
        c,
        `bygg-${slag}-${k}${slag === 'katedral' ? trinn : ''}`,
        (slag === 'katedral' ? 52 : 36) * k,
        px,
        (g) => {
            g.scale(k, k);
            BYGGTEGN[slag](g, trinn);
            medKant(g, px);
        }
    );
}

// --- Bykartene ---------------------------------------------------------------------------

/** Midten av tomtene. De siste åpner når byen vokser. */
export const TOMTPLASS: [number, number][] = [
    [560, 335],
    [830, 335],
    [560, 555],
    [830, 555],
    [1100, 335],
    [1100, 555],
];
export const KAI = { x: 830, y: 735 };

type Vann = 'elv' | 'strand' | null;
const VANN: Record<string, Vann> = {
    lubeck: 'elv',
    hamburg: 'elv',
    skanor: 'strand',
    stralsund: 'elv',
    kampen: 'elv',
    danzig: 'elv',
    visby: 'strand',
    stockholm: 'elv',
    bergen: 'elv',
    brugge: 'elv',
    london: 'elv',
    luneburg: null,
};

/** Der kirken eller borgen står i bykartet. Den tegnes for seg, for den er den samme som på det store kartet. */
export const MERKE = { x: 830, y: 178, st: 2.15 };

/** Bakken, gatene, havna og husene rundt tomtene. Males én gang for hver by. */
export function malBykart(
    c: C,
    id: string,
    antall: number,
    u: { x0: number; y0: number; x1: number; y1: number }
) {
    const r = tilfeldig(id.length * 31 + id.charCodeAt(1));
    const strand = VANN[id] === 'strand';
    const [b, h] = [u.x1 - u.x0, u.y1 - u.y0];
    // Gress eller sand, med myke flekker
    const g = document.createElement('canvas');
    g.width = Math.ceil(b / 8);
    g.height = Math.ceil(h / 8);
    const gc = g.getContext('2d')!;
    const d = gc.createImageData(g.width, g.height);
    const [lys, mork] = strand
        ? [
              [240, 222, 172],
              [206, 196, 132],
          ]
        : [
              [226, 212, 158],
              [176, 184, 118],
          ];
    for (let j = 0; j < g.height; j++)
        for (let i = 0; i < g.width; i++) {
            const n = stoy(i / 13 + id.length * 9, j / 13) * 0.7 + stoy(i / 4, j / 4) * 0.3;
            d.data.set(
                [0, 1, 2].map((k) => lys[k] + (mork[k] - lys[k]) * n).concat(255),
                (j * g.width + i) * 4
            );
        }
    gc.putImageData(d, 0, 0);
    c.imageSmoothingQuality = 'high';
    c.drawImage(g, u.x0, u.y0, b, h);
    c.lineJoin = c.lineCap = 'round';

    // Gatene
    const gate = (p: [number, number][], bred: number) => {
        for (const [w, f] of [
            [bred + 7, 'rgba(96,62,26,.45)'],
            [bred, '#dcc08c'],
            [bred - 12, '#e6cf9f'],
        ] as const) {
            c.beginPath();
            p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
            strek(c, w, f);
        }
    };
    const vann = VANN[id] ? 712 : u.y1 + 80;
    const ned = VANN[id] ? 730 : u.y1 + 40;
    gate(
        [
            [u.x0 - 40, 470],
            [420, 446],
            [1260, 446],
            [u.x1 + 40, 415],
        ],
        38
    );
    gate(
        [
            [695, 225],
            [695, ned],
        ],
        34
    );
    if (antall > 4)
        gate(
            [
                [965, 225],
                [965, 660],
                [700, 668],
            ],
            30
        );

    // Hav eller elv nederst
    if (VANN[id]) {
        const kant = new Path2D();
        kant.moveTo(u.x0 - 20, u.y1 + 20);
        for (let x = u.x0 - 20; x <= u.x1 + 20; x += 40)
            kant.lineTo(x, vann + Math.sin(x / 130) * (strand ? 14 : 5) + (strand ? 0 : 4));
        kant.lineTo(u.x1 + 20, u.y1 + 20);
        kant.closePath();
        if (strand) strek2(c, kant, 74, 'rgba(250,236,192,.8)');
        const v = c.createLinearGradient(0, vann, 0, u.y1);
        v.addColorStop(0, '#8fbcb0');
        v.addColorStop(1, '#4f8086');
        c.fillStyle = v;
        c.fill(kant);
        c.save();
        c.clip(kant);
        for (const [w, a] of [
            [70, 0.16],
            [44, 0.24],
            [22, 0.34],
        ])
            strek2(c, kant, w, `rgba(232,244,224,${a})`);
        for (let i = 0; i < 90; i++) {
            const x = u.x0 + r() * b;
            const y = vann + 36 + r() * (u.y1 - vann);
            c.beginPath();
            c.moveTo(x - 11, y);
            c.quadraticCurveTo(x - 5, y - 5, x, y);
            c.quadraticCurveTo(x + 5, y - 5, x + 11, y);
            strek(c, 1.6, 'rgba(18,58,66,.4)');
        }
        c.restore();
        strek2(c, kant, 3, SEPIA);
        // Kai av tre, med påler
        const [k0, k1] = strand ? [640, 760] : [420, 1210];
        const kb = strand ? 92 : 40;
        c.fillStyle = 'rgba(16,40,44,.35)';
        c.fillRect(k0 + 5, vann - 6, k1 - k0, kb + 12);
        c.beginPath();
        c.rect(k0, vann - 12, k1 - k0, kb);
        c.fillStyle = '#c4955a';
        c.fill();
        strek(c, 3);
        c.beginPath();
        for (let x = k0 + 15; x < k1; x += 15) {
            c.moveTo(x, vann - 11);
            c.lineTo(x, vann - 13 + kb);
        }
        strek(c, 1.2, 'rgba(56,30,10,.5)');
        for (let x = k0 + 12; x <= k1; x += strand ? 48 : 86) {
            c.beginPath();
            c.rect(x - 5, vann + kb - 20, 10, 24);
            c.fillStyle = '#7a4c22';
            c.fill();
            strek(c, 2);
        }
    }

    // Tomtene: tråkket jord med stolper i hjørnene
    TOMTPLASS.slice(0, antall).forEach(([x, y]) => {
        c.save();
        c.translate(x, y);
        c.beginPath();
        c.roundRect(-108, -66, 216, 142, 22);
        c.fillStyle = 'rgba(120,78,34,.3)';
        c.fill();
        c.beginPath();
        c.roundRect(-102, -61, 204, 131, 18);
        c.fillStyle = '#d8b67c';
        c.fill();
        strek(c, 2, 'rgba(86,52,20,.55)');
        for (let i = 0; i < 26; i++) {
            c.beginPath();
            c.ellipse(-90 + r() * 180, -50 + r() * 110, 3 + r() * 5, 2, 0, 0, 7);
            c.fillStyle = r() > 0.5 ? 'rgba(110,70,28,.16)' : 'rgba(255,240,200,.28)';
            c.fill();
        }
        c.restore();
    });

    // Husene og trærne rundt. Alt sorteres nedover, så det nærmeste dekker det bak.
    const ting: { y: number; mal: () => void }[] = [];
    const tatt = (x: number, y: number) =>
        (Math.abs(x - 830) < 420 && y > 235 && y < 690) ||
        (y > 390 && y < 500) ||
        y > vann - 55 ||
        (Math.abs(x - 695) < 45 && y > 200);
    const tak = strand ? ['#fbf1d6', TRE, TRE] : [TEGL, '#8c3a22', TRE, '#b5702c'];
    const plass: [number, number][] = [];
    for (let i = 0; i < 420; i++) {
        const x = u.x0 + r() * b;
        const y = u.y0 + 40 + r() * h;
        const naer = Math.abs(x - 830) < 640 && y > 90 && y < 690;
        if (
            tatt(x + 20, y - 10) ||
            plass.some(([a, e]) => Math.abs(a - x) < 82 && Math.abs(e - y) < 60)
        )
            continue;
        if (Math.abs(x - 830) < 150 && y < 250) continue;
        plass.push([x, y]);
        const t = r();
        const s = 2.1 + r() * 0.35;
        if (naer && t < (strand ? 0.3 : 0.72)) {
            const f = tak[(r() * tak.length) | 0];
            const [hb, hh] = [11 + r() * 4, 9 + r() * 6];
            ting.push({
                y,
                mal: () => {
                    c.save();
                    c.translate(x - 22, y);
                    c.scale(s, s);
                    c.beginPath();
                    c.ellipse(13, 0.5, 17, 4, 0, 0, 7);
                    c.fillStyle = 'rgba(56,30,10,.25)';
                    c.fill();
                    hus(c, 0, 0, hb, hh, f, 11);
                    c.restore();
                },
            });
        } else if (t < 0.8 && !naer && !strand) {
            ting.push({
                y: y - 30,
                mal: () => {
                    c.save();
                    c.translate(x, y);
                    c.scale(2.4, 2.4);
                    aaker(c, 0, 0, r);
                    c.restore();
                },
            });
        } else
            for (let k = 0; k < 3; k++) {
                const [a, e] = [x + r() * 46 - 23, y + r() * 26 - 13];
                ting.push({ y: e, mal: () => tre(c, a, e, 2 + r() * 0.5, strand || r() < 0.3, r) });
            }
    }
    ting.sort((a, e) => a.y - e.y);
    for (const t of ting) t.mal();
}

/** En myk, ujevn flekk. Gir bykartet kanter som går over i det store kartet. */
export function malFlekk(farge = '#fff') {
    const l = document.createElement('canvas');
    [l.width, l.height] = [192, 108];
    const c = l.getContext('2d')!;
    const d = c.createImageData(192, 108);
    c.fillStyle = farge;
    c.fillRect(0, 0, 1, 1);
    const f = c.getImageData(0, 0, 1, 1).data;
    for (let j = 0; j < 108; j++)
        for (let i = 0; i < 192; i++) {
            const kant = Math.min(i / 192, 1 - i / 192, j / 108, 1 - j / 108) / 0.12;
            const n = stoy(i / 9, j / 9) * 0.55 + stoy(i / 3.5, j / 3.5) * 0.25;
            const a = Math.max(0, Math.min(1, kant * 1.75 - n));
            d.data.set([f[0], f[1], f[2], 255 * a * a * (3 - 2 * a)], (j * 192 + i) * 4);
        }
    c.putImageData(d, 0, 0);
    return l;
}

function strek2(c: C, p: Path2D, b: number, f: string) {
    c.strokeStyle = f;
    c.lineWidth = b;
    c.stroke(p);
}
