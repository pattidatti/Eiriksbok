// Maler sjøkartet i bunnen av Hansaen: pergament, relieff, elver, skog, fjell, byer i det fjerne og pynt.
// Alt her tegnes én gang når spillet starter eller vinduet endrer størrelse, så det kan være rikt uten
// at spillet går tregere. Lyset kommer alltid fra øverst til venstre.
import hansaNatur from './kart/hansa-natur.json';
import hansaKart from './kart/hansa.json';

type C = CanvasRenderingContext2D;
/** Det som synes på skjermen, i kartenheter. */
export interface Utsnitt {
    x0: number;
    y0: number;
    x1: number;
    y1: number;
}

export const KARTSKRIFT = "'IM Fell English', Georgia, serif";
export const SEPIA = '#38220f';
export const PERGAMENT = '#f6e8c4';

export function tilfeldig(fro: number) {
    let f = fro | 0;
    return () => {
        f = (f + 0x6d2b79f5) | 0;
        let t = Math.imul(f ^ (f >>> 15), 1 | f);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/** Det som skiller ett kart fra et annet. */
export interface Kartpynt {
    natur: {
        elver: number[][];
        sjoer: number[][];
        fjell: { hoyde: number; bredde: number; p: number[] }[];
    };
    byer: { x: number; y: number }[];
    /** Tekst, x, y, størrelse, vinkel, luft mellom bokstavene, og om det er hav. */
    navn: [string, number, number, number, number, number, boolean?][];
    skilt: { x: number; y: number; tittel: string; under: string };
    kompass: { x: number; y: number };
    sjoorm: { x: number; y: number };
    hval: { x: number; y: number };
    /** Hvor mye lenger sør kartet ligger enn det store. Sør er det mer løvskog og åker. */
    sor: number;
    /** Hvor mye plass som holdes fri rundt byene. */
    luft: number;
    /** Fjellene nord for denne streken har snø på toppen. */
    sno?: number;
    /** Sør for den første streken vokser det oliventrær, og sør for den andre er det ørken. */
    varmt?: [number, number];
    /** Stedene kompasslinjene går ut fra, i tillegg til kompasset. */
    linjer?: [number, number][];
}

// --- Støy og høyder -------------------------------------------------------------------

const TAB = (() => {
    const r = tilfeldig(77);
    return Float32Array.from({ length: 65536 }, () => r());
})();
export function stoy(x: number, y: number) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const u = x - ix;
    const v = y - iy;
    const a = u * u * (3 - 2 * u);
    const b = v * v * (3 - 2 * v);
    const h = (i: number, j: number) => TAB[((i & 255) << 8) | (j & 255)];
    const p = h(ix, iy) * (1 - a) + h(ix + 1, iy) * a;
    const q = h(ix, iy + 1) * (1 - a) + h(ix + 1, iy + 1) * a;
    return p * (1 - b) + q * b;
}
function fbm(x: number, y: number, okt: number) {
    let s = 0;
    let a = 0.5;
    for (let i = 0; i < okt; i++) {
        s += stoy(x, y) * a;
        x = x * 2.03 + 17.1;
        y = y * 2.03 + 9.7;
        a /= 2;
    }
    return s;
}
function regnFjell(x: number, y: number) {
    let best = 0;
    for (const f of K.natur.fjell)
        for (let i = 0; i + 3 < f.p.length; i += 2) {
            const [ax, ay, bx, by] = [f.p[i], f.p[i + 1], f.p[i + 2], f.p[i + 3]];
            const dx = bx - ax;
            const dy = by - ay;
            const t = Math.max(
                0,
                Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))
            );
            const d2 = (x - ax - dx * t) ** 2 + (y - ay - dy * t) ** 2;
            const h = f.hoyde * Math.exp(-d2 / (f.bredde * f.bredde));
            if (h > best) best = h;
        }
    return best;
}

// Fjellhøyden regnes ut i et grovt rutenett og hentes derfra, for den trengs hundretusener av ganger
const FR = 12;
const FX = -520;
const FY = -520;
let FB = 230;
let FH = 170;
let fjellnett: Float32Array | null = null;
/** 0 på flat mark, 1 midt i den høyeste fjellkjeden. */
function fjellhoyde(x: number, y: number) {
    if (!fjellnett) {
        fjellnett = new Float32Array(FB * FH);
        for (let j = 0; j < FH; j++)
            for (let i = 0; i < FB; i++)
                fjellnett[j * FB + i] = regnFjell(FX + i * FR, FY + j * FR);
    }
    const u = Math.max(0, Math.min(FB - 1.01, (x - FX) / FR));
    const v = Math.max(0, Math.min(FH - 1.01, (y - FY) / FR));
    const [i, j] = [u | 0, v | 0];
    const [a, b, k] = [u - i, v - j, j * FB + i];
    return (
        (fjellnett[k] * (1 - a) + fjellnett[k + 1] * a) * (1 - b) +
        (fjellnett[k + FB] * (1 - a) + fjellnett[k + FB + 1] * a) * b
    );
}

/** Tegner en form i lite format og svarer på om et punkt ligger inni den. */
function maske(u: Utsnitt, mal: (g: C) => void) {
    const k = 0.5;
    const l = document.createElement('canvas');
    l.width = Math.ceil((u.x1 - u.x0) * k);
    l.height = Math.ceil((u.y1 - u.y0) * k);
    const g = l.getContext('2d', { willReadFrequently: true })!;
    g.setTransform(k, 0, 0, k, -u.x0 * k, -u.y0 * k);
    g.lineJoin = g.lineCap = 'round';
    mal(g);
    const d = g.getImageData(0, 0, l.width, l.height).data;
    return (x: number, y: number) => {
        // Rett utenfor skjermen gjelder det samme som ved kanten
        const i = Math.max(0, Math.min(l.width - 1, ((x - u.x0) * k) | 0));
        const j = Math.max(0, Math.min(l.height - 1, ((y - u.y0) * k) | 0));
        return d[(j * l.width + i) * 4 + 3] > 127;
    };
}

type Farge = [number, number, number];
const bland = (a: Farge, b: Farge, t: number): Farge => {
    const k = Math.max(0, Math.min(1, t));
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
};

