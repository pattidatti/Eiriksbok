// Tegningene til «Sild og salt»: varene, byggene og bykartene. Lyset kommer fra øverst til venstre.
import { nyttLerret } from './flate';
import natur from './kart/sild-natur.json';
import kart from './kart/sild.json';
import osterNatur from './kart/oster-natur.json';
import osterKart from './kart/oster.json';
import vestNatur from './kart/vest-natur.json';
import ostKart from './kart/ost.json';
import ostNatur from './kart/ost-natur.json';
import vestKart from './kart/vest.json';
import verdenKart from './kart/verden.json';
import verdenNatur from './kart/verden-natur.json';
import { hus, type Kartpynt, SEPIA, stoy, taarn, tilfeldig, tre } from './hansaKart';
import { bilde, medKant } from './hansaTegn';
import { type Byggslag, type SildVare } from './sild';
import { type DelId } from './sildDeler';
import { tegnVare } from './varer';
import { erSorvare, SORBYGG, tegnSorvare } from './verden/sorTegn';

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
    skilt: { x: 1190, y: 800, tittel: 'SILD OG SALT', under: 'Kapittel 1' },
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
        ['DANMARK', 330, 470, 22, -1.45, 6],
        ['SVERIGE', 780, 250, 36, -0.9, 14],
        ['NORGE', 370, 110, 32, -0.2, 12],
        ['DET TYSK-ROMERSKE RIKET', 800, 815, 26, -0.02, 6],
        ['POLEN', 1120, 760, 28, 0.02, 10],
        ['LITAUEN', 1400, 560, 32, -0.1, 12],
        ['Østersjøen', 930, 470, 28, -0.25, 3, true],
        ['Nordsjøen', 120, 330, 34, -0.06, 3, true],
    ],
    skilt: { x: 1330, y: 800, tittel: 'KORN OG IS', under: 'Kapittel 2' },
    kompass: { x: 130, y: 480 },
    sjoorm: { x: 1190, y: 420 },
    hval: { x: 90, y: 200 },
    sor: 0,
    luft: 1.45,
};
const VESTPYNT: Kartpynt = {
    natur: vestNatur,
    byer: vestKart.byer,
    navn: [
        ['ENGLAND', 175, 560, 24, -1.2, 7],
        ['SKOTTLAND', 175, 310, 20, -1.0, 4],
        ['NORGE', 850, 105, 28, -0.45, 9],
        ['SVERIGE', 1050, 215, 28, -1.1, 9],
        ['DANMARK', 740, 415, 19, -1.45, 4],
        ['DET TYSK-ROMERSKE RIKET', 830, 800, 24, -0.02, 6],
        ['POLEN', 1230, 690, 27, 0.02, 9],
        ['Nordsjøen', 410, 420, 36, -0.4, 4, true],
        ['Østersjøen', 1130, 445, 22, -0.3, 2, true],
    ],
    skilt: { x: 1340, y: 800, tittel: 'ULL OG TØRRFISK', under: 'Kapittel 3' },
    kompass: { x: 330, y: 200 },
    sjoorm: { x: 480, y: 250 },
    hval: { x: 330, y: 520 },
    sor: 60,
    luft: 1.45,
};
export const PYNT: Record<DelId, Kartpynt> = {
    sild: SILDPYNT,
    oster: OSTERPYNT,
    nord: VESTPYNT,
    konge: {
        ...VESTPYNT,
        skilt: { x: 1340, y: 800, tittel: 'BYENE MOT KONGEN', under: 'Kapittel 4' },
    },
    pels: {
        ...VESTPYNT,
        natur: ostNatur,
        byer: ostKart.byer,
        navn: [
            ['ENGLAND', 82, 560, 22, -1.2, 5],
            ['NORGE', 690, 150, 26, -0.45, 8],
            ['SVERIGE', 870, 300, 24, -1.1, 7],
            ['DANMARK', 588, 480, 17, -1.45, 3],
            ['DET TYSK-ROMERSKE RIKET', 700, 830, 22, -0.02, 6],
            ['POLEN', 1060, 720, 26, 0.02, 9],
            ['LITAUEN', 1300, 620, 28, -0.1, 10],
            ['FINLAND', 1190, 150, 24, -0.12, 9],
            ['Nordsjøen', 300, 470, 34, -0.4, 4, true],
            ['Østersjøen', 1010, 470, 20, -0.5, 2, true],
        ],
        skilt: { x: 1330, y: 800, tittel: 'PELS OG SJØRØVERE', under: 'Kapittel 5' },
        kompass: { x: 230, y: 230 },
        sjoorm: { x: 400, y: 330 },
        hval: { x: 230, y: 560 },
    },
    verden: {
        natur: verdenNatur,
        byer: verdenKart.byer,
        navn: [
            ['ENGLAND', 175, 1130, 34, -1.2, 9],
            ['SKOTTLAND', 170, 700, 30, -1.0, 7],
            ['NORGE', 1020, 300, 40, -0.5, 14],
            ['SVERIGE', 1390, 560, 38, -1.1, 14],
            ['DANMARK', 1060, 930, 24, -1.45, 6],
            ['DET TYSK-ROMERSKE RIKET', 1262, 1392, 34, -0.03, 9],
            ['FRANKRIKE', 470, 1690, 36, -0.08, 14],
            ['KASTILIA', -80, 2090, 28, -0.3, 7],
            ['ARAGÓN', 130, 1985, 22, -0.1, 4],
            ['UNGARN', 1800, 1700, 34, 0.02, 12],
            ['BYSANTS', 2280, 2110, 30, 0.1, 9],
            ['EGYPT', 2880, 2790, 26, 0, 9],
            ['AFRIKA', 300, 2560, 44, -0.04, 22],
            ['Atlanterhavet', -170, 1700, 44, -0.9, 5, true],
            ['Middelhavet', 1560, 2520, 54, 0.05, 12, true],
            ['Svartehavet', 2790, 1860, 32, -0.1, 4, true],
            ['POLEN', 1690, 1250, 38, 0.02, 14],
            ['LITAUEN', 2060, 980, 38, -0.1, 14],
            ['FINLAND', 2030, 260, 36, -0.12, 14],
            ['RUSSLAND', 2500, 640, 38, 0.05, 14],
            ['Nordsjøen', 610, 800, 58, -0.4, 6, true],
            ['Østersjøen', 1790, 800, 34, -0.9, 4, true],
            ['Norskehavet', 640, 200, 44, -0.3, 5, true],
        ],
        skilt: { x: 2420, y: 1330, tittel: 'DEN ÅPNE VERDENEN', under: 'Hansaens hav og land' },
        kompass: { x: 520, y: 560 },
        sjoorm: { x: 700, y: 330 },
        hval: { x: 480, y: 1010 },
        sor: -500,
        luft: 1.45,
        sno: 560,
        varmt: [1760, 2400],
        linjer: [
            [1900, 100],
            [1620, 900],
        ],
    },
};

