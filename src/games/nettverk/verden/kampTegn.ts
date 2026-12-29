// Krigsskipene, tegnet fra siden med baugen mot høyre. Vannlinja ligger på y = 0. De samme tegningene brukes små på
// kartet og store i sjøslagene. Mannskapet, vimpelen og ilden tegnes for seg, så de kan bevege seg.
import { hus, SEPIA } from '../hansaKart';
import { bilde } from '../hansaTegn';
import type { Knep, Skipstype } from './tilstand';

type C = CanvasRenderingContext2D;
/** Hvem skipet hører til. Kongen har gull med blå løver, som i det danske riksvåpenet. */
export type Sjofolk = 'du' | 'kongen' | 'rover';
export const SJOFARGE: Record<Sjofolk, string> = {
    du: '#b3301e',
    kongen: '#1f4f9a',
    rover: '#2f2925',
};

const strek = (c: C, b: number, f = SEPIA) => {
    c.strokeStyle = f;
    c.lineWidth = b;
    c.stroke();
};

interface Skrog {
    /** Halve lengden, høyden på dekket midtskips, og hvor dypt skroget stikker. */
    l: number;
    h: number;
    /** Kastellene foran og bak: x, bredde og høyde over dekket. */
    kastell: [number, number, number][];
    mast: { x: number; h: number; seil: [number, number, number] }[];
    /** Der folk kan stå: x og y. De første fylles først. */
    folk: [number, number][];
}
export const SKROG: Record<Skipstype, Skrog> = {
    snekke: {
        l: 44,
        h: 9,
        kastell: [],
        mast: [{ x: -2, h: 52, seil: [17, -47, -17] }],
        folk: [
            [20, -8],
            [-20, -8],
            [10, -8],
            [-30, -9],
            [29, -10],
            [-11, -8],
            [3, -8],
        ],
    },
    kogge: {
        l: 46,
        h: 17,
        kastell: [
            [-50, 24, 15],
            [26, 21, 14],
        ],
        mast: [{ x: -1, h: 80, seil: [24, -73, -28] }],
        folk: [
            [37, -36],
            [-39, -38],
            [12, -17],
            [-14, -17],
            [30, -36],
            [-31, -38],
            [21, -17],
            [-46, -38],
            [2, -17],
        ],
    },
    holk: {
        l: 58,
        h: 21,
        kastell: [
            [-63, 32, 22],
            [33, 26, 19],
        ],
        mast: [
            { x: 3, h: 98, seil: [30, -90, -35] },
            { x: -42, h: 74, seil: [14, -70, -46] },
        ],
        folk: [
            [46, -45],
            [-50, -49],
            [18, -22],
            [-18, -22],
            [38, -45],
            [-39, -49],
            [27, -22],
            [-59, -49],
            [7, -22],
            [53, -45],
            [-7, -22],
        ],
    },
};

/** En liten løve i blått som går mot høyre, med hevet pote. */
function loeve(c: C, x: number, y: number, s: number) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.strokeStyle = c.fillStyle = SJOFARGE.kongen;
    // Kroppen og manken
    c.beginPath();
    c.ellipse(-1.4, 0, 5.4, 2, -0.12, 0, 7);
    c.fill();
    c.beginPath();
    c.arc(5, -2.4, 3, 0, 7);
    c.fill();
    c.beginPath();
    c.arc(7.4, -2.4, 1.7, 0, 7);
    c.fill();
    // Beina, og den ene poten i lufta
    c.lineWidth = 1.7;
    c.beginPath();
    c.moveTo(-5.6, 0.6);
    c.lineTo(-6.8, 5.4);
    c.lineTo(-5.2, 5.4);
    c.moveTo(-3.8, 1);
    c.lineTo(-2.8, 5.4);
    c.lineTo(-1.2, 5.4);
    c.moveTo(2.8, 0.6);
    c.lineTo(3.2, 5.4);
    c.lineTo(4.8, 5.4);
    c.moveTo(4, 0.4);
    c.lineTo(7.4, 2.2);
    c.lineTo(8.6, 0.8);
    // Halen
    c.moveTo(-6.4, -0.6);
    c.quadraticCurveTo(-10.6, -1.4, -8.6, -4.4);
    c.quadraticCurveTo(-7.4, -6, -5.6, -5);
    c.stroke();
    c.restore();
}