/** To malte flater i ett: landet med skygge i dalene, og havet med vannfarge som flyter ut. */
function flater(u: Utsnitt) {
    const rute = 3;
    const w = Math.ceil((u.x1 - u.x0) / rute) + 1;
    const h = Math.ceil((u.y1 - u.y0) / rute) + 1;
    const H = new Float32Array(w * h);
    const M = new Float32Array(w * h);
    for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
            const x = u.x0 + i * rute;
            const y = u.y0 + j * rute;
            const m = fjellhoyde(x, y);
            M[j * w + i] = m;
            const rygg = m > 0.03 ? 1 - Math.abs(fbm(x / 46 + 5, y / 46, 4) * 2.1 - 1) : 0;
            H[j * w + i] = fbm(x / 95, y / 95, 4) * 20 + m * rygg * 52;
        }
    const lag = () => {
        const l = document.createElement('canvas');
        l.width = w;
        l.height = h;
        const c = l.getContext('2d')!;
        return { l, c, d: c.createImageData(w, h) };
    };
    const land = lag();
    const hav = lag();
    for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
            const k = j * w + i;
            const x = u.x0 + i * rute;
            const y = u.y0 + j * rute;
            const dx = H[j * w + Math.min(w - 1, i + 1)] - H[j * w + Math.max(0, i - 1)];
            const dy = H[Math.min(h - 1, j + 1) * w + i] - H[Math.max(0, j - 1) * w + i];
            const lys = Math.max(-1, Math.min(1, (dx * 0.8 + dy) / 9));
            const fukt = fbm(x / 170 + 40, y / 170 + 8, 3);
            let f = bland([239, 222, 176], [186, 190, 128], (fukt - 0.38) * 3.4);
            f = bland(f, [214, 178, 118], (0.4 - fukt) * 3);
            f = bland(f, [196, 160, 112], M[k] * 1.25);
            f = bland(f, [150, 152, 120], Math.max(0, (330 - y - K.sor) / 900));
            if (K.varmt && y > K.varmt[0] - 200) {
                const [v, o] = K.varmt;
                f = bland(f, [232, 204, 138], Math.min(0.55, (y - v + 200) / 700));
                f = bland(f, [240, 212, 150], Math.min(0.9, (y - o + (fukt - 0.5) * 260) / 120));
            }
            const s = lys > 0 ? 1 + lys * 0.2 : 1 + lys * 0.42;
            land.d.data.set([f[0] * s, f[1] * s, f[2] * s, 255], k * 4);
            const n = fbm(x / 210 + 90, y / 130 + 3, 4);
            const v = stoy(x / 9, y / 3.4) * 0.5 + stoy(x / 23, y / 7) * 0.5;
            const q = bland([78, 128, 132], [132, 170, 158], (n - 0.3) * 2.4);
            const b = 0.95 + v * 0.1;
            hav.d.data.set([q[0] * b, q[1] * b, q[2] * b, 255], k * 4);
        }
    land.c.putImageData(land.d, 0, 0);
    hav.c.putImageData(hav.d, 0, 0);
    return { land: land.l, hav: hav.l, bredde: w * rute, hoyde: h * rute };
}

// --- Små tegninger -------------------------------------------------------------------

const strek = (c: C, b: number, f = SEPIA) => {
    c.strokeStyle = f;
    c.lineWidth = b;
    c.stroke();
};

function fjell(c: C, x: number, y: number, s: number, r: () => number, sno: boolean) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    const topp = -27 - r() * 9;
    const tx = -2 + r() * 5;
    const v = [
        [-24, 8],
        [-17, -3 - r() * 4],
        [-11, -8 - r() * 5],
        [-6, topp * 0.68],
        [tx, topp],
    ];
    const h = [
        [tx + 5, topp * 0.74],
        [11, -11 - r() * 5],
        [17, -5 - r() * 3],
        [25, 8],
    ];
    const fot = 4 + r() * 4;
    // Skyggen fjellet kaster
    c.beginPath();
    c.moveTo(tx, 8);
    c.lineTo(25, 8);
    c.lineTo(41, 13);
    c.quadraticCurveTo(20, 17, -6, 11);
    c.fillStyle = 'rgba(56,30,10,.2)';
    c.fill();
    c.beginPath();
    v.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b)));
    h.forEach(([a, b]) => c.lineTo(a, b));
    c.quadraticCurveTo(4, 13, -24, 8);
    const g = c.createLinearGradient(0, topp, 0, 10);
    g.addColorStop(0, '#f3e3bd');
    g.addColorStop(1, '#c9ab74');
    c.fillStyle = g;
    c.fill();
    // Skyggesiden, med en knudrete rygg ned fra toppen
    const rygg = [
        [tx, topp],
        [tx + 3, topp * 0.62],
        [tx - 2, topp * 0.34],
        [tx + 3, -2],
        [tx - 1, fot + 5],
    ];
    c.beginPath();
    rygg.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b)));
    c.lineTo(25, 8);
    [...h].reverse().forEach(([a, b]) => c.lineTo(a, b));
    c.closePath();
    c.fillStyle = 'rgba(104,70,38,.62)';
    c.fill();
    c.save();
    c.clip();
    c.beginPath();
    for (let i = 0; i < 9; i++) {
        c.moveTo(tx + i * 3.2, topp + i * 3.4);
        c.lineTo(tx - 7 + i * 3.6, 12);
    }
    strek(c, 0.7, 'rgba(48,26,10,.6)');
    c.restore();
    if (sno) {
        c.beginPath();
        c.moveTo(tx, topp);
        c.lineTo(tx - 6.5, topp * 0.68);
        c.lineTo(tx - 3.5, topp * 0.72);
        c.lineTo(tx - 1.5, topp * 0.54);
        c.lineTo(tx + 1.5, topp * 0.68);
        c.lineTo(tx + 5, topp * 0.6);
        c.lineTo(tx + 5, topp * 0.74);
        c.closePath();
        c.fillStyle = '#fffaf0';
        c.fill();
    }
    c.beginPath();
    v.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b)));
    h.forEach(([a, b]) => c.lineTo(a, b));
    strek(c, 1.5);
    c.beginPath();
    c.moveTo(-14, 3);
    c.lineTo(-9, -4);
    c.moveTo(-8, 6);
    c.lineTo(-4, -5);
    strek(c, 0.8, 'rgba(56,34,15,.6)');
    c.restore();
}

/** Trærne rundt Middelhavet: oliventre, sypress og palme. */
export function sortre(
    c: C,
    x: number,
    y: number,
    s: number,
    slag: 'oliven' | 'sypress' | 'palme',
    r: () => number
) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.beginPath();
    c.ellipse(4, 1, 7, 2.4, 0.15, 0, 7);
    c.fillStyle = 'rgba(50,34,10,.3)';
    c.fill();
    if (slag === 'sypress') {
        c.beginPath();
        c.moveTo(0, -24);
        c.bezierCurveTo(5, -16, 5, -5, 2, 0);
        c.lineTo(-2, 0);
        c.bezierCurveTo(-5, -5, -5, -16, 0, -24);
        c.closePath();
        c.fillStyle = ['#5c7348', '#4f6a44', '#667a4a'][(r() * 3) | 0];
        c.fill();
        strek(c, 1);
        c.beginPath();
        c.moveTo(0, -24);
        c.bezierCurveTo(5, -16, 5, -5, 2, 0);
        c.lineTo(0.5, 0);
        c.closePath();
        c.fillStyle = 'rgba(24,34,16,.4)';
        c.fill();
    } else if (slag === 'palme') {
        const b = (r() - 0.5) * 5;
        c.beginPath();
        c.moveTo(0, 1);
        c.quadraticCurveTo(b * 0.2, -10, b, -19);
        strek(c, 2.6);
        strek(c, 1.3, '#a9824a');
        for (let i = 0; i < 7; i++) {
            const a = Math.PI * (1.05 + (i / 6) * 0.9);
            const [ex, ey] = [b + Math.cos(a) * 11, -19 + Math.sin(a) * 5 + 6];
            c.beginPath();
            c.moveTo(b, -19);
            c.quadraticCurveTo(b + Math.cos(a) * 7, -25 + Math.sin(a) * 4, ex, ey);
            strek(c, 2.6, '#3e4a22');
            strek(c, 1.5, i % 2 ? '#8aa04f' : '#758d45');
        }
    } else {
        c.beginPath();
        c.moveTo(-1, 1);
        c.quadraticCurveTo(-2.5, -3, 0.5, -6);
        strek(c, 2);
        c.beginPath();
        c.ellipse(-3.4, -8, 4.4, 3.4, 0, 0, 7);
        c.ellipse(3.6, -8.5, 4.2, 3.2, 0, 0, 7);
        c.ellipse(0, -11, 4.6, 3.4, 0, 0, 7);
        strek(c, 1.7);
        c.fillStyle = ['#a3a872', '#959f68', '#aeae7a'][(r() * 3) | 0];
        c.fill();
        c.beginPath();
        c.ellipse(3.8, -7.4, 3.4, 2.4, 0, 0, 7);
        c.fillStyle = 'rgba(48,50,24,.32)';
        c.fill();
    }
    c.restore();
}

