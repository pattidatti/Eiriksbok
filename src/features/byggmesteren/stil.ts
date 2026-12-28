// Treklosser, tegnestilen eieren valgte. tegn.ts vet hva som skal vises, stilen vet hvordan det ser ut.

import type { Punkt } from './typer';

type C = CanvasRenderingContext2D;

export interface Flate {
    b: number;
    h: number;
    /** Skjermpunktet for (0, 0) i verden, og piksler per meter. */
    x: number;
    y: number;
    skala: number;
    /** 0 mens stillaset står, 1 når det er borte og kreftene lyser. */
    mork: number;
}

export interface SteinValg {
    nr: number;
    fyll: string;
    /** Farge på streken rundt når delen er valgt eller ligger feil. */
    kant: string | null;
    vegg: boolean;
}

type Par = 'himmel' | 'bakke' | 'stein' | 'vegg' | 'fuge' | 'rom' | 'folk' | 'vann';

export interface Stil {
    /** Lys og mørk utgave av det som skifter når stillaset tas bort. Må være #rrggbb. */
    par: Record<Par, [string, string]>;
    farge: {
        strek: string;
        trykk: string;
        strekk: string;
        skyv: string;
        valgt: string;
        tre: string;
        varm: string;
        stov: string;
        blokk: string;
        gal: string;
    };
    /** Klærne til folk. */
    klaer: string[];
    glod: GlobalCompositeOperation;
    himmel: (c: C, f: Flate) => void;
    /** Pynt oppå bakken. Stien er allerede klippet. */
    bakke: (c: C, f: Flate) => void;
    stein: (c: C, p: Punkt[], v: SteinValg, f: Flate) => void;
}

/** Fast tilfeldig tall fra 0 til 1. */
export const tilf = (a: number, b = 0) => {
    const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return v - Math.floor(v);
};

export const blandet = (a: string, b: string, k: number) => {
    const t = (s: string, i: number) => parseInt(s.slice(i, i + 2), 16);
    const v = [1, 3, 5].map((i) =>
        Math.round(t(a, i) + (t(b, i) - t(a, i)) * k)
            .toString(16)
            .padStart(2, '0')
    );
    return `#${v.join('')}`;
};

const mangekant = (c: C, p: Punkt[]) => {
    c.beginPath();
    p.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)));
    c.closePath();
};

const midten = (p: Punkt[]) => ({
    x: p.reduce((s, q) => s + q.x, 0) / p.length,
    y: p.reduce((s, q) => s + q.y, 0) / p.length,
});

const krympet = (p: Punkt[], k: number) => {
    const m = midten(p);
    return p.map((q) => ({ x: m.x + (q.x - m.x) * k, y: m.y + (q.y - m.y) * k }));
};

const LEKE = ['#ef5b4c', '#f7c23c', '#3f9ae0', '#58b368', '#f28a3b', '#a56cd6'];

export const STIL: Stil = {
    par: {
        himmel: ['#cdeee6', '#24304f'],
        bakke: ['#d9a066', '#6b4a3a'],
        stein: ['#f7c23c', '#5c4f78'],
        vegg: ['#e6c79c', '#5a4c5e'],
        fuge: ['#7a5330', '#241c34'],
        rom: ['#f3fbf6', '#33406a'],
        folk: ['#f0c090', '#ffe9c8'],
        vann: ['#58b4e8', '#3a6fa8'],
    },
    farge: {
        strek: '#5a3a20',
        trykk: '#ffd04a',
        strekk: '#ff4040',
        skyv: '#7fe0ff',
        valgt: '#1f5fe0',
        tre: '#c98f56',
        varm: '#ff9a3c',
        stov: '#e8d8c0',
        blokk: '#a56cd6',
        gal: '#f59a90',
    },
    klaer: LEKE,
    glod: 'lighter',
    himmel: (c, f) => {
        c.fillStyle = blandet('#cdeee6', '#24304f', f.mork);
        c.fillRect(0, 0, f.b, f.h);
        // Tapet med store prikker.
        c.fillStyle = blandet('#dcf6f0', '#2c3a5e', f.mork);
        const s = 46;
        for (let y = 0, r = 0; y < f.h + s; y += s, r++)
            for (let x = (r % 2) * (s / 2); x < f.b + s; x += s) {
                c.beginPath();
                c.arc(x, y, 9, 0, 7);
                c.fill();
            }
    },
    bakke: (c, f) => {
        c.fillStyle = 'rgba(255,255,255,0.28)';
        c.fillRect(0, f.y, f.b, 5);
        c.strokeStyle = 'rgba(90,50,20,0.28)';
        c.lineWidth = 2;
        for (let i = 0; i < 9; i++) {
            const y = f.y + 16 + i * 15;
            c.beginPath();
            c.moveTo(0, y);
            for (let x = 0; x <= f.b + 20; x += 20) c.lineTo(x, y + Math.sin(x / 70 + i * 2) * 3);
            c.stroke();
        }
    },
    stein: (c, p, v, f) => {
        const leke = v.vegg ? v.fyll : LEKE[v.nr % LEKE.length];
        const inni = krympet(p, 0.94);
        c.lineJoin = 'round';
        mangekant(c, inni);
        // Når kreftene skal synes, blir klossene litt mørkere, men de beholder fargen.
        const gal = v.kant === '#ff4040';
        c.fillStyle = gal ? v.fyll : blandet(leke, v.fyll, f.mork * 0.42);
        c.fill();
        c.save();
        c.clip();
        c.strokeStyle = `rgba(255,255,255,${0.55 - f.mork * 0.25})`;
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(inni[0].x, inni[0].y);
        for (const i of [inni.length - 1, inni.length - 2]) c.lineTo(inni[i].x, inni[i].y);
        c.stroke();
        c.strokeStyle = 'rgba(60,24,10,0.25)';
        c.beginPath();
        c.moveTo(inni[0].x, inni[0].y);
        c.lineTo(inni[1].x, inni[1].y);
        c.lineTo(inni[2].x, inni[2].y);
        c.stroke();
        c.restore();
        mangekant(c, inni);
        c.strokeStyle = v.kant ?? blandet('#5a3a20', '#1a1428', f.mork);
        c.lineWidth = v.kant ? 3.5 : 2;
        c.stroke();
    },
};