/** Snø på land og, i nord, is på havet. Males én gang og legges over kartet når det er vinter. */
/** Havet øst for denne streken fryser om vinteren. */
export const IS_FRA: Record<DelId, number | null> = {
    sild: null,
    oster: 730,
    nord: 1045,
    konge: 1045,
    pels: 860,
    verden: 1650,
};
export const VINTERFELT = { x: -300, y: -150, b: 2200, h: 1200 };
/** Feltet vinteren dekker på et kart av denne størrelsen. */
export const vinterfelt = (bredde: number, hoyde: number) =>
    bredde > 2000 ? { x: -450, y: -350, b: bredde + 900, h: hoyde + 700 } : VINTERFELT;
export function malVinter(land: Path2D, isFra: number | null, F = VINTERFELT): HTMLCanvasElement {
    const k = Math.min(0.7, 1900 / F.b);
    // Store kart har flere flak og fnugg
    const mer = (F.b * F.h) / (VINTERFELT.b * VINTERFELT.h);
    const l = nyttLerret();
    l.width = F.b * k;
    l.height = F.h * k;
    const c = l.getContext('2d')!;
    c.setTransform(k, 0, 0, k, -F.x * k, -F.y * k);
    c.lineJoin = 'round';
    const r = tilfeldig(12);
    if (isFra !== null) {
        // Bare havet i øst fryser
        c.save();
        c.beginPath();
        // Svartehavet og Middelhavet fryser ikke
        c.rect(isFra, F.y, F.b, Math.min(F.h, 1500 - F.y));
        c.clip();
        for (const [b, a] of [
            [96, 0.16],
            [60, 0.22],
            [30, 0.4],
        ])
            strek2(c, land, b, `rgba(238,247,250,${a})`);
        // Isflak
        for (let i = 0; i < 900 * mer; i++) {
            const x = isFra + 14 + r() * (F.x + F.b - 100 - isFra);
            const y = F.y + 50 + r() * (F.h - 100);
            const [a, d] = [(x - F.x) * k, (y - F.y) * k];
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
        c.restore();
        // Isen begynner mykt i vest, ikke med en rett kant
        const mykt = c.createLinearGradient(isFra, 0, isFra + 90, 0);
        mykt.addColorStop(0, '#000');
        mykt.addColorStop(1, 'rgba(0,0,0,0)');
        c.globalCompositeOperation = 'destination-out';
        c.fillStyle = mykt;
        c.fillRect(isFra - 2, F.y, 92, F.h);
        c.globalCompositeOperation = 'source-over';
    }
    c.save();
    c.clip(land);
    c.fillStyle = 'rgba(250,252,253,.6)';
    c.fillRect(F.x, F.y, F.b, F.h);
    for (let i = 0; i < 1500 * mer; i++) {
        c.beginPath();
        const x = F.x + 50 + r() * (F.b - 100);
        c.ellipse(x, F.y + 50 + r() * (F.h - 100), 12 + r() * 34, 5 + r() * 12, 0, 0, 7);
        c.fillStyle = 'rgba(255,255,255,.13)';
        c.fill();
    }
    c.restore();
    if (F !== VINTERFELT) {
        // Snøen tar slutt et stykke nord for Middelhavet
        const mildt = c.createLinearGradient(0, F.y + F.h - 420, 0, F.y + F.h - 160);
        mildt.addColorStop(0, 'rgba(0,0,0,0)');
        mildt.addColorStop(1, '#000');
        c.globalCompositeOperation = 'destination-out';
        c.fillStyle = mildt;
        c.fillRect(F.x, F.y + F.h - 420, F.b, 420);
    }
    // På en telefon synes landet lenger ned enn snøen rekker, så den tynnes ut mot kanten
    const slutt = F.y + F.h;
    const ned = c.createLinearGradient(0, slutt - 120, 0, slutt);
    ned.addColorStop(0, 'rgba(0,0,0,0)');
    ned.addColorStop(1, '#000');
    c.globalCompositeOperation = 'destination-out';
    c.fillStyle = ned;
    c.fillRect(F.x, slutt - 120, F.b, 130);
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

/** To lys og en gul klump voks. */
function voks(c: C, r: number) {
    const M = '#2a2833';
    c.save();
    c.scale(r / 10, r / 10);
    for (const [x, h] of [
        [-4, 13],
        [3.4, 9.5],
    ]) {
        c.beginPath();
        c.rect(x - 2.5, 3 - h, 5, h + 2);
        c.fillStyle = '#fff3c4';
        c.fill();
        strek(c, 1.7, M);
        c.beginPath();
        c.moveTo(x, 2 - h);
        c.quadraticCurveTo(x - 3.6, -2.5 - h, x, -7 - h + 1.5);
        c.quadraticCurveTo(x + 3.6, -2.5 - h, x, 2 - h);
        c.fillStyle = '#ff9d1e';
        c.fill();
        strek(c, 1.2, M);
    }
    c.beginPath();
    c.moveTo(-10, 9.5);
    c.quadraticCurveTo(-10, 2.5, -5, 2.5);
    c.lineTo(5, 2.5);
    c.quadraticCurveTo(10, 2.5, 10, 9.5);
    c.closePath();
    c.fillStyle = '#f0b429';
    c.fill();
    strek(c, 1.8, M);
    c.beginPath();
    c.moveTo(-6.5, 6);
    c.lineTo(1, 6);
    strek(c, 1.4, '#ffe9a0');
    c.restore();
}

/** Planker i en stabel, et bunt blått lin og en drueklase. */
function verdensvarer(c: C, v: 'tommer' | 'lin' | 'vin', r: number) {
    const M = '#2a2833';
    c.save();
    c.scale(r / 10, r / 10);
    if (v === 'tommer') {
        for (const [y, x, f] of [
            [5.5, 0, '#d9a766'],
            [0, 1.2, '#e8c48c'],
            [-5.5, -0.6, '#cf9a56'],
        ] as const) {
            c.beginPath();
            c.moveTo(x - 10, y + 2.6);
            c.lineTo(x - 6.5, y - 2.4);
            c.lineTo(x + 10, y - 2.4);
            c.lineTo(x + 6.5, y + 2.6);
            c.closePath();
            c.fillStyle = f;
            c.fill();
            strek(c, 1.7, M);
            c.beginPath();
            c.moveTo(x - 5, y + 0.3);
            c.lineTo(x + 4.5, y + 0.3);
            strek(c, 0.9, '#8a5a2c');
        }
    } else if (v === 'lin') {
        c.beginPath();
        for (const x of [-5.6, -2, 2, 5.6]) {
            c.moveTo(x * 0.35, 9.5);
            c.quadraticCurveTo(x * 0.2, 2, x, -4);
        }
        strek(c, 3.6, M);
        strek(c, 1.7, '#8fa34a');
        for (const [x, y] of [
            [-6.4, -4.6],
            [-2, -7],
            [2.8, -6.6],
            [6.6, -3.6],
        ]) {
            c.beginPath();
            for (let i = 0; i < 5; i++) {
                const a = (i * Math.PI * 2) / 5 - 1.5;
                const [p, q] = [x + Math.cos(a) * 1.9, y + Math.sin(a) * 1.9];
                c.moveTo(p + 1.9, q);
                c.arc(p, q, 1.9, 0, 7);
            }
            strek(c, 2.2, M);
            c.fillStyle = '#5b8fd6';
            c.fill();
            c.beginPath();
            c.arc(x, y, 1.2, 0, 7);
            c.fillStyle = '#ffe07a';
            c.fill();
        }
        c.beginPath();
        c.moveTo(-3.4, 4.6);
        c.lineTo(3.4, 4.6);
        strek(c, 3.2, '#a8412a');
    } else {
        c.beginPath();
        c.moveTo(0, -5);
        c.quadraticCurveTo(0.6, -9, 3.4, -10);
        strek(c, 2.2, '#6b431c');
        c.beginPath();
        c.moveTo(0.5, -6);
        c.quadraticCurveTo(5, -11.5, 9.6, -7);
        c.quadraticCurveTo(7, -2.6, 0.5, -6);
        c.fillStyle = '#7d9c4a';
        c.fill();
        strek(c, 1.4, M);
        for (const lag of [M, '#8a3466'])
            for (const [x, y] of [
                [-6, -2.6],
                [-1.4, -3.2],
                [3.4, -2.6],
                [-3.8, 1.6],
                [1, 1.6],
                [-1.6, 5.8],
                [5.2, 1],
                [-0.6, 9],
            ]) {
                c.beginPath();
                c.arc(x, y, lag === M ? 3.9 : 2.7, 0, 7);
                c.fillStyle = lag;
                c.fill();
                if (lag === M) continue;
                c.beginPath();
                c.arc(x - 0.9, y - 0.9, 0.8, 0, 7);
                c.fillStyle = 'rgba(255,225,245,.8)';
                c.fill();
            }
    }
    c.restore();
}

/** Varen som et ferdig bilde, til kartet der den samme varen tegnes mange ganger. */
export function tegnVaremerke(c: C, v: SildVare, r: number, px: number) {
    bilde(c, `vare-${v}-${r}`, r * 2, px, (g) => tegnSildvare(g, v, r));
}
/** Tegner varen midt på (0, 0). `r` er omtrent halve bredden. */
export function tegnSildvare(c: C, v: SildVare, r: number) {
    c.lineCap = c.lineJoin = 'round';
    if (v === 'sild') return tegnVare(c, 'fisk', r);
    if (v === 'torrfisk') return toerrfisk(c, r);
    if (v === 'salt' || v === 'korn' || v === 'ull' || v === 'klede' || v === 'pels')
        return tegnVare(c, v, r);
    if (v === 'voks') return voks(c, r);
    if (v === 'ol' || v === 'jern' || v === 'redskap') return nyeVarer(c, v, r);
    if (v === 'tonner') return toenne(c, 0, 0, r);
    if (v === 'tommer' || v === 'lin' || v === 'vin') return verdensvarer(c, v, r);
    if (erSorvare(v)) return tegnSorvare(c, v, r);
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
const SKIFERTAK = '#4b6470';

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
    ...SORBYGG,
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
    // Skinn til tørk foran en tømmerstue
    pelshandel: (c) => {
        hus(c, -32, 5, 15, 13, '#7a6650', 18);
        c.beginPath();
        for (let y = -5; y < 5; y += 3.2) {
            c.moveTo(-31, y);
            c.lineTo(-18, y);
        }
        strek(c, 0.7, 'rgba(56,24,10,.6)');
        c.beginPath();
        c.moveTo(4, 13);
        c.lineTo(4, -17);
        c.moveTo(35, 13);
        c.lineTo(35, -17);
        c.moveTo(1, -15.5);
        c.lineTo(38, -15.5);
        strek(c, 2, '#6b431c');
        for (const [i, f] of ['#8a5630', '#6d7278', '#b0733c'].entries()) {
            c.save();
            c.translate(10 + i * 9.6, -4);
            c.scale(0.52, 1.02);
            c.beginPath();
            c.moveTo(-5, -10);
            c.lineTo(5, -10);
            c.lineTo(8.6, -5);
            c.lineTo(5.6, 0);
            c.lineTo(8, 8);
            c.lineTo(2, 6);
            c.quadraticCurveTo(1, 15, 0, 15);
            c.quadraticCurveTo(-1, 15, -2, 6);
            c.lineTo(-8, 8);
            c.lineTo(-5.6, 0);
            c.lineTo(-8.6, -5);
            c.closePath();
            c.fillStyle = f;
            c.fill();
            strek(c, 1.4);
            c.restore();
        }
        // En bunke ferdige skinn
        for (const [i, f] of ['#6d7278', '#8a5630', '#b0733c'].entries()) {
            c.beginPath();
            c.roundRect(-14 + i, 11 - i * 3.4, 15 - i * 2, 4, 2);
            c.fillStyle = f;
            c.fill();
            strek(c, 0.9);
        }
    },
    // Bikuber laget av hule stokker, og gryta der voksen smelter
    voksbod: (c) => {
        hus(c, -32, 6, 13, 13, '#7a6650', 14);
        c.beginPath();
        for (let y = -4; y < 6; y += 3.2) {
            c.moveTo(-31, y);
            c.lineTo(-20, y);
        }
        strek(c, 0.7, 'rgba(56,24,10,.6)');
        for (const [x, y] of [
            [15, 1],
            [29, 5],
        ]) {
            c.beginPath();
            c.rect(x - 5, y - 15, 10, 18);
            c.fillStyle = '#b98148';
            c.fill();
            strek(c, 1.1);
            c.beginPath();
            c.moveTo(x - 7.5, y - 14);
            c.lineTo(x, y - 22);
            c.lineTo(x + 7.5, y - 14);
            c.closePath();
            c.fillStyle = '#e0b84e';
            c.fill();
            strek(c, 1);
            c.beginPath();
            c.arc(x, y - 7, 1.7, 0, 7);
            c.fillStyle = '#3a1d0c';
            c.fill();
        }
        c.fillStyle = '#2a2833';
        for (const [x, y] of [
            [21, -20],
            [36, -13],
            [8, -13],
            [24, -10],
        ]) {
            c.beginPath();
            c.ellipse(x, y, 1.5, 1.1, 0, 0, 7);
            c.fill();
        }
        // Gryta over bålet
        c.beginPath();
        c.moveTo(-8, 13);
        c.quadraticCurveTo(-4, 5, -1, 13);
        c.quadraticCurveTo(2, 4, 6, 13);
        c.closePath();
        c.fillStyle = '#ff8a1e';
        c.fill();
        c.beginPath();
        c.moveTo(-9, 0);
        c.quadraticCurveTo(-9, 9, -1, 9);
        c.quadraticCurveTo(7, 9, 7, 0);
        c.closePath();
        c.fillStyle = '#4a4f55';
        c.fill();
        strek(c, 1);
        c.beginPath();
        c.ellipse(-1, 0, 8, 2.4, 0, 0, 7);
        c.fillStyle = '#f7c948';
        c.fill();
        strek(c, 1);
        for (const [x, y] of [
            [18, 13],
            [25, 13],
        ]) {
            c.beginPath();
            c.roundRect(x - 3.6, y - 4, 7.2, 5, 1.6);
            c.fillStyle = '#f0b429';
            c.fill();
            strek(c, 0.9);
        }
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
    // Et høyt kjøpmannshus med trappegavl og varekrok
    rivalhus: (c) => {
        c.beginPath();
        c.moveTo(-16, 14);
        c.lineTo(-16, -14);
        for (const [x, y] of [
            [-11, -14],
            [-11, -21],
            [-6, -21],
            [-6, -28],
            [6, -28],
            [6, -21],
            [11, -21],
            [11, -14],
            [16, -14],
            [16, 14],
        ])
            c.lineTo(x, y);
        c.closePath();
        c.fillStyle = '#b0563a';
        c.fill();
        strek(c, 1.4);
        c.fillStyle = '#e9d9b0';
        c.fillRect(-15.4, -4, 30.8, 1.6);
        c.fillRect(-15.4, -13.6, 30.8, 1.6);
        c.fillStyle = '#ffe2a0';
        for (const [x, y] of [
            [-10, -11],
            [0, -11],
            [10, -11],
            [-10, -1],
            [10, -1],
            [0, -20],
        ]) {
            c.beginPath();
            c.rect(x - 2.4, y, 4.8, 5.6);
            c.fill();
            strek(c, 0.8);
        }
        c.beginPath();
        c.moveTo(-5, 14);
        c.lineTo(-5, 4);
        c.arc(0, 4, 5, Math.PI, 0);
        c.lineTo(5, 14);
        c.closePath();
        c.fillStyle = '#5a3516';
        c.fill();
        strek(c, 1);
        c.beginPath();
        c.moveTo(0, -26);
        c.lineTo(0, -31);
        c.lineTo(7, -31);
        c.lineTo(7, -28);
        strek(c, 1.3, '#5a3516');
    },
    boder: (c) => {
        // Tre boder med stripete tak, og kurver foran
        for (const [x, y, f] of [
            [-19, 0, '#b3301e'],
            [17, 1, '#2f6f92'],
            [-2, 11, '#c98a2c'],
        ] as const) {
            c.beginPath();
            c.rect(x - 11, y - 6, 22, 8);
            c.fillStyle = '#b98148';
            c.fill();
            strek(c, 1);
            c.beginPath();
            c.moveTo(x - 11, y - 5);
            c.lineTo(x - 11, y - 17);
            c.moveTo(x + 11, y - 5);
            c.lineTo(x + 11, y - 17);
            strek(c, 1.4, '#5a3516');
            for (let i = 0; i < 6; i++) {
                c.beginPath();
                c.moveTo(x - 9 + i * 3, y - 24);
                c.lineTo(x - 6 + i * 3, y - 24);
                c.lineTo(x - 13 + (i + 1) * 4.33, y - 14);
                c.lineTo(x - 13 + i * 4.33, y - 14);
                c.closePath();
                c.fillStyle = i % 2 ? '#fff6df' : f;
                c.fill();
                strek(c, 0.7);
            }
            for (const a of [-6, 0, 6]) {
                c.beginPath();
                c.arc(x + a, y - 7, 2.4, 0, 7);
                c.fillStyle = ['#d8a531', '#a8412a', '#8da05a'][(a + 6) / 6];
                c.fill();
                strek(c, 0.6);
            }
        }
    },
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
    // Stokker inn på den ene siden, planker ut på den andre
    sagbruk: (c) => {
        const r = tilfeldig(6);
        for (const [x, y, s] of [
            [-31, -3, 1.1],
            [-22, -8, 1.3],
            [29, -7, 1.15],
        ])
            tre(c, x, y, s, true, r);
        hus(c, -14, 2, 11, 9, TRE, 17);
        c.fillStyle = '#3a2412';
        c.fillRect(1, -4, 13, 6);
        // Saga som står på høykant
        c.beginPath();
        c.moveTo(5, -9);
        c.lineTo(9, -9);
        c.lineTo(8.4, 10);
        c.lineTo(5.6, 10);
        c.closePath();
        c.fillStyle = '#cbd4d8';
        c.fill();
        strek(c, 0.9);
        c.beginPath();
        for (let y = -7; y < 9; y += 2.4) {
            c.moveTo(9, y);
            c.lineTo(10.6, y + 1);
        }
        strek(c, 0.9);
        c.beginPath();
        c.ellipse(-4, 9, 13, 2.7, 0, 0, 7);
        c.fillStyle = '#b98148';
        c.fill();
        strek(c, 1);
        c.beginPath();
        c.arc(-17, 9, 2.7, 0, 7);
        c.fillStyle = '#e4bd82';
        c.fill();
        strek(c, 0.9);
        for (let i = 0; i < 5; i++) {
            c.beginPath();
            c.rect(14 + (i % 2), 13 - i * 2.4, 20, 2.2);
            c.fillStyle = i % 2 ? '#e8c48c' : '#d9a766';
            c.fill();
            strek(c, 0.7);
        }
        c.beginPath();
        c.moveTo(-1, 14);
        c.quadraticCurveTo(6, 7.5, 13, 14);
        c.closePath();
        c.fillStyle = '#f2dca4';
        c.fill();
        strek(c, 0.8);
    },
    // En åker med blå blomster, og bunter til tørk
    linaker: (c) => {
        const r = tilfeldig(11);
        c.beginPath();
        c.ellipse(2, 5, 34, 11.5, 0, 0, 7);
        c.fillStyle = '#93ab5c';
        c.fill();
        strek(c, 0.9, 'rgba(56,80,30,.7)');
        for (let i = 0; i < 80; i++) {
            const a = r() * 6.3;
            const l = Math.sqrt(r()) * 0.94;
            const [x, y] = [2 + Math.cos(a) * 34 * l, 5 + Math.sin(a) * 11 * l];
            c.beginPath();
            c.moveTo(x, y + 2.6);
            c.lineTo(x, y);
            strek(c, 0.7, '#5f7a34');
            c.beginPath();
            c.arc(x, y - 0.6, 1.5, 0, 7);
            c.fillStyle = ['#4f86d0', '#6fa0e0', '#3f6fb8'][(r() * 3) | 0];
            c.fill();
        }
        hus(c, -30, -3, 12, 10, TRE, 16);
        for (const x of [12, 21, 30]) {
            c.beginPath();
            c.moveTo(x - 4, 1);
            c.quadraticCurveTo(x - 1, -6, x - 3.4, -14);
            c.lineTo(x + 3.4, -14);
            c.quadraticCurveTo(x + 1, -6, x + 4, 1);
            c.closePath();
            c.fillStyle = '#d8c27a';
            c.fill();
            strek(c, 1);
            c.beginPath();
            c.moveTo(x - 1.8, -6.5);
            c.lineTo(x + 1.8, -6.5);
            strek(c, 1.6, '#a8412a');
        }
    },
    // Ranker på rad i bakken, ei presse og store tønner
    vinhus: (c) => {
        c.beginPath();
        c.moveTo(-34, 12);
        c.quadraticCurveTo(-14, -16, 34, -8);
        c.lineTo(34, 12);
        c.closePath();
        c.fillStyle = '#b9b063';
        c.fill();
        strek(c, 0.9, 'rgba(70,64,20,.7)');
        for (let j = 0; j < 3; j++)
            for (let i = 0; i < 6 - j; i++) {
                const [x, y] = [4 + i * 5.6 + j * 3, -4 + j * 5.6];
                c.beginPath();
                c.moveTo(x, y + 2.8);
                c.lineTo(x, y - 4);
                strek(c, 1, '#6b431c');
                c.beginPath();
                c.arc(x, y - 3, 2.6, 0, 7);
                c.fillStyle = '#6f8f3e';
                c.fill();
                strek(c, 0.7);
                c.beginPath();
                c.arc(x + 0.8, y - 1.8, 1, 0, 7);
                c.fillStyle = '#7a2a58';
                c.fill();
            }
        hus(c, -31, 6, 14, 13, SKIFERTAK, 17);
        c.beginPath();
        c.moveTo(-28, 6);
        c.lineTo(-28, 0);
        c.arc(-24, 0, 4, Math.PI, 0);
        c.lineTo(-20, 6);
        c.fillStyle = '#4a2414';
        c.fill();
        for (const [x, y, s] of [
            [-10, 12, 5.4],
            [3, 13, 5],
            [16, 13, 5],
        ])
            toenne(c, x, y, s);
    },
};

/** Bygget med en mørk strek rundt. `px` er skjermpiksler per enhet i bykartet. */
/** Byggene fra sør har trær og boder som stikker lenger ut. */
const erSorvarebygg = (slag: Byggslag) => slag in SORBYGG;

export function tegnBygg(c: C, slag: Byggslag, px: number, k = 2.9, trinn = 3) {
    bilde(
        c,
        `bygg-${slag}-${k}${slag === 'katedral' ? trinn : ''}`,
        (slag === 'katedral' ? 52 : erSorvarebygg(slag) ? 46 : 36) * k,
        px,
        (g) => {
            g.scale(k, k);
            BYGGTEGN[slag](g, trinn);
            medKant(g, px);
        }
    );
}

// --- Bykartet ----------------------------------------------------------------------------

/** Størrelsen på kirken eller borgen i bykartet. Den er den samme som på det store kartet. */
export const MERKE_ST = 2.15;

/** En myk, ujevn flekk. Gir bykartet kanter som går over i det store kartet. */
export function malFlekk(farge = '#fff') {
    const l = nyttLerret();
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

/** Hest og vogn sett fra siden. `g` er hvor langt beina er fra hverandre. */
export function malVogn(c: CanvasRenderingContext2D, g: number) {
    // Hesten
    c.fillStyle = '#7a4c22';
    c.strokeStyle = '#2a2833';
    c.lineWidth = 1.6;
    c.beginPath();
    c.ellipse(20, -4, 7, 4, 0, 0, 7);
    c.moveTo(26, -5);
    c.lineTo(31, -11);
    c.lineTo(34, -8);
    c.lineTo(28, -2);
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(16, -1);
    c.lineTo(15 + g, 6);
    c.moveTo(24, -1);
    c.lineTo(25 - g, 6);
    c.moveTo(13, -3);
    c.lineTo(8, -2);
    c.stroke();
    c.fillStyle = '#b9854a';
    c.beginPath();
    c.roundRect(-13, -8, 23, 9, 2);
    c.fill();
    c.stroke();
    c.fillStyle = '#fffdf6';
    for (const x of [-7, 5]) {
        c.beginPath();
        c.arc(x, 3.5, 4.2, 0, 7);
        c.fill();
        c.stroke();
    }
}