export function tre(c: C, x: number, y: number, s: number, gran: boolean, r: () => number) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.beginPath();
    c.ellipse(4, 1, 7, 2.4, 0.15, 0, 7);
    c.fillStyle = 'rgba(50,34,10,.3)';
    c.fill();
    c.beginPath();
    c.moveTo(0, 1);
    c.lineTo(0, -5);
    strek(c, 1.7);
    if (gran) {
        const g = ['#6f8a55', '#5f7c50', '#7a8c52'][(r() * 3) | 0];
        for (const [b, t, w] of [
            [-2, -11, 6],
            [-7, -15, 4.8],
            [-11, -20, 3.4],
        ]) {
            c.beginPath();
            c.moveTo(-w, b);
            c.lineTo(0, t);
            c.lineTo(w, b);
            c.closePath();
            c.fillStyle = g;
            c.fill();
            strek(c, 0.9);
            c.beginPath();
            c.moveTo(0, t);
            c.lineTo(w, b);
            c.lineTo(0.5, b);
            c.closePath();
            c.fillStyle = 'rgba(30,38,16,.42)';
            c.fill();
        }
    } else {
        const g = ['#93a05a', '#a39a50', '#7f9455', '#b08b45'][(r() * 4) | 0];
        c.beginPath();
        c.arc(-3.2, -8, 4, 0, 7);
        c.arc(3.2, -8, 4, 0, 7);
        c.arc(0, -12, 4.6, 0, 7);
        strek(c, 1.8);
        c.fillStyle = g;
        c.fill();
        c.beginPath();
        c.arc(3.4, -7.4, 3.3, 0, 7);
        c.arc(1.8, -11, 2.6, 0, 7);
        c.fillStyle = 'rgba(40,40,12,.33)';
        c.fill();
        c.beginPath();
        c.arc(-1.6, -13.4, 1.6, 0, 7);
        c.fillStyle = 'rgba(255,248,205,.5)';
        c.fill();
    }
    c.restore();
}

/** Et hus sett litt fra siden: lys gavl, mørk langside og tak. */
export function hus(
    c: C,
    x: number,
    y: number,
    b: number,
    h: number,
    tak: string,
    dybde = b * 0.7
) {
    const t = b * 0.75;
    c.lineJoin = 'round';
    c.beginPath();
    c.rect(x + b, y - h, dybde, h);
    c.fillStyle = '#c9ad7c';
    c.fill();
    strek(c, 0.9);
    c.beginPath();
    c.moveTo(x + b / 2, y - h - t);
    c.lineTo(x + b / 2 + dybde, y - h - t);
    c.lineTo(x + b + dybde + 1, y - h + 0.5);
    c.lineTo(x + b + 0.5, y - h + 0.5);
    c.closePath();
    c.fillStyle = tak;
    c.fill();
    c.fillStyle = 'rgba(40,14,4,.24)';
    c.fill();
    strek(c, 0.9);
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x, y - h);
    c.lineTo(x + b / 2, y - h - t);
    c.lineTo(x + b, y - h);
    c.lineTo(x + b, y);
    c.closePath();
    c.fillStyle = '#f8ebcb';
    c.fill();
    strek(c, 0.9);
    c.beginPath();
    c.moveTo(x - 0.9, y - h + 0.8);
    c.lineTo(x + b / 2, y - h - t);
    c.lineTo(x + b + 0.9, y - h + 0.8);
    strek(c, 1.5, tak);
    c.fillStyle = SEPIA;
    c.fillRect(x + b / 2 - 0.9, y - h * 0.55, 1.8, h * 0.55);
}

export function taarn(c: C, x: number, y: number, b: number, h: number, spir: number, tak: string) {
    c.lineJoin = 'round';
    const g = c.createLinearGradient(x, 0, x + b, 0);
    g.addColorStop(0, '#fbf0d3');
    g.addColorStop(0.55, '#e9d3a3');
    g.addColorStop(1, '#a98a5b');
    c.beginPath();
    c.rect(x, y - h, b, h);
    c.fillStyle = g;
    c.fill();
    strek(c, 0.9);
    c.beginPath();
    c.moveTo(x - 1, y - h);
    c.lineTo(x + b / 2, y - h - spir);
    c.lineTo(x + b + 1, y - h);
    c.closePath();
    c.fillStyle = tak;
    c.fill();
    strek(c, 0.9);
    c.beginPath();
    c.moveTo(x + b / 2, y - h - spir);
    c.lineTo(x + b + 1, y - h);
    c.lineTo(x + b / 2 + 0.4, y - h);
    c.closePath();
    c.fillStyle = 'rgba(30,10,4,.3)';
    c.fill();
    c.fillStyle = SEPIA;
    c.fillRect(x + b / 2 - 0.7, y - h + 2.5, 1.4, 3);
}

export function moelle(c: C, x: number, y: number, v: number) {
    c.beginPath();
    c.moveTo(x - 4, y);
    c.lineTo(x - 2.6, y - 11);
    c.lineTo(x + 2.6, y - 11);
    c.lineTo(x + 4, y);
    c.closePath();
    c.fillStyle = '#ecd8aa';
    c.fill();
    strek(c, 0.9);
    c.beginPath();
    c.moveTo(x - 3.4, y - 11);
    c.lineTo(x, y - 15);
    c.lineTo(x + 3.4, y - 11);
    c.closePath();
    c.fillStyle = '#8c3a22';
    c.fill();
    strek(c, 0.9);
    c.save();
    c.translate(x, y - 11.5);
    c.rotate(v);
    for (let i = 0; i < 4; i++) {
        c.rotate(Math.PI / 2);
        c.beginPath();
        c.rect(0, 1.5, 2.6, 7.5);
        c.fillStyle = '#fbf2da';
        c.fill();
        strek(c, 0.7);
    }
    c.restore();
}