function malSeil(c: C, x: number, [b, topp, bunn]: number[], hvem: Sjofolk, revet: boolean) {
    const midt = (topp + bunn) / 2;
    const buk = b * 0.42;
    const sti = new Path2D();
    sti.moveTo(x - b, topp);
    sti.quadraticCurveTo(x, topp - 2.5, x + b, topp);
    sti.quadraticCurveTo(x + b + buk, midt, x + b * 0.96, bunn);
    sti.quadraticCurveTo(x + 2, bunn + 5, x - b * 0.96, bunn);
    sti.quadraticCurveTo(x - b + buk * 0.9, midt, x - b, topp);
    sti.closePath();
    c.save();
    c.fillStyle = hvem === 'du' ? '#fbf1d6' : hvem === 'kongen' ? '#efc04a' : '#3a322e';
    c.fill(sti);
    c.clip(sti);
    if (hvem === 'du') {
        // Hvitt over rødt, som flagget til Lübeck
        c.fillStyle = SJOFARGE.du;
        c.fillRect(x - b * 2, midt + 1, b * 4, bunn - midt + 10);
    } else if (hvem === 'kongen') {
        const s = b / 14;
        for (const [i, dy] of [-1, 0, 1].entries())
            loeve(c, x + buk * (i === 1 ? 0.8 : 0.55), midt + dy * (bunn - topp) * 0.31, s);
    } else {
        const s = b / 14;
        c.save();
        c.translate(x + buk * 0.7, midt);
        c.scale(s, s);
        c.beginPath();
        c.moveTo(-8, 7);
        c.lineTo(8, -4);
        c.moveTo(-8, -4);
        c.lineTo(8, 7);
        c.strokeStyle = '#eadbb8';
        c.lineWidth = 2;
        c.stroke();
        c.beginPath();
        c.arc(0, -1, 5, 0, 7);
        c.rect(-2.6, 1, 5.2, 5);
        c.fillStyle = '#eadbb8';
        c.fill();
        c.fillStyle = '#2b2523';
        c.fillRect(-2.9, -2, 2.2, 2.4);
        c.fillRect(0.8, -2, 2.2, 2.4);
        c.restore();
    }
    // Sømmene og lyset gjør seilet rundt
    c.beginPath();
    for (const u of [-0.5, 0, 0.5]) {
        c.moveTo(x + b * u, topp - 3);
        c.quadraticCurveTo(x + b * u + buk, midt, x + b * u, bunn + 6);
    }
    c.strokeStyle = hvem === 'rover' ? 'rgba(255,240,210,.12)' : 'rgba(80,45,15,.24)';
    c.lineWidth = 0.8;
    c.stroke();
    const lys = c.createLinearGradient(x - b, 0, x + b + buk, 0);
    lys.addColorStop(0, 'rgba(50,24,8,.5)');
    lys.addColorStop(0.35, 'rgba(255,248,225,.08)');
    lys.addColorStop(0.66, 'rgba(255,250,232,.4)');
    lys.addColorStop(1, 'rgba(50,24,8,.34)');
    c.fillStyle = lys;
    c.fillRect(x - b * 2, topp - 8, b * 4, bunn - topp + 20);
    if (revet) {
        // Hull etter piler, og en lang rift
        c.globalCompositeOperation = 'destination-out';
        for (const [u, v, r] of [
            [-0.4, 0.3, 2.6],
            [0.5, 0.62, 3.2],
            [0.1, 0.8, 2.2],
        ]) {
            c.beginPath();
            c.ellipse(x + b * u + 4, topp + (bunn - topp) * v, r, r * 1.5, 0.4, 0, 7);
            c.fill();
        }
        c.beginPath();
        c.moveTo(x + b * 0.2, bunn + 8);
        c.lineTo(x + b * 0.34, midt + 4);
        c.lineTo(x + b * 0.5, bunn + 8);
        c.fill();
    }
    c.restore();
    c.strokeStyle = SEPIA;
    c.lineWidth = 1.3;
    c.stroke(sti);
    // Råa som seilet henger i
    c.beginPath();
    c.moveTo(x - b - 3, topp + 0.5);
    c.quadraticCurveTo(x, topp - 3.5, x + b + 3, topp + 0.5);
    strek(c, 3);
    strek(c, 1.4, '#c98f4e');
}

