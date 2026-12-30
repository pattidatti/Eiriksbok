// Bildene på skiltene i byen. Den samme tegningen brukes på skiltet på huset, på kartet, i lista og i kompasset,
// så du kjenner igjen det du leter etter. Hver form er 32 ganger 32, tegnet nedenfra og opp.

import { bysted, type Skilt } from '../regler/byfolk';

/** Én flate: omrisset, fargen, og hvor mange lag den ligger foran platen. */
export type Flate = [vei: string, farge: string, lag: number];
/** En rund form av fire buer. */
const rund = (x: number, y: number, a: number, b = a) => {
    const k = 0.5523,
        n = (v: number) => +v.toFixed(2);
    return `M${n(x - a)} ${n(y)} C${n(x - a)} ${n(y - b * k)} ${n(x - a * k)} ${n(y - b)} ${n(x)} ${n(y - b)} C${n(x + a * k)} ${n(y - b)} ${n(x + a)} ${n(y - b * k)} ${n(x + a)} ${n(y)} C${n(x + a)} ${n(y + b * k)} ${n(x + a * k)} ${n(y + b)} ${n(x)} ${n(y + b)} C${n(x - a * k)} ${n(y + b)} ${n(x - a)} ${n(y + b * k)} ${n(x - a)} ${n(y)} Z`;
};
/** En rett list mellom to punkter. */
const list = (x0: number, y0: number, x1: number, y1: number, w: number) => {
    const l = Math.hypot(x1 - x0, y1 - y0),
        a = (((y1 - y0) / l) * w) / 2,
        b = (((x0 - x1) / l) * w) / 2,
        p = (x: number, y: number) => `${x.toFixed(2)} ${y.toFixed(2)}`;
    return `M${p(x0 + a, y0 + b)} L${p(x1 + a, y1 + b)} L${p(x1 - a, y1 - b)} L${p(x0 - a, y0 - b)} Z`;
};
const STAAL = '#dfe5f0',
    LYS = '#fff3d6',
    TRE = '#d79c5a',
    GULL = '#f5c451',
    ROD = '#e8523f';