/** Åkerlapper i ulike farger, med plogfurer. */
export function aaker(c: C, x: number, y: number, r: () => number) {
    c.save();
    c.translate(x, y);
    c.rotate(-0.25 + r() * 0.5);
    for (let i = 0; i < 3; i++) {
        const a = -20 + i * 13 + r() * 2;
        const b = 11 + r() * 2;
        const h = 9 + r() * 6;
        c.save();
        c.beginPath();
        c.moveTo(a, -h / 2);
        c.lineTo(a + b, -h / 2 + 1.5);
        c.lineTo(a + b + 2, h / 2);
        c.lineTo(a + 1, h / 2 - 1);
        c.closePath();
        c.fillStyle = ['#dcb657', '#b7b667', '#cfa25a', '#e6cd83'][(r() * 4) | 0];
        c.fill();
        strek(c, 0.7, 'rgba(56,34,15,.55)');
        c.clip();
        c.beginPath();
        for (let k = -h; k < h; k += 2.4) {
            c.moveTo(a - 2, k);
            c.lineTo(a + b + 4, k + 1.5);
        }
        strek(c, 0.5, 'rgba(56,34,15,.4)');
        c.restore();
    }
    c.restore();
}

function kompass(c: C, x: number, y: number) {
    c.save();
    c.translate(x, y);
    const g = c.createRadialGradient(-10, -14, 10, 0, 0, 82);
    g.addColorStop(0, 'rgba(255,248,222,.95)');
    g.addColorStop(1, 'rgba(226,200,146,.92)');
    c.beginPath();
    c.arc(3, 6, 66, 0, 7);
    c.fillStyle = 'rgba(20,34,34,.3)';
    c.fill();
    c.beginPath();
    c.arc(0, 0, 66, 0, 7);
    c.fillStyle = g;
    c.fill();
    strek(c, 2);
    for (const [r, b] of [
        [61, 0.8],
        [51, 1.4],
        [27, 0.8],
    ]) {
        c.beginPath();
        c.arc(0, 0, r, 0, 7);
        strek(c, b);
    }
    for (let i = 0; i < 64; i++) {
        if (i % 2) continue;
        c.beginPath();
        c.arc(0, 0, 56, (i * Math.PI) / 32, ((i + 1) * Math.PI) / 32);
        strek(c, 9, i % 4 ? 'rgba(140,46,28,.75)' : 'rgba(56,34,15,.75)');
    }
    for (const [n, l, b, o, f] of [
        [8, 47, 6, Math.PI / 8, '#b98b3c'],
        [4, 58, 11, Math.PI / 4, '#2f5a68'],
        [4, 84, 14, 0, '#9c2f1c'],
    ] as const)
        for (let i = 0; i < n; i++) {
            c.save();
            c.rotate(o + (i * 2 * Math.PI) / n);
            for (const s of [-1, 1]) {
                c.beginPath();
                c.moveTo(0, 0);
                c.lineTo(b * s, -b);
                c.lineTo(0, -l);
                c.closePath();
                c.fillStyle = s < 0 ? '#fbf0d2' : f;
                c.fill();
                strek(c, 1.1);
            }
            c.restore();
        }
    c.beginPath();
    c.arc(0, 0, 7, 0, 7);
    c.fillStyle = '#d9a441';
    c.fill();
    strek(c, 1.2);
    c.beginPath();
    c.arc(-2, -2, 2, 0, 7);
    c.fillStyle = '#fff3c8';
    c.fill();
    // Fransk lilje mot nord
    c.translate(0, -90);
    c.beginPath();
    c.moveTo(0, -19);
    c.quadraticCurveTo(7, -9, 2, 0);
    c.lineTo(-2, 0);
    c.quadraticCurveTo(-7, -9, 0, -19);
    c.moveTo(3, -1);
    c.quadraticCurveTo(13, -4, 12, -12);
    c.quadraticCurveTo(6, -10, 3, -1);
    c.moveTo(-3, -1);
    c.quadraticCurveTo(-13, -4, -12, -12);
    c.quadraticCurveTo(-6, -10, -3, -1);
    c.fillStyle = '#9c2f1c';
    c.fill();
    strek(c, 1);
    c.restore();
}

/** Sjøorm med skjell, i bukter opp av vannet. */
export function sjoorm(c: C, x: number, y: number, s: number) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.lineJoin = c.lineCap = 'round';
    const kropp = (lag: () => void) => {
        lag();
        const g = c.createLinearGradient(0, -44, 0, 8);
        g.addColorStop(0, '#a5ae62');
        g.addColorStop(0.6, '#6d8148');
        g.addColorStop(1, '#3d5a48');
        c.fillStyle = g;
        c.fill();
        strek(c, 1.6);
    };
    for (const [bx, r] of [
        [42, 12],
        [6, 18],
    ]) {
        kropp(() => {
            c.beginPath();
            c.arc(bx, 4, r, Math.PI, 0);
            c.arc(bx, 4, r - 9.5, 0, Math.PI, true);
            c.closePath();
        });
        for (let a = 3.35; a < 6.1; a += 0.3) {
            c.beginPath();
            c.arc(bx + Math.cos(a) * (r - 4.5), 4 + Math.sin(a) * (r - 4.5), 2.4, a - 1.2, a + 1.2);
            strek(c, 0.8, 'rgba(40,40,14,.7)');
            c.beginPath();
            c.moveTo(bx + Math.cos(a) * r, 4 + Math.sin(a) * r);
            c.lineTo(bx + Math.cos(a + 0.12) * (r + 4), 4 + Math.sin(a + 0.12) * (r + 4));
            c.lineTo(bx + Math.cos(a + 0.2) * r, 4 + Math.sin(a + 0.2) * r);
            c.fillStyle = '#b5482c';
            c.fill();
            strek(c, 0.7);
        }
    }
    kropp(() => {
        c.beginPath();
        c.moveTo(-20, 6);
        c.bezierCurveTo(-21, -16, -14, -34, -30, -45);
        c.quadraticCurveTo(-39, -49, -46, -43);
        c.lineTo(-60, -37);
        c.quadraticCurveTo(-62, -33, -57, -32);
        c.lineTo(-46, -33);
        c.lineTo(-57, -28);
        c.quadraticCurveTo(-56, -25, -50, -25);
        c.quadraticCurveTo(-40, -25, -35, -30);
        c.bezierCurveTo(-29, -18, -36, -8, -34, 6);
        c.closePath();
    });
    for (let i = 0; i < 6; i++) {
        c.beginPath();
        c.arc(-26 - Math.sin(i / 2) * 2, -1 - i * 5.5, 3, 0.4, 2.7);
        strek(c, 0.8, 'rgba(40,40,14,.7)');
    }
    c.beginPath();
    c.moveTo(-30, -45);
    c.lineTo(-22, -52);
    c.lineTo(-23, -40);
    c.lineTo(-15, -38);
    c.lineTo(-20, -30);
    c.lineTo(-14, -24);
    c.lineTo(-20, -20);
    c.fillStyle = '#b5482c';
    c.fill();
    strek(c, 1);
    c.beginPath();
    c.arc(-44, -39, 2.6, 0, 7);
    c.fillStyle = '#ffe9a6';
    c.fill();
    strek(c, 0.9);
    c.beginPath();
    c.arc(-44.6, -39, 1, 0, 7);
    c.fillStyle = SEPIA;
    c.fill();
    c.beginPath();
    c.moveTo(-57, -31);
    c.quadraticCurveTo(-66, -29, -69, -34);
    c.moveTo(-65, -30.5);
    c.lineTo(-70, -26);
    strek(c, 1.4, '#a3281a');
    kropp(() => {
        c.beginPath();
        c.moveTo(60, 6);
        c.quadraticCurveTo(72, 0, 70, -12);
        c.lineTo(60, -20);
        c.quadraticCurveTo(70, -21, 74, -16);
        c.quadraticCurveTo(80, -24, 88, -22);
        c.lineTo(78, -11);
        c.quadraticCurveTo(80, 1, 68, 6);
        c.closePath();
    });
    // Skum der kroppen går ned i vannet
    for (const [a, b] of [
        [-27, 15],
        [-8, 9],
        [20, 9],
        [34, 8],
        [50, 8],
        [65, 11],
    ]) {
        c.beginPath();
        c.ellipse(a, 6, b, 2.6, 0, 0, 7);
        c.fillStyle = 'rgba(235,246,232,.85)';
        c.fill();
        c.beginPath();
        c.ellipse(a, 8, b + 4, 2.6, 0, 0.2, 2.9);
        strek(c, 0.8, 'rgba(24,56,58,.6)');
    }
    c.restore();
}