function skrogsti(d: Skrog, type: Skipstype) {
    const { l, h } = d;
    if (type === 'snekke')
        return new Path2D(
            `M${-l},${-h - 9} Q${-l + 5},${-h + 1} ${-l + 16},${-h + 1} L${l - 17},${-h + 1} Q${l - 5},${-h} ${l + 1},${-h - 13} Q${l + 5},2 ${l - 16},7 L${-l + 14},7 Q${-l - 3},4 ${-l},${-h - 9} Z`
        );
    return new Path2D(
        `M${-l},${-h - 7} L${-l + 2},${-h} L${l - 9},${-h} Q${l},${-h - 3} ${l + 5},${-h - 11} Q${l + 6},3 ${l - 17},9 L${-l + 13},9 Q${-l - 2},6 ${-l},${-h - 7} Z`
    );
}

/** Bak folkene: masten, seilet og tauene. */
function malBak(c: C, type: Skipstype, hvem: Sjofolk, revet: boolean) {
    const d = SKROG[type];
    const sk = c.createRadialGradient(0, 0, 4, 0, 0, d.l + 10);
    sk.addColorStop(0, 'rgba(8,30,36,.55)');
    sk.addColorStop(1, 'rgba(8,30,36,0)');
    c.save();
    c.translate(0, 9);
    c.scale(1, 0.22);
    c.fillStyle = sk;
    c.fillRect(-80, -80, 160, 160);
    c.restore();
    const storst = d.mast[0];
    c.beginPath();
    c.moveTo(-d.l + 3, -d.h - 4);
    c.lineTo(storst.x, -storst.h + 3);
    c.lineTo(d.l, -d.h - 6);
    strek(c, 0.9, 'rgba(56,34,15,.75)');
    for (const m of [...d.mast].reverse()) {
        c.beginPath();
        c.moveTo(m.x, 0);
        c.lineTo(m.x, -m.h);
        strek(c, 4);
        strek(c, 2, '#b98046');
        malSeil(c, m.x, m.seil, hvem, revet);
    }
    if (type === 'snekke') return;
    // Kurven i toppen, der noen holder utkikk
    const y = -storst.h + 1;
    c.beginPath();
    c.moveTo(storst.x - 6, y - 5);
    c.lineTo(storst.x + 6, y - 5);
    c.lineTo(storst.x + 4, y + 3);
    c.lineTo(storst.x - 4, y + 3);
    c.closePath();
    c.fillStyle = '#c98f4e';
    c.fill();
    strek(c, 1.2);
}

/** Foran folkene: skroget og kastellene, så folkene står bak rekka. */
function malForan(c: C, type: Skipstype, hvem: Sjofolk) {
    const d = SKROG[type];
    const rover = hvem === 'rover';
    const [lys, mork] = rover ? ['#8a6a50', '#34221a'] : ['#cf9654', '#6a3d18'];
    const farge = hvem === 'kongen' ? '#1f4f9a' : hvem === 'du' ? '#b3301e' : '#1f1a18';
    for (const [x, b, h] of d.kastell) {
        const y = -d.h - h;
        c.beginPath();
        c.rect(x + 1.5, y + 2, b - 3, h + 3);
        const g = c.createLinearGradient(0, y, 0, -d.h);
        g.addColorStop(0, lys);
        g.addColorStop(1, mork);
        c.fillStyle = g;
        c.fill();
        strek(c, 1.2);
        // Et malt bånd og tinder øverst
        c.beginPath();
        c.rect(x, y - 1, b, 6.5);
        const n = Math.round(b / 6.5);
        for (let i = 0; i < n; i++) c.rect(x + (i * (b - 3.6)) / (n - 1), y - 5, 3.6, 4.4);
        c.fillStyle = farge;
        c.fill();
        strek(c, 1);
        c.beginPath();
        for (let i = 1; i < 3; i++) {
            c.moveTo(x + (b * i) / 3, y + 6);
            c.lineTo(x + (b * i) / 3, -d.h);
        }
        strek(c, 0.9, 'rgba(40,18,4,.7)');
    }
    const skrog = skrogsti(d, type);
    const g = c.createLinearGradient(0, -d.h - 6, 0, 9);
    g.addColorStop(0, lys);
    g.addColorStop(1, mork);
    c.fillStyle = g;
    c.fill(skrog);
    c.save();
    c.clip(skrog);
    c.beginPath();
    for (let y = -d.h + 5; y < 8; y += 4.4) {
        c.moveTo(-d.l - 4, y - 2);
        c.quadraticCurveTo(0, y + 2.4, d.l + 6, y - 5);
    }
    strek(c, 0.9, 'rgba(40,18,4,.7)');
    c.beginPath();
    c.moveTo(-d.l - 4, -d.h + 0.6);
    c.quadraticCurveTo(0, -d.h + 4, d.l + 6, -d.h - 4);
    strek(c, 2.6, farge);
    c.restore();
    c.strokeStyle = SEPIA;
    c.lineWidth = 1.6;
    c.stroke(skrog);
    if (type === 'snekke') {
        // Skjoldene på rekka, og en krøll i hver ende
        for (let i = 0; i < 7; i++) {
            c.beginPath();
            c.arc(-25 + i * 8.2, -d.h + 3.4, 4, 0, 7);
            c.fillStyle = i % 2 ? '#fbf1d6' : farge;
            c.fill();
            strek(c, 1);
            c.beginPath();
            c.arc(-25 + i * 8.2, -d.h + 3.4, 1, 0, 7);
            c.fillStyle = SEPIA;
            c.fill();
        }
        c.beginPath();
        c.arc(d.l + 0.5, -d.h - 15, 3.6, 0.6, 5.6);
        c.moveTo(-d.l + 2.6, -d.h - 11);
        c.arc(-d.l - 0.5, -d.h - 11, 3, 0, 4.6);
        strek(c, 3.2);
        strek(c, 1.4, lys);
    }
    // Skummet langs vannlinja
    c.beginPath();
    c.moveTo(-d.l - 5, 8);
    for (let x = -d.l; x < d.l; x += 14) c.quadraticCurveTo(x + 5, 4.4, x + 12, 8);
    c.quadraticCurveTo(d.l + 3, 2, d.l + 8, 7);
    strek(c, 3, 'rgba(240,249,238,.95)');
    c.beginPath();
    c.moveTo(-d.l + 4, 12);
    c.quadraticCurveTo(-d.l * 0.5, 9.6, -4, 12);
    c.moveTo(8, 12.4);
    c.quadraticCurveTo(d.l * 0.6, 9.6, d.l - 2, 12);
    strek(c, 1.5, 'rgba(240,249,238,.6)');
}