export const SKILTTEGN: Record<Skilt, Flate[]> = {
    ambolt: [
        ['M9 26.6 L10.4 22.8 L13.4 19 L23 19 L25.4 22.8 L26.6 26.6 Z', '#b9c2d3', 1],
        [
            'M3 9.4 L29 9.4 L29 13.6 C28.6 16.6 25.8 18 22.6 18.4 L22.6 20.2 L14 20.2 L14 18.4 C8.6 17.6 4 14.6 3 9.4 Z',
            STAAL,
            2,
        ],
        ['M12 5 L22.6 4 L22.9 7.4 L12.3 8.4 Z', '#ff9b38', 2],
    ],
    skjold: [
        [list(5.4, 27.4, 26.2, 5.4, 2.2), STAAL, 1],
        [list(4.6, 22.2, 10.4, 27.8, 2.2), GULL, 2],
        [
            'M16 6 C19.4 8.2 22.8 9 26.4 9 C26.4 17.6 23.4 23.4 16 27.2 C8.6 23.4 5.6 17.6 5.6 9 C9.2 9 12.6 8.2 16 6 Z',
            ROD,
            2,
        ],
        ['M16 6 C19.4 8.2 22.8 9 26.4 9 C26.4 17.6 23.4 23.4 16 27.2 Z', LYS, 3],
        [rund(16, 15.6, 3.2), GULL, 4],
    ],
    kurv: [
        [rund(11.2, 10.4, 5.2), ROD, 1],
        [list(11.4, 6, 13.4, 3, 1.5), '#5f9a44', 1],
        [rund(20.8, 10.2, 5.8, 4.6), GULL, 1],
        ['M4.6 15 L27.4 15 L24.8 27.4 L7.2 27.4 Z', '#f0c684', 2],
        [list(6.4, 20.8, 25.6, 20.8, 1.7), '#b06f38', 3],
        ['M3 12.8 L29 12.8 L29 17 L3 17 Z', '#fff0cf', 3],
    ],
    mynt: [
        [rund(16, 16, 12.6), GULL, 1],
        [rund(16, 16, 9.6), '#ffe08a', 2],
        [
            'M16 8.2 L18.4 13.6 L23.8 16 L18.4 18.4 L16 23.8 L13.6 18.4 L8.2 16 L13.6 13.6 Z',
            '#b07a20',
            3,
        ],
    ],
    seng: [
        ['M3.4 7 L7.2 7 L7.2 26 L3.4 26 Z M25 13.4 L28.8 13.4 L28.8 26 L25 26 Z', TRE, 2],
        ['M6 17 L26.4 17 L26.4 22 L6 22 Z', LYS, 1],
        [rund(10.8, 15, 3.8, 2.7), '#ffffff', 2],
        ['M14 13.4 C18 11.8 23.6 12.4 26 14.2 L26 20.8 L14 20.8 Z', ROD, 2],
        ['M6 20.8 L26.4 20.8 L26.4 23.8 L6 23.8 Z', '#b97a3e', 3],
    ],
    hus: [
        ['M7.6 14.6 L24.4 14.6 L24.4 27.4 L7.6 27.4 Z', LYS, 1],
        ['M2.6 16.6 L16 3.8 L29.4 16.6 Z', ROD, 2],
        ['M13 27.4 L13 19.8 L19 19.8 L19 27.4 Z', '#8a4f2c', 2],
    ],
    kart: [
        ['M3 8 L11.7 5.2 L11.7 24.4 L3 27.2 Z M20.3 8 L29 5.2 L29 24.4 L20.3 27.2 Z', LYS, 1],
        ['M11.7 5.2 L20.3 8 L20.3 27.2 L11.7 24.4 Z', '#e6cb94', 1],
        [list(5.4, 22, 9.4, 18.4, 1.9), '#3f7a86', 2],
        [list(12.4, 16.6, 16.6, 17.6, 1.9), '#3f7a86', 2],
        [`${list(20.6, 9.6, 27, 16, 2.6)} ${list(27, 9.6, 20.6, 16, 2.6)}`, ROD, 2],
    ],
    hjul: [
        [rund(16, 16, 12.8), TRE, 1],
        [rund(16, 16, 9.7), '#3a2820', 2],
        [`${list(16, 4.6, 16, 27.4, 2.3)} ${list(4.6, 16, 27.4, 16, 2.3)}`, '#f0c98c', 3],
        [`${list(8, 8, 24, 24, 2.3)} ${list(24, 8, 8, 24, 2.3)}`, '#f0c98c', 3],
        [rund(16, 16, 3.5), GULL, 4],
    ],
    krukke: [
        [
            'M11 6 L21 6 L20.4 10.6 C27 14 27.4 21 22.6 28 L9.4 28 C4.6 21 5 14 11.6 10.6 Z',
            '#ea8a4c',
            1,
        ],
        ['M9.4 3.6 L22.6 3.6 L22.6 7.4 L9.4 7.4 Z', '#ffb67a', 2],
        [
            'M6.9 17 L10 19.6 L13 17 L16 19.6 L19 17 L22 19.6 L25.1 17 L25.1 20 L22 22.6 L19 20 L16 22.6 L13 20 L10 22.6 L6.9 20 Z',
            LYS,
            2,
        ],
    ],
    hammer: [
        ['M13.6 11 L18.4 11 L18.8 28.6 L13.2 28.6 Z', TRE, 1],
        ['M5 4.4 L20 4.4 C24.6 4.4 27.4 6.6 28.8 11 L20.4 14 L5 14 Z', STAAL, 2],
    ],
    gryte: [
        ['M8 26 L11 26 L10 29.4 L8.4 29.4 Z M21 26 L24 26 L23.6 29.4 L22 29.4 Z', '#56506a', 1],
        ['M4.4 14 L27.6 14 C28.4 22 24.6 27.6 16 27.6 C7.4 27.6 3.6 22 4.4 14 Z', '#6b6480', 1],
        ['M2.8 11.6 L29.2 11.6 L29.2 15.4 L2.8 15.4 Z', '#aaa3bf', 2],
        [
            'M10 10 C7.6 7.4 12 6.2 10 2.6 C14 5 11.6 7 12.8 10 Z M17.6 10 C15.2 7.4 19.6 6.2 17.6 2.6 C21.6 5 19.2 7 20.4 10 Z',
            '#ffffff',
            1,
        ],
    ],
    // Klokka til Rolf.
    bjelle: [
        [list(16, 2.6, 16, 9, 3.4), TRE, 1],
        [rund(16, 26.2, 3), '#b9822c', 1],
        [
            'M16 6.4 C21.4 6.4 23.6 10.4 24 15.4 C24.3 19.6 25.6 21.8 28 24.4 L4 24.4 C6.4 21.8 7.7 19.6 8 15.4 C8.4 10.4 10.6 6.4 16 6.4 Z',
            GULL,
            2,
        ],
        ['M5.8 21.6 L26.2 21.6 L28 24.4 L4 24.4 Z', '#b9822c', 3],
        [list(12.2, 11, 11, 18.4, 2), LYS, 3],
    ],
    kjole: [
        [
            'M11 4 L14 4 C14.6 7 17.4 7 18 4 L21 4 L27.4 9.6 L23.6 14 L20.8 12 L20.4 16 L26.4 28 L5.6 28 L11.6 16 L11.2 12 L8.4 14 L4.6 9.6 Z',
            '#ffa8bf',
            1,
        ],
        ['M11.6 14.8 L20.4 14.8 L21.3 18 L10.7 18 Z', GULL, 2],
        ['M7 25 L25 25 L26.4 28 L5.6 28 Z', LYS, 2],
    ],
    hest: [
        ['M14 6.6 C22 5 28.4 11 28.6 19.6 C28.8 23.6 27.6 26.4 26.4 28.4 L20 28.4 Z', '#7d4a28', 1],
        [
            'M8 28.4 C8.2 21.6 10 17.4 13 14.4 L6.6 18.6 C4.2 19 2.8 16.4 4 14.2 L10 7.4 L11.8 2.8 L15 6.4 C20.8 7 24 12 24 18.6 C24 23 23.2 26 22 28.4 Z',
            '#eab980',
            2,
        ],
        [rund(12.2, 11.2, 1.3), '#2a1c18', 3],
    ],
};
/** Platen bak bildet: en rund skive med gullkant, i fargen til stedet. */
const plate = (n: Skilt, farge: string): Flate[] => [
    [rund(16, 16, 21.4), '#2a1c18', 0],
    [rund(16, 16, 20.4), '#e3b25a', 0],
    [rund(16, 16, 18.4), farge, 0],
    ...SKILTTEGN[n],
];
/** Tegner skiltet på et lerret, med midten i (x, y) og radius r. */
export const tegnSkilt = (
    g: CanvasRenderingContext2D,
    n: Skilt,
    farge: string,
    x: number,
    y: number,
    r: number
) => {
    g.save();
    g.translate(x, y);
    g.scale(r / 21.4, r / 21.4);
    g.translate(-16, -16);
    for (const [d, f] of plate(n, farge)) {
        const p = new Path2D(d);
        g.fillStyle = f;
        g.fill(p);
        if (f === farge || r < 11) continue;
        g.strokeStyle = '#2a1c1899';
        g.lineWidth = 0.7;
        g.stroke(p);
    }
    g.restore();
};
const adresser = new Map<string, string>();
/** Skiltet til et sted i byen som bilde. «skilt:smie» er smia. Alt annet gir ingenting. */
export const skiltadresse = (ikon: string) => {
    if (!ikon.startsWith('skilt:')) return undefined;
    let a = adresser.get(ikon);
    const q = a ? undefined : bysted(ikon.slice(6));
    if (q) {
        const deler = plate(q.skilt, q.farge)
            .map(([d, f]) => `<path d="${d}" fill="${f}"/>`)
            .join('');
        a = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 44 44">${deler}</svg>`)}`;
        adresser.set(ikon, a);
    }
    return a;
};