export function hval(c: C, x: number, y: number, s: number) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.lineJoin = c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-34, 5);
    c.quadraticCurveTo(-36, -16, -12, -19);
    c.quadraticCurveTo(14, -20, 27, -2);
    c.quadraticCurveTo(36, 0, 38, -10);
    c.lineTo(30, -19);
    c.quadraticCurveTo(40, -20, 42, -14);
    c.quadraticCurveTo(48, -22, 55, -17);
    c.lineTo(46, -9);
    c.quadraticCurveTo(44, 5, 30, 6);
    c.closePath();
    const g = c.createLinearGradient(0, -20, 0, 6);
    g.addColorStop(0, '#7e9aa0');
    g.addColorStop(1, '#33525c');
    c.fillStyle = g;
    c.fill();
    strek(c, 1.5);
    c.beginPath();
    for (let i = 0; i < 5; i++) {
        c.moveTo(-30 + i * 3, 5);
        c.quadraticCurveTo(-26 + i * 5, -2, -12 + i * 4, -3 + i);
    }
    strek(c, 0.7, 'rgba(240,248,240,.6)');
    c.beginPath();
    c.arc(-22, -6, 1.8, 0, 7);
    c.fillStyle = '#fff3cf';
    c.fill();
    strek(c, 0.9);
    c.beginPath();
    for (const a of [-1, 1]) {
        c.moveTo(-14, -20);
        c.bezierCurveTo(-14, -34, -14 + a * 10, -40, -14 + a * 14, -28);
        c.moveTo(-14, -20);
        c.bezierCurveTo(-14, -30, -14 + a * 4, -36, -14 + a * 7, -30);
    }
    strek(c, 3.4, 'rgba(236,247,238,.9)');
    strek(c, 0.9, 'rgba(24,56,58,.8)');
    for (const [a, b] of [
        [-16, 22],
        [22, 18],
    ]) {
        c.beginPath();
        c.ellipse(a, 6, b, 3, 0, 0, 7);
        c.fillStyle = 'rgba(235,246,232,.85)';
        c.fill();
        c.beginPath();
        c.ellipse(a, 8.5, b + 4, 3, 0, 0.2, 2.9);
        strek(c, 0.8, 'rgba(24,56,58,.6)');
    }
    c.restore();
}

/** Tittelskilt med rullede ender, våpenskjold og målestokk. */
function skilt(c: C, { x, y, tittel, under }: Kartpynt['skilt']) {
    c.save();
    c.translate(x, y);
    c.lineJoin = c.lineCap = 'round';
    for (const s of [-1, 1]) {
        c.save();
        c.scale(s, 1);
        c.beginPath();
        c.moveTo(118, -22);
        c.lineTo(168, -34);
        c.lineTo(154, -8);
        c.lineTo(170, 18);
        c.lineTo(118, 26);
        c.closePath();
        c.fillStyle = '#c59a5c';
        c.fill();
        strek(c, 1.7);
        c.beginPath();
        c.moveTo(118, 26);
        c.lineTo(140, 34);
        c.lineTo(140, 20);
        c.closePath();
        c.fillStyle = '#7a5227';
        c.fill();
        strek(c, 1.4);
        c.restore();
    }
    c.save();
    c.shadowColor = 'rgba(40,20,4,.55)';
    c.shadowBlur = 16;
    c.shadowOffsetY = 8;
    c.beginPath();
    c.moveTo(-140, -34);
    c.quadraticCurveTo(0, -50, 140, -34);
    c.lineTo(140, 34);
    c.quadraticCurveTo(0, 18, -140, 34);
    c.closePath();
    const g = c.createLinearGradient(-140, 0, 140, 0);
    g.addColorStop(0, '#dcbd83');
    g.addColorStop(0.12, '#f9edca');
    g.addColorStop(0.5, '#fdf4d8');
    g.addColorStop(0.88, '#f3e1b4');
    g.addColorStop(1, '#cfa968');
    c.fillStyle = g;
    c.fill();
    c.restore();
    c.beginPath();
    c.moveTo(-140, -34);
    c.quadraticCurveTo(0, -50, 140, -34);
    c.lineTo(140, 34);
    c.quadraticCurveTo(0, 18, -140, 34);
    c.closePath();
    strek(c, 2.2);
    c.beginPath();
    c.moveTo(-133, -28);
    c.quadraticCurveTo(0, -43, 133, -28);
    c.moveTo(-133, 26);
    c.quadraticCurveTo(0, 11, 133, 26);
    strek(c, 0.9);
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    c.fillStyle = '#8c2a18';
    c.font = `${tittel.length > 15 ? 22 : tittel.length > 13 ? 26 : tittel.length > 8 ? 31 : 38}px ${KARTSKRIFT}`;
    c.letterSpacing = tittel.length > 13 ? '1.5px' : tittel.length > 8 ? '3px' : '5px';
    c.fillText(tittel, 2, -4);
    c.letterSpacing = '0px';
    c.fillStyle = SEPIA;
    c.font = `italic 15px ${KARTSKRIFT}`;
    c.fillText(under, 0, 14);
    // Lübecks farger: hvitt over rødt
    c.beginPath();
    c.moveTo(-17, -78);
    c.lineTo(17, -78);
    c.lineTo(17, -60);
    c.quadraticCurveTo(16, -44, 0, -37);
    c.quadraticCurveTo(-16, -44, -17, -60);
    c.closePath();
    c.fillStyle = '#fbf2da';
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = '#a62c1b';
    c.fillRect(-20, -59, 40, 30);
    c.fillStyle = 'rgba(40,10,4,.2)';
    c.fillRect(3, -80, 20, 50);
    c.restore();
    strek(c, 2);
    c.restore();
}