/** Hele skipet i to deler, så folkene kan stå mellom dem. */
export function tegnKrigsskip(
    c: C,
    type: Skipstype,
    hvem: Sjofolk,
    px: number,
    del: 'bak' | 'foran' | 'alt' = 'alt',
    revet = false
) {
    if (del !== 'foran')
        bilde(
            c,
            `krig-b-${type}-${hvem}-${revet}`,
            82,
            px,
            (g) => malBak(g, type, hvem, revet),
            108
        );
    if (del !== 'bak')
        bilde(c, `krig-f-${type}-${hvem}`, 78, px, (g) => malForan(g, type, hvem), 62);
}

/** En kriger sett over rekka: hjelm, ansikt og kofte. Føttene er på y = 0. */
export function tegnKriger(c: C, hvem: Sjofolk, nr: number, px: number) {
    const v = nr % 3;
    bilde(
        c,
        `kriger-${hvem}-${v}`,
        11,
        px,
        (g) => {
            const kofte = hvem === 'kongen' ? '#efc04a' : hvem === 'du' ? '#fbf1d6' : '#6b5140';
            g.beginPath();
            g.moveTo(-3.6, 1);
            g.lineTo(-3, -6.4);
            g.quadraticCurveTo(0, -8.4, 3, -6.4);
            g.lineTo(3.6, 1);
            g.closePath();
            g.fillStyle = kofte;
            g.fill();
            strek(g, 0.9);
            g.beginPath();
            g.moveTo(0, -7.4);
            g.lineTo(0, 1);
            strek(g, 1.7, SJOFARGE[hvem]);
            g.beginPath();
            g.arc(0, -9.6, 2.9, 0, 7);
            g.fillStyle = ['#e9bd92', '#d9a578', '#efc9a4'][v];
            g.fill();
            strek(g, 0.8);
            g.beginPath();
            g.arc(0, -10.2, 3.2, Math.PI, 0);
            if (v === 1) g.lineTo(0, -15.4);
            g.closePath();
            g.fillStyle = hvem === 'rover' ? ['#7a3a22', '#4a3a30', '#8a7a5a'][v] : '#aab4b8';
            g.fill();
            strek(g, 0.9);
        },
        17
    );
}