function navn(
    c: C,
    t: string,
    x: number,
    y: number,
    str: number,
    v: number,
    luft: number,
    hav = false
) {
    c.save();
    c.translate(x, y);
    c.rotate(v);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `${hav ? 'italic ' : ''}${str}px ${KARTSKRIFT}`;
    c.letterSpacing = `${luft}px`;
    c.lineJoin = 'round';
    c.strokeStyle = hav ? 'rgba(168,200,186,.4)' : 'rgba(250,236,200,.8)';
    c.lineWidth = 5;
    c.strokeText(t, luft / 2, 0);
    c.fillStyle = hav ? 'rgba(12,44,52,.85)' : 'rgba(74,36,12,.9)';
    c.fillText(t, luft / 2, 0);
    c.restore();
}

// --- Hele kartet -------------------------------------------------------------------------

interface Ting {
    x: number;
    y: number;
    mal: () => void;
}

const HANSA_NAVN: Kartpynt['navn'] = [
    ['NORGE', 588, 238, 31, -0.95, 7],
    ['SVERIGE', 796, 268, 32, -1.2, 11],
    ['DANMARK', 601, 494, 18, -1.42, 3],
    ['ENGLAND', 120, 582, 26, 0.8, 4],
    ['DET TYSK-ROMERSKE RIKET', 640, 792, 27, -0.04, 6],
    ['POLEN', 1010, 676, 30, 0.04, 10],
    ['LITAUEN', 1240, 560, 31, -0.1, 12],
    ['Nordsjøen', 312, 474, 34, -0.06, 3, true],
    ['Østersjøen', 902, 420, 27, -1.2, 3, true],
];
const HANSA: Kartpynt = {
    natur: hansaNatur,
    byer: hansaKart.byer.filter((b) => !b.id.startsWith('hav')),
    navn: HANSA_NAVN,
    skilt: { x: 1262, y: 742, tittel: 'HANSAEN', under: 'Handelsbyene i nord' },
    kompass: { x: 300, y: 330 },
    sjoorm: { x: 966, y: 152 },
    hval: { x: 120, y: 270 },
    sor: 0,
    luft: 1,
};
/** Kartet som males akkurat nå. */
let K = HANSA;

/** Under navnene står det ikke noe, så de alltid kan leses. */
const underNavn = (x: number, y: number) =>
    K.navn.some(([t, nx, ny, str, v, luft]) => {
        const [dx, dy] = [x - nx, y - 5 - ny];
        const [a, d] = [dx * Math.cos(v) + dy * Math.sin(v), dy * Math.cos(v) - dx * Math.sin(v)];
        return Math.abs(a) < (t.length * (str * 0.66 + luft)) / 2 + 8 && Math.abs(d) < str * 0.72;
    });
/** Holder byene, varene over dem og tittelskiltet fritt. */
const opptatt = (x: number, y: number) =>
    underNavn(x, y) ||
    K.byer.some(
        (b) => Math.abs(b.x - x) < 62 * K.luft && y > b.y - 82 * K.luft && y < b.y + 72 * K.luft
    ) ||
    (Math.abs(x - K.skilt.x) < 188 && y > K.skilt.y - 92 && y < K.skilt.y + 62);

export function malHansakart(c: C, landSti: Path2D, u: Utsnitt, pynt = HANSA) {
    if (K !== pynt) fjellnett = null;
    K = pynt;
    // Store kart trenger et større nett over fjellene
    const [fb, fh] = [Math.ceil((u.x1 - FX) / FR) + 2, Math.ceil((u.y1 - FY) / FR) + 2];
    if (fb > FB || fh > FH) {
        [FB, FH] = [Math.max(fb, FB), Math.max(fh, FH)];
        fjellnett = null;
    }
    const natur = K.natur;
    const [KX, KY] = [K.kompass.x, K.kompass.y];
    const r = tilfeldig(1361);
    const m = c.getTransform();
    const inne = maske(u, (g) => g.fill(landSti));
    const luftig = (x: number, y: number, l: number) =>
        inne(x, y) && inne(x - l, y) && inne(x + l, y) && inne(x, y - l) && inne(x, y + l / 2);
    const [b, h] = [u.x1 - u.x0, u.y1 - u.y0];
    const flate = flater(u);

    // Havet
    c.drawImage(flate.hav, u.x0, u.y0, flate.bredde, flate.hoyde);
    c.lineJoin = c.lineCap = 'round';
    for (let i = 9; i > 0; i--) {
        c.strokeStyle = 'rgba(206,226,192,.085)';
        c.lineWidth = i * 13;
        c.stroke(landSti);
    }
    // Kompasslinjer på kryss og tvers, som på ekte sjøkart
    c.save();
    for (const [x, y] of [
        [KX, KY],
        ...(K.linjer ?? [
            [985, 60],
            [870, 480],
        ]),
    ])
        for (let i = 0; i < 32; i++) {
            const a = (i * Math.PI) / 16;
            c.beginPath();
            c.moveTo(x, y);
            c.lineTo(x + Math.cos(a) * 2600, y + Math.sin(a) * 2600);
            strek(c, 0.8, i % 4 ? 'rgba(20,48,54,.13)' : 'rgba(132,44,26,.3)');
        }
    c.restore();

    // Kystlinjer i gravyr: tynne streker som følger landet utover
    const px = Math.abs(m.a);
    const grav = document.createElement('canvas');
    grav.width = c.canvas.width;
    grav.height = c.canvas.height;
    const gc = grav.getContext('2d')!;
    gc.setTransform(m);
    gc.lineJoin = 'round';
    for (const [w, a, t] of [
        [58, 0.22, 1],
        [44, 0.3, 1],
        [32, 0.4, 1.1],
        [21.5, 0.52, 1.2],
        [12.5, 0.68, 1.3],
    ]) {
        const tykk = Math.max(t, 0.9 / px);
        gc.globalCompositeOperation = 'source-over';
        gc.strokeStyle = `rgba(18,58,66,${a})`;
        gc.lineWidth = w;
        gc.stroke(landSti);
        gc.globalCompositeOperation = 'destination-out';
        gc.strokeStyle = '#000';
        gc.lineWidth = w - tykk * 2;
        gc.stroke(landSti);
    }
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(grav, 0, 0);
    c.setTransform(m);
    c.restore();

    // Krusninger på åpent hav, med lys kam og mørk dal
    for (let y = u.y0; y < u.y1; y += 27)
        for (let x = u.x0 + ((y / 27) % 2) * 26; x < u.x1; x += 52) {
            const a = x + (r() - 0.5) * 30;
            const d = y + (r() - 0.5) * 16;
            if (r() < 0.42 || inne(a, d) || inne(a - 42, d) || inne(a + 42, d) || inne(a, d + 34))
                continue;
            if (inne(a, d - 34) || Math.hypot(a - KX, d - KY) < 118) continue;
            const l = 7 + r() * 5;
            for (const [o, f] of [
                [1.6, 'rgba(232,244,224,.5)'],
                [0, 'rgba(16,54,62,.55)'],
            ] as const) {
                c.beginPath();
                c.moveTo(a - l, d + o);
                c.quadraticCurveTo(a - l / 2, d - 5 + o, a, d + o);
                c.quadraticCurveTo(a + l / 2, d - 5 + o, a + l, d + o);
                strek(c, 1.1, f);
            }
        }

    // Landet løftes opp fra havet
    c.save();
    c.shadowColor = 'rgba(8,30,36,.75)';
    c.shadowBlur = 13 * px;
    c.shadowOffsetX = 3 * px;
    c.shadowOffsetY = 6 * px;
    c.fillStyle = '#dcc48d';
    c.fill(landSti);
    c.restore();
    c.save();
    c.clip(landSti);
    c.drawImage(flate.land, u.x0, u.y0, flate.bredde, flate.hoyde);
    for (const [w, f] of [
        [44, 'rgba(176,112,44,.13)'],
        [26, 'rgba(168,92,34,.17)'],
        [11, 'rgba(255,244,206,.4)'],
    ] as const) {
        c.strokeStyle = f;
        c.lineWidth = w;
        c.stroke(landSti);
    }
    c.restore();
    c.save();
    c.translate(1.4, 1.8);
    c.strokeStyle = 'rgba(40,20,6,.55)';
    c.lineWidth = 2.2;
    c.stroke(landSti);
    c.restore();
    c.strokeStyle = SEPIA;
    c.lineWidth = 1.5;
    c.stroke(landSti);

    // Elver og innsjøer
    const myk = (p: number[], lukket: boolean) => {
        const n = p.length / 2;
        const s = new Path2D();
        const at = (i: number) => [p[((i + n) % n) * 2], p[((i + n) % n) * 2 + 1]];
        if (lukket) {
            const [a, d] = [at(n - 1), at(0)];
            s.moveTo((a[0] + d[0]) / 2, (a[1] + d[1]) / 2);
            for (let i = 0; i < n; i++) {
                const [q, e] = [at(i), at(i + 1)];
                s.quadraticCurveTo(q[0], q[1], (q[0] + e[0]) / 2, (q[1] + e[1]) / 2);
            }
        } else {
            s.moveTo(p[0], p[1]);
            for (let i = 0; i + 1 < n; i++) {
                const [a, d] = [at(i), at(i + 1)];
                const l = Math.hypot(d[0] - a[0], d[1] - a[1]) || 1;
                const deler = Math.max(1, Math.round(l / 13));
                for (let k = 1; k <= deler; k++) {
                    const t = k / deler;
                    const o = (k % 2 ? 1 : -1) * 4 * +(k < deler);
                    const t0 = t - 0.5 / deler;
                    s.quadraticCurveTo(
                        a[0] + (d[0] - a[0]) * t0 - ((d[1] - a[1]) / l) * o,
                        a[1] + (d[1] - a[1]) * t0 + ((d[0] - a[0]) / l) * o,
                        a[0] + (d[0] - a[0]) * t,
                        a[1] + (d[1] - a[1]) * t
                    );
                }
            }
        }
        return s;
    };
    const elver = natur.elver.map((p) => myk(p, false));
    const sjoer = natur.sjoer.map((p) => myk(p, true));
    c.save();
    c.clip(landSti);
    for (const [w, f] of [
        [5.4, 'rgba(46,34,14,.6)'],
        [3.2, '#8ab3ac'],
    ] as const) {
        c.strokeStyle = f;
        c.lineWidth = w;
        for (const s of elver) c.stroke(s);
    }
    for (const s of sjoer) {
        c.fillStyle = '#7ba8a4';
        c.fill(s);
        c.save();
        c.clip(s);
        c.strokeStyle = 'rgba(18,58,66,.35)';
        c.lineWidth = 9;
        c.stroke(s);
        c.strokeStyle = '#7ba8a4';
        c.lineWidth = 6.4;
        c.stroke(s);
        c.restore();
        c.strokeStyle = SEPIA;
        c.lineWidth = 1.4;
        c.stroke(s);
    }
    c.restore();
    // Sant når punktet ligger i eller tett ved en elv eller innsjø
    const vaatt = maske(u, (g) => {
        g.lineWidth = 22;
        for (const e of elver) g.stroke(e);
        for (const e of sjoer) {
            g.fill(e);
            g.stroke(e);
        }
    });

    /** Hvor mye glissere skogen er: litt ved Middelhavet, og nesten ingen i ørkenen. */
    const torrhet = (y: number) =>
        !K.varmt ? 0 : y > K.varmt[1] ? 0.2 : Math.max(0, Math.min(0.04, (y - K.varmt[0]) / 4000));
    // Landskapet. Alt sorteres nedover, så det som står nærmest dekker det bak.
    const ting: Ting[] = [];
    // Det som er satt, ligger i ruter, så bare de nærmeste må sjekkes. Ingenting trenger mer luft enn én rute
    const RUTE = 46;
    const tatt = new Map<number, [number, number, number][]>();
    const rute = (x: number, y: number) => Math.floor(y / RUTE) * 4096 + Math.floor(x / RUTE);
    const ledig = (x: number, y: number, l: number) => {
        const k = rute(x, y);
        for (const j of [-4096, 0, 4096])
            for (let i = -1; i < 2; i++)
                for (const [a, d, q] of tatt.get(k + j + i) ?? [])
                    if ((a - x) ** 2 + ((d - y) * 1.35) ** 2 < Math.max(l, q) ** 2) return false;
        return true;
    };
    const proev = (
        n: number,
        l: number,
        ok: (x: number, y: number) => boolean,
        lag: (x: number, y: number) => () => void
    ) => {
        // Tettheten er den samme på alle skjermer
        const antall = (n * b * h) / 1_440_000;
        for (let i = 0; i < antall; i++) {
            const x = u.x0 + r() * b;
            const y = u.y0 + r() * h;
            if (!ok(x, y) || opptatt(x, y) || !ledig(x, y, l) || !luftig(x, y, l * 0.55)) continue;
            if (vaatt(x, y)) continue;
            const k = rute(x, y);
            const her = tatt.get(k);
            if (her) her.push([x, y, l]);
            else tatt.set(k, [[x, y, l]]);
            ting.push({ x, y, mal: lag(x, y) });
        }
    };
    proev(
        9000,
        24,
        (x, y) => fjellhoyde(x, y) > 0.24 + r() * 0.45,
        (x, y) => {
            const k = fjellhoyde(x, y);
            const s = 0.4 + k * 0.62 + r() * 0.34;
            return () => fjell(c, x, y, s, r, k > 0.62 || y < (K.sno ?? 150));
        }
    );
    proev(
        260,
        46,
        (x, y) => fjellhoyde(x, y) < 0.1 && y + K.sor > 260,
        (x, y) => {
            const t = r();
            return () => {
                c.beginPath();
                c.ellipse(x + 6, y + 1, 17, 4, 0.1, 0, 7);
                c.fillStyle = 'rgba(50,30,8,.22)';
                c.fill();
                if (t < 0.5) {
                    aaker(c, x, y + 12, r);
                    hus(c, x - 13, y, 6, 6, '#a4502f');
                    hus(c, x + 3, y + 1, 6, 5, '#8c6b35');
                    taarn(c, x - 3, y - 1, 4.6, 11, 9, '#4d6470');
                } else if (t < 0.72) {
                    aaker(c, x, y + 9, r);
                    moelle(c, x + 6, y + 1, 0.4 + r());
                    hus(c, x - 12, y + 1, 6, 5, '#a4502f');
                } else {
                    taarn(c, x - 13, y, 6, 14, 8, '#8c3a22');
                    hus(c, x - 6, y, 9, 9, '#8c3a22', 3);
                    taarn(c, x + 6, y, 6, 14, 8, '#8c3a22');
                }
            };
        }
    );
    proev(
        15000,
        9.5,
        (x, y) =>
            fbm(x / 74 + 11, y / 74 + 31, 3) >
                0.5 - (y + K.sor < 420 ? 0.05 : 0) + r() * 0.06 + torrhet(y) &&
            fjellhoyde(x, y) < 0.5,
        (x, y) => {
            const s = 0.68 + r() * 0.3;
            if (K.varmt && y > K.varmt[0] + (r() - 0.5) * 160) {
                const palme = y > K.varmt[1];
                const slag = palme ? 'palme' : r() < 0.3 ? 'sypress' : 'oliven';
                return () => sortre(c, x, y, s, slag, r);
            }
            const gran = r() < (y + K.sor < 330 ? 0.95 : y + K.sor < 520 ? 0.6 : 0.22);
            return () => tre(c, x, y, s, gran, r);
        }
    );
    proev(
        2600,
        24,
        (x, y) => fjellhoyde(x, y) < 0.3,
        (x, y) => () => {
            c.beginPath();
            for (const a of [-4, 0, 4]) {
                c.moveTo(x + a, y);
                c.lineTo(x + a * 1.5, y - 4 - r() * 2);
            }
            strek(c, 0.8, 'rgba(70,64,20,.6)');
        }
    );
    // Sanddyner der det nesten ikke regner
    if (K.varmt && u.y1 > K.varmt[1])
        proev(
            2200,
            30,
            (x, y) => y > K.varmt![1] + 60 && fjellhoyde(x, y) < 0.2,
            (x, y) => () => {
                const l = 9 + r() * 9;
                c.beginPath();
                c.moveTo(x - l, y);
                c.quadraticCurveTo(x - l * 0.2, y - 7, x + l, y);
                strek(c, 1, 'rgba(140,94,40,.55)');
            }
        );
    ting.sort((a, d) => a.y - d.y);
    for (const t of ting) t.mal();
    // Et tynt slør over landskapet, så byer, ruter og skip alltid er det tydeligste på kartet
    c.save();
    c.globalAlpha = 0.4;
    c.fillStyle = '#eddcae';
    c.fill(landSti);
    // Enda blekere rett rundt byene
    c.clip(landSti);
    c.globalAlpha = 1;
    for (const y of K.byer) {
        const g = c.createRadialGradient(y.x, y.y - 14, 24, y.x, y.y - 14, 104 * K.luft);
        g.addColorStop(0, 'rgba(240,224,182,.8)');
        g.addColorStop(1, 'rgba(240,224,182,0)');
        c.fillStyle = g;
        c.fillRect(y.x - 110 * K.luft, y.y - 14 - 110 * K.luft, 220 * K.luft, 220 * K.luft);
    }
    c.restore();

    // Navn, skapninger og pynt
    for (const n of K.navn) navn(c, ...n);
    kompass(c, KX, KY);
    sjoorm(c, K.sjoorm.x, K.sjoorm.y, 0.7);
    hval(c, K.hval.x, K.hval.y, 1.05);
    skilt(c, K.skilt);
}