/** Vimpelen i toppen, som viser hvor vinden blåser. `mot` er retningen den blåser på skjermen. */
export function tegnVimpel(c: C, type: Skipstype, hvem: Sjofolk, ur: number, mot: number, st = 1) {
    const m = SKROG[type].mast[0];
    const [x, y] = [m.x, -m.h - (type === 'snekke' ? 0 : 5)];
    const l = 25 * st * (Math.abs(mot) < 0.3 ? 0.7 : 1) * (mot < 0 ? -1 : 1);
    const b = (n: number) => Math.sin(ur * 7 + n) * 2;
    c.beginPath();
    c.moveTo(x, y + 6);
    c.lineTo(x, y - 7);
    strek(c, 2);
    c.beginPath();
    c.moveTo(x, y - 7);
    c.quadraticCurveTo(x + l * 0.4, y - 9 + b(0), x + l, y - 4 + b(1.6));
    c.quadraticCurveTo(x + l * 0.4, y - 1 + b(0.4), x, y + 1);
    c.closePath();
    c.fillStyle = hvem === 'kongen' ? '#efc04a' : SJOFARGE[hvem];
    c.fill();
    strek(c, 1.1);
}

/** Flagget på en flåte på kartet, med antallet skip. */
export function tegnFlaateflagg(c: C, hvem: Sjofolk, n: number, valgt: boolean, px: number) {
    bilde(
        c,
        `flaateflagg-${hvem}-${n}-${valgt}`,
        24,
        px,
        (g) => {
            g.beginPath();
            g.moveTo(-14, 20);
            g.lineTo(-14, -18);
            strek(g, 4.6);
            strek(g, 2.2, '#d9a765');
            const flagg = new Path2D('M-14,-17 L17,-17 L11,-6.5 L17,4 L-14,4 Z');
            g.strokeStyle = valgt ? '#ffc928' : '#fffdf6';
            g.lineWidth = valgt ? 7 : 5;
            g.stroke(flagg);
            g.fillStyle = hvem === 'du' ? '#fffaf0' : hvem === 'kongen' ? '#efc04a' : '#3a322e';
            g.fill(flagg);
            if (hvem === 'du') {
                g.save();
                g.clip(flagg);
                g.fillStyle = SJOFARGE.du;
                g.fillRect(-16, -6.5, 40, 14);
                g.restore();
            }
            g.strokeStyle = SEPIA;
            g.lineWidth = 1.6;
            g.stroke(flagg);
            g.font = "800 17px 'Schibsted Grotesk Variable', 'Schibsted Grotesk', sans-serif";
            g.textAlign = 'center';
            g.textBaseline = 'middle';
            g.strokeStyle = hvem === 'du' ? '#fffaf0' : hvem === 'kongen' ? '#fff3c8' : '#1c1613';
            g.lineWidth = 4;
            g.strokeText(`${n}`, -2, -5.6);
            g.fillStyle = hvem === 'du' ? '#2a1606' : hvem === 'kongen' ? '#16386e' : '#fff3d6';
            g.fillText(`${n}`, -2, -5.6);
        },
        24
    );
}

/** Ild i seilet. */
export function tegnIld(c: C, type: Skipstype, ur: number) {
    const m = SKROG[type].mast[0];
    const [b, topp, bunn] = m.seil;
    for (let i = 0; i < 7; i++) {
        const u = (i * 0.37 + ur * 0.55) % 1;
        const x = m.x + b * (((i * 0.618) % 1) * 2 - 1) * 0.9 + 4;
        const y = bunn - (bunn - topp) * (0.1 + ((i * 0.41) % 0.8));
        const s = (1 - u * 0.5) * 9;
        c.globalAlpha = 0.9 - u * 0.5;
        c.beginPath();
        c.moveTo(x, y - s * 2 - u * 8);
        c.quadraticCurveTo(x + s, y - s * 0.6, x, y + s * 0.4);
        c.quadraticCurveTo(x - s, y - s * 0.6, x, y - s * 2 - u * 8);
        c.fillStyle = i % 2 ? '#f08a1c' : '#ffd24a';
        c.fill();
    }
    c.globalAlpha = 1;
}