/** Slitasje oppå alt: korn, mørke kanter og en målt ramme. Tegnes i piksler. */
export function malSlitasje(c: C, w: number, h: number, dpr: number, bareKorn = false) {
    const r = tilfeldig(9);
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    // Korn og fibre i pergamentet
    const flis = document.createElement('canvas');
    flis.width = flis.height = 256;
    const f = flis.getContext('2d')!;
    const d = f.createImageData(256, 256);
    for (let i = 0; i < 65536; i++) {
        const v = r() - 0.5;
        d.data.set(v > 0 ? [255, 246, 214, v * 44] : [44, 22, 4, -v * 52], i * 4);
    }
    f.putImageData(d, 0, 0);
    for (let i = 0; i < 90; i++) {
        const x = r() * 256;
        const y = r() * 256;
        const a = r() * 6.3;
        f.beginPath();
        f.moveTo(x, y);
        f.quadraticCurveTo(
            x + Math.cos(a) * 8,
            y + Math.sin(a) * 8,
            x + Math.cos(a + 0.6) * 17,
            y + Math.sin(a + 0.6) * 17
        );
        strek(f, 0.6, r() > 0.5 ? 'rgba(255,248,220,.22)' : 'rgba(60,32,8,.17)');
    }
    c.fillStyle = c.createPattern(flis, 'repeat')!;
    c.fillRect(0, 0, w, h);
    if (bareKorn) return c.restore();
    // Mørke, brune kanter
    const g = c.createRadialGradient(w / 2, h / 2, h * 0.45, w / 2, h / 2, Math.hypot(w, h) * 0.54);
    g.addColorStop(0, 'rgba(70,34,6,0)');
    g.addColorStop(0.6, 'rgba(70,34,6,.12)');
    g.addColorStop(1, 'rgba(46,20,2,.62)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    // Gradert ramme
    const k = 8 * dpr;
    c.strokeStyle = PERGAMENT;
    c.lineWidth = k;
    c.strokeRect(k / 2, k / 2, w - k, h - k);
    c.fillStyle = SEPIA;
    const steg = 46 * dpr;
    for (let x = 0; x < w; x += steg * 2) {
        c.fillRect(x, 1.6 * dpr, steg, k - 3.2 * dpr);
        c.fillRect(x, h - k + 1.6 * dpr, steg, k - 3.2 * dpr);
    }
    for (let y = 0; y < h; y += steg * 2) {
        c.fillRect(1.6 * dpr, y, k - 3.2 * dpr, steg);
        c.fillRect(w - k + 1.6 * dpr, y, k - 3.2 * dpr, steg);
    }
    c.strokeStyle = SEPIA;
    c.lineWidth = 1.2 * dpr;
    c.strokeRect(k, k, w - k * 2, h - k * 2);
    c.restore();
}