/** Merkene for ordrene, i en 24 ganger 24 stor rute med midten i (0, 0). */
export function malOrdre(c: C, slag: 'skyt' | 'bord' | 'lenk' | 'trekk' | Knep, f: string) {
    c.save();
    c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = c.fillStyle = f;
    c.lineWidth = 2.3;
    c.beginPath();
    if (slag === 'skyt') {
        c.arc(-7, 0, 10, -1.15, 1.15);
        c.moveTo(-2.9, -9);
        c.lineTo(-7, 0);
        c.lineTo(-2.9, 9);
        c.moveTo(-9, 0);
        c.lineTo(9, 0);
        c.moveTo(5, -3.6);
        c.lineTo(9.4, 0);
        c.lineTo(5, 3.6);
    } else if (slag === 'bord') {
        for (const s of [-1, 1]) {
            c.moveTo(-8.6 * s, -9);
            c.lineTo(6 * s, 6);
            c.moveTo(2.4 * s, 8);
            c.lineTo(8 * s, 2.4);
            c.moveTo(6 * s, 6);
            c.lineTo(9 * s, 9);
        }
    } else if (slag === 'lenk') {
        c.ellipse(-6, 0, 5.4, 3.7, 0, 0, 7);
        c.moveTo(11.4, 0);
        c.ellipse(6, 0, 5.4, 3.7, 0, 0, 7);
        c.moveTo(-3, 0);
        c.lineTo(3, 0);
    } else if (slag === 'trekk') {
        c.moveTo(9, 6);
        c.lineTo(9, 1);
        c.quadraticCurveTo(9, -4, 3, -4);
        c.lineTo(-8, -4);
        c.moveTo(-3.4, -9);
        c.lineTo(-8.6, -4);
        c.lineTo(-3.4, 1);
    } else if (slag === 'ild') {
        c.moveTo(0, -11);
        c.quadraticCurveTo(9, -2, 6, 5);
        c.quadraticCurveTo(3, 11, -3, 9);
        c.quadraticCurveTo(-9, 6, -6, -1);
        c.quadraticCurveTo(-3, 1, -3, 3);
        c.quadraticCurveTo(-1, -4, 0, -11);
        c.fill();
    } else if (slag === 'horn') {
        c.moveTo(-10, -5);
        c.quadraticCurveTo(-3, 5, 6, -8);
        c.lineTo(11, -2);
        c.quadraticCurveTo(1, 13, -10, -5);
        c.closePath();
        c.fill();
    } else {
        for (const [x, y, r] of [
            [-5, 3, 4.6],
            [3, 4, 5.4],
            [0, -3, 5.6],
        ]) {
            c.moveTo(x + r, y);
            c.arc(x, y, r, 0, 7);
        }
        c.fill();
    }
    c.stroke();
    c.restore();
}

/** Kysten i det fjerne: åser, en borg og noen hus. */
export function malHorisont(c: C, w: number, y: number, s: number, fro: number) {
    let n = fro + 3;
    const r = () => (n = (n * 16807) % 2147483647) / 2147483647;
    for (const [f, h, b] of [
        ['#9db3a4', 26, 210],
        ['#7d9681', 15, 150],
    ] as const) {
        c.beginPath();
        c.moveTo(-10, y + 1);
        c.lineTo(-10, y - h * s * 0.7);
        for (let x = -10; x < w + 10; x += b * s) {
            const t = h * s * (0.45 + r() * 0.8);
            c.quadraticCurveTo(x + b * s * 0.5, y - t * 1.5, x + b * s, y - h * s * 0.5);
        }
        c.lineTo(w + 10, y + 1);
        c.closePath();
        c.fillStyle = f;
        c.fill();
        c.strokeStyle = 'rgba(56,34,15,.35)';
        c.lineWidth = 1.2 * s;
        c.stroke();
    }
    c.save();
    c.translate(w * (0.24 + r() * 0.08), y);
    c.scale(s * 1.3, s * 1.3);
    // Borgen ved sundet
    c.beginPath();
    c.rect(-34, -13, 68, 13);
    for (let i = 0; i < 9; i++) c.rect(-34 + i * 8, -16.4, 4, 3.6);
    c.rect(-14, -36, 26, 36);
    for (let i = 0; i < 4; i++) c.rect(-14 + i * 7.3, -39.6, 4, 3.8);
    c.fillStyle = '#d8c49a';
    c.fill();
    strek(c, 1.1, 'rgba(56,34,15,.7)');
    c.beginPath();
    for (const x of [-8, 0, 7]) c.rect(x - 1, -29, 2.4, 5);
    c.fillStyle = 'rgba(56,34,15,.7)';
    c.fill();
    c.restore();
    c.save();
    c.translate(w * (0.7 + r() * 0.1), y);
    c.scale(s * 0.9, s * 0.9);
    c.globalAlpha = 0.85;
    ['#a8412a', '#c98a2c', '#8c3a22', '#d8c08a', '#a8412a'].forEach((t, i) =>
        hus(c, -30 + i * 13, 1, 11, 10 + (i % 3) * 2, t, i === 2 ? 15 : 3)
    );
    c.restore();
}
