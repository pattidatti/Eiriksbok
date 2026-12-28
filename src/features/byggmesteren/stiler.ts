// Fire måter å tegne byggeplassen på. tegn.ts vet hva som skal vises, stilen vet hvordan det ser ut.

import type { Brett } from './brett';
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
    id: string;
    navn: string;
    /** Så mange skjermpiksler blir én ny, stor piksel. */
    piksler?: number;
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
    /** Klærne til folk. Uten liste er de bare skygger. */
    klaer?: string[];
    glod: GlobalCompositeOperation;
    himmel: (c: C, f: Flate) => void;
    /** Pynt oppå bakken. Stien er allerede klippet. */
    bakke?: (c: C, f: Flate, poly: Punkt[]) => void;
    stein: (c: C, p: Punkt[], v: SteinValg, f: Flate) => void;
    /** Mål og streker foran bygget. */
    foran?: (c: C, f: Flate, brett: Brett) => void;
}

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

const overgang = (c: C, h: number, farger: string[]) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    farger.forEach((f, i) => g.addColorStop(i / (farger.length - 1), f));
    return g;
};

/** Åser i bakgrunnen: en myk linje fyllt nedover. */
const aaser = (c: C, f: Flate, hoyde: number, farge: string, fro: number) => {
    c.fillStyle = farge;
    c.beginPath();
    c.moveTo(0, f.h);
    for (let x = 0; x <= f.b + 12; x += 12) {
        const v = (x - f.x) / f.skala;
        const y =
            hoyde * (0.75 + 0.25 * Math.sin(v * 0.42 + fro) + 0.14 * Math.sin(v * 1.1 + fro * 3));
        c.lineTo(x, f.y - y * f.skala);
    }
    c.lineTo(f.b, f.h);
    c.fill();
};

const KVELDSSOL: Stil = {
    id: 'kveldssol',
    navn: 'Kveldssol',
    par: {
        himmel: ['#f2b47c', '#151a3a'],
        bakke: ['#7c5b3e', '#332b3a'],
        stein: ['#efcf98', '#5b5266'],
        vegg: ['#c9a273', '#483f54'],
        fuge: ['#7b5632', '#211b2c'],
        rom: ['#e6b98a', '#231f3b'],
        folk: ['#e2ac80', '#e8d8c4'],
        vann: ['#5a8fae', '#31507a'],
    },
    farge: {
        strek: '#43291a',
        trykk: '#ffc24d',
        strekk: '#ff4d3d',
        skyv: '#7fd8ff',
        valgt: '#1f5fe0',
        tre: '#8a5a30',
        varm: '#e08a2b',
        stov: '#d8c0a4',
        blokk: '#8c7763',
        gal: '#f0a294',
    },
    klaer: ['#b5402f', '#3f6d8c', '#d79a2e', '#5b7d45'],
    glod: 'lighter',
    himmel: (c, f) => {
        c.fillStyle = overgang(c, f.y, ['#6f93c4', '#e9b79a', '#ffd694']);
        c.fillRect(0, 0, f.b, f.h);
        const solX = f.b * 0.24;
        const solY = f.y - 2.7 * f.skala;
        const sol = c.createRadialGradient(solX, solY, 4, solX, solY, f.skala * 5);
        sol.addColorStop(0, 'rgba(255,250,214,1)');
        sol.addColorStop(0.13, 'rgba(255,238,170,0.95)');
        sol.addColorStop(0.16, 'rgba(255,214,130,0.5)');
        sol.addColorStop(1, 'rgba(255,200,120,0)');
        c.fillStyle = sol;
        c.fillRect(0, 0, f.b, f.h);
        c.fillStyle = 'rgba(255,240,220,0.5)';
        for (let i = 0; i < 6; i++) {
            const x = tilf(i, 1) * f.b;
            const y = f.y * (0.1 + tilf(i, 2) * 0.45);
            c.beginPath();
            for (let j = 0; j < 4; j++)
                c.ellipse(x + j * 24 - 36, y + (j % 2) * 5, 30, 7 + tilf(i, j) * 5, 0, 0, 7);
            c.fill();
        }
        if (f.mork > 0) {
            c.globalAlpha = f.mork;
            c.fillStyle = overgang(c, f.y, ['#0c1230', '#241f4a', '#5a3355']);
            c.fillRect(0, 0, f.b, f.h);
            c.fillStyle = '#fff';
            for (let i = 0; i < 70; i++) {
                c.globalAlpha = f.mork * (0.3 + tilf(i, 5) * 0.6);
                c.fillRect(tilf(i, 3) * f.b, tilf(i, 4) * f.y * 0.7, 1.6, 1.6);
            }
            c.globalAlpha = 1;
        }
        aaser(c, f, 2.3, blandet('#c08a86', '#2c2650', f.mork), 1);
        aaser(c, f, 1.3, blandet('#8f7a5c', '#211e3e', f.mork), 4);
    },
    bakke: (c, f, poly) => {
        for (let i = 0; i < 60; i++) {
            c.fillStyle = i % 2 ? 'rgba(255,226,180,0.13)' : 'rgba(30,14,6,0.16)';
            c.beginPath();
            c.ellipse(
                tilf(i, 7) * f.b,
                f.y + tilf(i, 8) * 3 * f.skala,
                4 + tilf(i, 9) * 9,
                3 + tilf(i, 10) * 4,
                0,
                0,
                7
            );
            c.fill();
        }
        mangekant(c, poly);
        c.strokeStyle = blandet('#7f9c45', '#33473d', f.mork);
        c.lineWidth = f.skala * 0.34;
        c.stroke();
    },
    stein: (c, p, v) => {
        mangekant(c, p);
        c.fillStyle = blandet(
            v.fyll,
            tilf(v.nr, 1) > 0.5 ? '#ffffff' : '#7a3f1c',
            tilf(v.nr, 2) * 0.16
        );
        c.fill();
        c.save();
        c.clip();
        c.fillStyle = 'rgba(60,25,10,0.22)';
        for (let i = 0; i < 5; i++) {
            const m = midten(p);
            const r = Math.hypot(p[0].x - m.x, p[0].y - m.y);
            c.beginPath();
            c.arc(
                m.x + (tilf(v.nr, i) - 0.5) * r * 1.7,
                m.y + (tilf(v.nr, i + 6) - 0.5) * r * 1.7,
                1 + tilf(v.nr, i + 12) * 1.6,
                0,
                7
            );
            c.fill();
        }
        // Lys fra venstre og over, skygge på den andre sida.
        c.lineWidth = 5;
        const m = midten(p);
        p.forEach((q, i) => {
            const n = p[(i + 1) % p.length];
            const lys = (q.x + n.x) / 2 - m.x + ((q.y + n.y) / 2 - m.y) < 0;
            c.strokeStyle = lys ? 'rgba(255,248,222,0.5)' : 'rgba(50,20,20,0.3)';
            c.beginPath();
            c.moveTo(q.x, q.y);
            c.lineTo(n.x, n.y);
            c.stroke();
        });
        c.restore();
        mangekant(c, p);
        c.strokeStyle = v.kant ?? 'rgba(52,28,18,0.75)';
        c.lineWidth = v.kant ? 3 : 1.5;
        c.stroke();
    },
};

/** Et penntrekk: to streker som ikke treffer helt likt. */
const pennestrek = (c: C, p: Punkt[], nr: number) => {
    for (const runde of [0, 1]) {
        c.beginPath();
        p.forEach((q, i) => {
            const n = p[(i + 1) % p.length];
            const s = (k: number) => (tilf(nr + runde * 31, i * 5 + k) - 0.5) * 2.2;
            c.moveTo(q.x + s(1), q.y + s(2));
            c.quadraticCurveTo(
                (q.x + n.x) / 2 + s(3) * 1.4,
                (q.y + n.y) / 2 + s(4) * 1.4,
                n.x + s(5),
                n.y + s(6)
            );
        });
        c.stroke();
    }
};

const skravur = (c: C, x0: number, y0: number, x1: number, y1: number, avstand: number) => {
    c.beginPath();
    for (let x = x0 - (y1 - y0); x < x1; x += avstand) {
        c.moveTo(x, y1);
        c.lineTo(x + (y1 - y0), y0);
    }
    c.stroke();
};

const PERGAMENT: Stil = {
    id: 'pergament',
    navn: 'Pergament',
    par: {
        himmel: ['#efe0ba', '#dcc493'],
        bakke: ['#cfb27e', '#b39460'],
        stein: ['#fbf3dc', '#f1dfb4'],
        vegg: ['#dcc596', '#cdb27c'],
        fuge: ['#5b3b1e', '#5b3b1e'],
        rom: ['#e7d3a4', '#cfb581'],
        folk: ['#5b3b1e', '#4a2d14'],
        vann: ['#7f9fa0', '#5f8488'],
    },
    farge: {
        strek: '#4a2d14',
        trykk: '#d96a00',
        strekk: '#b5121b',
        skyv: '#1d4f9c',
        valgt: '#1d4f9c',
        tre: '#8b6236',
        varm: '#e79a3c',
        stov: '#a98a5c',
        blokk: '#a3865a',
        gal: '#e9a58f',
    },
    glod: 'multiply',
    himmel: (c, f) => {
        c.fillStyle = blandet('#efe0ba', '#dcc493', f.mork);
        c.fillRect(0, 0, f.b, f.h);
        for (let i = 0; i < 26; i++) {
            const r = 20 + tilf(i, 1) * 90;
            const x = tilf(i, 2) * f.b;
            const y = tilf(i, 3) * f.h;
            const flekk = c.createRadialGradient(x, y, 0, x, y, r);
            flekk.addColorStop(0, `rgba(140,96,40,${0.05 + tilf(i, 4) * 0.08})`);
            flekk.addColorStop(1, 'rgba(140,96,40,0)');
            c.fillStyle = flekk;
            c.fillRect(x - r, y - r, r * 2, r * 2);
        }
        // Sirklene byggmesteren slo med passer.
        c.strokeStyle = 'rgba(110,68,28,0.24)';
        c.lineWidth = 1.2;
        for (const r of [2.5, 4, 5.5, 7]) {
            c.beginPath();
            c.arc(f.x, f.y - 3 * f.skala, r * f.skala, 0, 7);
            c.stroke();
        }
        c.beginPath();
        c.moveTo(f.x, 0);
        c.lineTo(f.x, f.h);
        for (const vei of [-1, 1]) {
            c.moveTo(f.x, f.y);
            c.lineTo(f.x + vei * f.h, f.y - f.h);
        }
        c.stroke();
        // Sola i hjørnet, som i en gammel bok.
        const r = Math.min(24, f.skala * 0.6);
        const sx = f.b * 0.13;
        const sy = f.y - Math.min(f.y * 0.55, 6 * f.skala);
        c.strokeStyle = 'rgba(110,60,20,0.65)';
        c.fillStyle = 'rgba(217,140,30,0.35)';
        c.lineWidth = 1.8;
        c.beginPath();
        c.arc(sx, sy, r, 0, 7);
        c.fill();
        c.stroke();
        c.beginPath();
        for (let i = 0; i < 16; i++) {
            const a = (i / 16) * Math.PI * 2;
            const l = i % 2 ? 1.5 : 1.85;
            c.moveTo(sx + Math.cos(a) * r * 1.2, sy + Math.sin(a) * r * 1.2);
            c.lineTo(sx + Math.cos(a) * r * l, sy + Math.sin(a) * r * l);
        }
        c.stroke();
    },
    bakke: (c, f, poly) => {
        c.strokeStyle = 'rgba(74,45,20,0.42)';
        c.lineWidth = 1.3;
        skravur(c, 0, f.y - f.skala * 2, f.b, f.h + 10, 9);
        c.strokeStyle = '#4a2d14';
        c.lineWidth = 3;
        pennestrek(c, poly, 3);
    },
    stein: (c, p, v) => {
        mangekant(c, p);
        c.fillStyle = v.fyll;
        c.fill();
        c.save();
        c.clip();
        const xs = p.map((q) => q.x);
        const ys = p.map((q) => q.y);
        const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
        const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
        c.strokeStyle = 'rgba(91,59,30,0.38)';
        c.lineWidth = 1;
        skravur(c, x0 + (x1 - x0) * (v.vegg ? 0.35 : 0.66), y0, x1, y1, 4);
        c.restore();
        c.strokeStyle = v.kant ?? '#5b3b1e';
        c.lineWidth = v.kant ? 2.6 : 1.3;
        pennestrek(c, p, v.nr);
    },
};

const BLAATEGNING: Stil = {
    id: 'blaategning',
    navn: 'Blåtegning',
    par: {
        himmel: ['#1a5aa0', '#0a2347'],
        bakke: ['#13477f', '#071a36'],
        stein: ['#4d86c4', '#17406f'],
        vegg: ['#2f6bab', '#103258'],
        fuge: ['#ffffff', '#9cc6f5'],
        rom: ['#2263a9', '#0d2b55'],
        folk: ['#d6e8ff', '#d6e8ff'],
        vann: ['#5fb0e8', '#2f78b8'],
    },
    farge: {
        strek: '#ffffff',
        trykk: '#ffd23f',
        strekk: '#ff5a4a',
        skyv: '#6ff0e0',
        valgt: '#ffe14d',
        tre: '#a8d0ff',
        varm: '#c98a2b',
        stov: '#b8d4f5',
        blokk: '#2f6bab',
        gal: '#b84a50',
    },
    glod: 'lighter',
    himmel: (c, f) => {
        c.fillStyle = blandet('#1a5aa0', '#0a2347', f.mork);
        c.fillRect(0, 0, f.b, f.h);
        const rute = (steg: number, styrke: number, bredde: number) => {
            c.strokeStyle = `rgba(214,232,255,${styrke})`;
            c.lineWidth = bredde;
            c.beginPath();
            const s = steg * f.skala;
            for (let x = f.x % s; x < f.b; x += s) {
                c.moveTo(x, 0);
                c.lineTo(x, f.h);
            }
            for (let y = f.y % s; y < f.h; y += s) {
                c.moveTo(0, y);
                c.lineTo(f.b, y);
            }
            c.stroke();
        };
        if (f.skala > 22) rute(0.5, 0.1, 1);
        rute(1, 0.17, 1);
        rute(5, 0.3, 1.5);
    },
    bakke: (c, f, poly) => {
        c.strokeStyle = 'rgba(214,232,255,0.4)';
        c.lineWidth = 1.2;
        skravur(c, 0, f.y - f.skala * 2, f.b, f.h + 10, 14);
        mangekant(c, poly);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 5;
        c.stroke();
    },
    stein: (c, p, v, f) => {
        mangekant(c, p);
        c.globalAlpha = 0.82;
        c.fillStyle = v.fyll;
        c.fill();
        c.globalAlpha = 1;
        if (v.vegg) {
            c.save();
            c.clip();
            const xs = p.map((q) => q.x);
            const ys = p.map((q) => q.y);
            c.strokeStyle = 'rgba(214,232,255,0.28)';
            c.lineWidth = 1;
            skravur(c, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), 7);
            c.restore();
            mangekant(c, p);
        }
        c.strokeStyle = v.kant ?? blandet('#ffffff', '#9cc6f5', f.mork);
        c.lineWidth = v.kant ? 3 : 1.6;
        c.stroke();
    },
    foran: (c, f, brett) => {
        // Målene på rommet, med piler, slik de står på en ekte tegning.
        const rom = brett.soner.find((z) => z.slag === 'rom') ?? brett.soner[0];
        if (!rom || f.mork > 0) return;
        const maal = (x0: number, y0: number, x1: number, y1: number, tekst: string) => {
            const l = Math.hypot(x1 - x0, y1 - y0) || 1;
            const [dx, dy] = [(x1 - x0) / l, (y1 - y0) / l];
            c.strokeStyle = 'rgba(255,255,255,0.85)';
            c.lineWidth = 1.4;
            c.beginPath();
            c.moveTo(x0, y0);
            c.lineTo(x1, y1);
            for (const [x, y, vei] of [
                [x0, y0, 1],
                [x1, y1, -1],
            ]) {
                c.moveTo(x + (dx * 9 - dy * 4) * vei, y + (dy * 9 + dx * 4) * vei);
                c.lineTo(x, y);
                c.lineTo(x + (dx * 9 + dy * 4) * vei, y + (dy * 9 - dx * 4) * vei);
            }
            c.stroke();
            c.fillStyle = '#ffffff';
            c.font = '600 14px "Schibsted Grotesk Variable", sans-serif';
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            const mx = Math.min(f.b - 30, Math.max(30, (x0 + x1) / 2));
            c.fillText(tekst, mx + (dy ? 26 : 0), (y0 + y1) / 2 + (dy ? 0 : 14));
        };
        const m = (n: number) => `${n.toFixed(1).replace('.0', '').replace('.', ',')} m`;
        maal(
            f.x + rom.x0 * f.skala,
            f.y + 14,
            f.x + rom.x1 * f.skala,
            f.y + 14,
            m(rom.x1 - rom.x0)
        );
    },
};

const HIMMELGLASS = ['#2f7fd0', '#4a9be0', '#1f62b5', '#6bb4ec', '#3a6fc8', '#5a84dc'];
const GLASS = ['#f4c64e', '#eeaa3a', '#f8dd8a', '#f0b860', '#f6d062'];
const VEGGLASS = ['#58a894', '#74bba5', '#458f86', '#8cc9a8'];

const GLASSMALERI: Stil = {
    id: 'glassmaleri',
    navn: 'Glassmaleri',
    par: {
        himmel: ['#3a86d4', '#0d1440'],
        bakke: ['#2f7a4a', '#0f2b2c'],
        stein: ['#f4c64e', '#80509e'],
        vegg: ['#58a894', '#3b6a80'],
        fuge: ['#14121a', '#08070d'],
        rom: ['#8f5fb8', '#1c1240'],
        folk: ['#ffd9b0', '#ffe9b8'],
        vann: ['#1f9fc4', '#155a86'],
    },
    farge: {
        strek: '#14121a',
        trykk: '#ffd84d',
        strekk: '#ff3b3b',
        skyv: '#7ff0ff',
        valgt: '#e0148a',
        tre: '#5a3420',
        varm: '#ff9a2e',
        stov: '#c9b6e6',
        blokk: '#a83250',
        gal: '#e2465a',
    },
    klaer: ['#d63a4a', '#2f6fd6', '#e8a82e', '#7a3fb0'],
    glod: 'lighter',
    himmel: (c, f) => {
        // Skår i ringer rundt sola, øverst i midten.
        const sx = f.x;
        const sy = f.y - Math.min(f.y * 0.82, 7.4 * f.skala);
        const lengst = Math.hypot(f.b, f.h) * 1.1;
        const ringer = [0, 0.05, 0.12, 0.21, 0.32, 0.45, 0.62, 0.82, 1].map((r) => r * lengst);
        c.lineJoin = 'round';
        c.strokeStyle = '#14121a';
        for (let i = 0; i < ringer.length - 1; i++) {
            const antall = i === 0 ? 1 : 12;
            for (let k = 0; k < antall; k++) {
                const v = (n: number, r: number) =>
                    ((n + (tilf(n % antall, r) - 0.5) * 0.45 + (r % 2) * 0.5) / antall) *
                    Math.PI *
                    2;
                const pkt = (n: number, r: number) => ({
                    x: sx + Math.cos(v(n, r)) * ringer[r],
                    y: sy + Math.sin(v(n, r)) * ringer[r],
                });
                c.beginPath();
                if (i === 0) c.arc(sx, sy, ringer[1], 0, 7);
                else {
                    const p = [pkt(k, i), pkt(k + 1, i), pkt(k + 1, i + 1), pkt(k, i + 1)];
                    p.forEach((q, n) => (n ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)));
                    c.closePath();
                }
                const lys =
                    i === 0
                        ? '#fff0a8'
                        : i === 1
                          ? ['#f7b733', '#f2902e'][k % 2]
                          : i === 2
                            ? ['#d6486a', '#8a4fc4'][k % 2]
                            : HIMMELGLASS[Math.floor(tilf(k, i) * HIMMELGLASS.length)];
                c.fillStyle = blandet(
                    lys,
                    i < 2 ? '#7a2c10' : '#0d1440',
                    f.mork * (i < 3 ? 0.55 : 0.84)
                );
                c.fill();
                c.lineWidth = 3;
                c.stroke();
            }
        }
    },
    bakke: (c, f, poly) => {
        c.strokeStyle = '#14121a';
        c.lineWidth = 3;
        const s = f.skala * 1.3;
        for (let i = -12; i < 12; i++)
            for (let j = 0; j < 4; j++) {
                const x = f.x + i * s + tilf(i, j) * s * 0.4;
                const y = f.y - s * 1.6 + j * s;
                c.fillStyle = blandet(
                    ['#2f8a4e', '#5aa04a', '#7a5a34', '#3f7a6a'][Math.floor(tilf(i, j + 9) * 4)],
                    '#0f1c2c',
                    f.mork * 0.75
                );
                c.beginPath();
                c.moveTo(x, y);
                c.lineTo(x + s, y + tilf(i, j + 1) * s * 0.2);
                c.lineTo(x + s * 1.1, y + s);
                c.lineTo(x + s * 0.1, y + s * 1.05);
                c.closePath();
                c.fill();
                c.stroke();
            }
        mangekant(c, poly);
        c.lineWidth = 9;
        c.stroke();
    },
    stein: (c, p, v, f) => {
        const glass = (v.vegg ? VEGGLASS : GLASS)[v.nr % (v.vegg ? VEGGLASS : GLASS).length];
        mangekant(c, p);
        // Hver rute har sin egen tone mens det er lyst. Når det mørkner, er det varmen som viser.
        c.fillStyle =
            v.kant && v.kant === '#ff3b3b' ? v.fyll : blandet(glass, v.fyll, Math.min(1, f.mork));
        c.fill();
        const inni = krympet(p, 0.7);
        c.fillStyle = `rgba(255,255,255,${0.28 - f.mork * 0.18})`;
        c.beginPath();
        c.moveTo(inni[0].x, inni[0].y);
        c.lineTo(inni[1].x, inni[1].y);
        c.lineTo(inni[inni.length - 1].x, inni[inni.length - 1].y);
        c.fill();
        mangekant(c, p);
        c.lineJoin = 'round';
        c.strokeStyle = '#14121a';
        c.lineWidth = 4;
        c.stroke();
        if (!v.kant) return;
        c.strokeStyle = v.kant;
        c.lineWidth = 2;
        c.stroke();
    },
};

/** Kledet i Billedvev: tette tråder på kryss og tvers. */
const lerret = (c: C, f: Flate, farge: string) => {
    c.strokeStyle = farge;
    c.lineWidth = 1;
    c.beginPath();
    for (let y = 1.5; y < f.h; y += 4) {
        c.moveTo(0, y);
        c.lineTo(f.b, y);
    }
    for (let x = 1.5; x < f.b; x += 4) {
        c.moveTo(x, 0);
        c.lineTo(x, f.h);
    }
    c.stroke();
};

const ULL = ['#b5532f', '#3d6b6e', '#c08a2c', '#6c7a3a'];

const BILLEDVEV: Stil = {
    id: 'billedvev',
    navn: 'Brodert teppe',
    par: {
        himmel: ['#efe5cc', '#d8c9a4'],
        bakke: ['#7a8446', '#5d683a'],
        stein: ['#e9d9ae', '#d9c08c'],
        vegg: ['#a9b8a8', '#93a596'],
        fuge: ['#3a2a22', '#3a2a22'],
        rom: ['#f7efdb', '#e6d8b6'],
        folk: ['#d9a87c', '#3a2a22'],
        vann: ['#4a7a86', '#3d6873'],
    },
    farge: {
        strek: '#3a2a22',
        trykk: '#cf5f00',
        strekk: '#a80f1c',
        skyv: '#1f4f8a',
        valgt: '#1f4f8a',
        tre: '#8a5a34',
        varm: '#e39a45',
        stov: '#a5946c',
        blokk: '#7a6a5c',
        gal: '#dd8f7c',
    },
    klaer: ULL,
    glod: 'multiply',
    himmel: (c, f) => {
        c.fillStyle = blandet('#efe5cc', '#d8c9a4', f.mork);
        c.fillRect(0, 0, f.b, f.h);
        lerret(c, f, 'rgba(110,84,44,0.13)');
        // Åser sydd med lange, buede sting.
        c.lineWidth = 3;
        c.setLineDash([9, 3]);
        [3.1, 2.5, 1.9, 1.3, 0.8].forEach((hoyde, i) => {
            c.strokeStyle = ULL[(i + 1) % 4];
            c.globalAlpha = 0.6;
            c.beginPath();
            for (let x = 0; x <= f.b + 10; x += 10) {
                const v = (x - f.x) / f.skala;
                c.lineTo(x, f.y - (hoyde + Math.sin(v * 0.7 + i * 0.35) * 0.42) * f.skala);
            }
            c.stroke();
        });
        // En komet, som på Bayeuxteppet.
        const s = Math.min(1.2, f.skala / 30);
        const x = f.b * 0.17;
        const y = f.y - Math.min(f.y * 0.55, 6.4 * f.skala);
        c.lineWidth = 3.5;
        for (let i = 0; i < 6; i++) {
            c.strokeStyle = ULL[i % 3 ? 2 : 0];
            c.beginPath();
            c.moveTo(x, y);
            c.quadraticCurveTo(x + 40 * s, y - 18 * s + i * 7, x + 78 * s, y - 26 * s + i * 12);
            c.stroke();
        }
        c.setLineDash([]);
        c.globalAlpha = 1;
        c.fillStyle = '#b5532f';
        c.beginPath();
        for (let i = 0; i < 16; i++) {
            const a = (i / 16) * Math.PI * 2;
            const r = (i % 2 ? 8 : 17) * s;
            c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        }
        c.fill();
    },
    bakke: (c, f) => {
        // En bord med trekanter, som langs kanten av teppet.
        const s = Math.max(18, f.skala * 0.8);
        for (let i = -Math.ceil(f.x / s); i * s + f.x < f.b; i++) {
            const x = f.x + i * s;
            c.fillStyle = ULL[((i % 4) + 4) % 4];
            c.beginPath();
            c.moveTo(x, f.y + s * 1.1);
            c.lineTo(x + s / 2, f.y + s * 0.25);
            c.lineTo(x + s, f.y + s * 1.1);
            c.fill();
        }
        c.fillStyle = '#efe5cc';
        c.fillRect(0, f.y + s * 1.1, f.b, 4);
        c.fillStyle = '#3a2a22';
        c.fillRect(0, f.y, f.b, 4);
        c.strokeStyle = 'rgba(30,20,14,0.2)';
        c.lineWidth = 1;
        c.beginPath();
        for (let x = 0; x < f.b; x += 4) {
            c.moveTo(x, f.y);
            c.lineTo(x, f.h);
        }
        c.stroke();
    },
    stein: (c, p, v) => {
        mangekant(c, p);
        c.fillStyle = v.fyll;
        c.fill();
        // Leggsømmen følger steinen.
        c.strokeStyle = 'rgba(70,46,24,0.3)';
        c.lineWidth = 1;
        c.beginPath();
        for (let i = 1; i < 8; i++) {
            const t = i / 8;
            const a = p[0];
            const b = p[1];
            const d = p[2];
            const e = p[3] ?? p[2];
            c.moveTo(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
            c.lineTo(e.x + (d.x - e.x) * t, e.y + (d.y - e.y) * t);
        }
        c.stroke();
        mangekant(c, p);
        c.strokeStyle = v.kant ?? '#3a2a22';
        c.lineWidth = 3;
        c.setLineDash([6, 1.5]);
        c.stroke();
        c.setLineDash([]);
    },
};

const LEKE = ['#ef5b4c', '#f7c23c', '#3f9ae0', '#58b368', '#f28a3b', '#a56cd6'];

const TREKLOSSER: Stil = {
    id: 'treklosser',
    navn: 'Treklosser',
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
        // Når kreftene skal synes, blir klossene mørke. Et hint av fargen er igjen.
        const gal = v.kant === '#ff4040';
        c.fillStyle = gal ? v.fyll : blandet(leke, v.fyll, f.mork * 0.78);
        c.fill();
        c.save();
        c.clip();
        c.strokeStyle = `rgba(255,255,255,${0.55 - f.mork * 0.4})`;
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

const GRAASTEIN: Stil = {
    id: 'graastein',
    navn: 'Grå stein i tåke',
    par: {
        himmel: ['#c5ccd0', '#12161c'],
        bakke: ['#59604f', '#1d211f'],
        stein: ['#a3a49e', '#4b4c50'],
        vegg: ['#85877f', '#3b3d42'],
        fuge: ['#3c3d3a', '#141518'],
        rom: ['#aab2b6', '#1b2027'],
        folk: ['#d9b08a', '#e8d9bd'],
        vann: ['#6f8a92', '#2f4650'],
    },
    farge: {
        strek: '#26292b',
        trykk: '#ffb547',
        strekk: '#ff4b3a',
        skyv: '#8fdcff',
        valgt: '#1766d8',
        tre: '#6d5a44',
        varm: '#c97a2a',
        stov: '#c4c4bd',
        blokk: '#6d6c68',
        gal: '#d99a90',
    },
    klaer: ['#6b3a34', '#3f5160', '#77663c', '#4a5742'],
    glod: 'lighter',
    himmel: (c, f) => {
        c.fillStyle = overgang(c, f.y, ['#9eaab2', '#c9cfd1', '#e6e5dc']);
        c.fillRect(0, 0, f.b, f.h);
        // Kirker og hus langt borte i tåka.
        const by = (farge: string, m: number, fro: number) => {
            c.fillStyle = farge;
            for (let i = -9; i < 10; i++) {
                const x = f.x + (i * 2.1 + tilf(i, fro)) * f.skala;
                const b = (0.9 + tilf(i, fro + 1)) * f.skala;
                const h = (0.6 + tilf(i, fro + 2) * 1.2) * m * f.skala;
                c.fillRect(x, f.y - h, b, h);
                c.beginPath();
                c.moveTo(x - b * 0.08, f.y - h);
                c.lineTo(x + b / 2, f.y - h - b * (tilf(i, fro + 3) > 0.75 ? 2.2 : 0.55));
                c.lineTo(x + b * 1.08, f.y - h);
                c.fill();
            }
        };
        by('#b4bcc0', 2.2, 11);
        by('#9aa3a7', 1.2, 23);
        if (f.mork > 0) {
            c.globalAlpha = f.mork * 0.93;
            c.fillStyle = overgang(c, f.y, ['#0c0f14', '#161b22', '#2b2a2a']);
            c.fillRect(0, 0, f.b, f.h);
            c.globalAlpha = f.mork;
            const lys = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, 7 * f.skala);
            lys.addColorStop(0, 'rgba(255,160,70,0.32)');
            lys.addColorStop(1, 'rgba(255,160,70,0)');
            c.fillStyle = lys;
            c.fillRect(0, 0, f.b, f.h);
            c.globalAlpha = 1;
        }
        const taake = c.createLinearGradient(0, f.y - 3 * f.skala, 0, f.y);
        taake.addColorStop(0, 'rgba(226,230,230,0)');
        taake.addColorStop(1, `rgba(226,230,230,${0.75 - f.mork * 0.66})`);
        c.fillStyle = taake;
        c.fillRect(0, f.y - 3 * f.skala, f.b, 3 * f.skala + 2);
    },
    bakke: (c, f) => {
        for (let i = 0; i < 160; i++) {
            c.fillStyle = i % 3 ? 'rgba(20,24,18,0.25)' : 'rgba(200,205,180,0.14)';
            c.fillRect(
                tilf(i, 31) * f.b,
                f.y + tilf(i, 32) * 2.6 * f.skala,
                3 + tilf(i, 33) * 8,
                2
            );
        }
        c.strokeStyle = blandet('#74805c', '#2c332a', f.mork);
        c.lineWidth = 2;
        c.beginPath();
        for (let x = 0; x < f.b; x += 7) {
            c.moveTo(x, f.y + 5);
            c.lineTo(x + (tilf(x, 4) - 0.5) * 6, f.y - 2);
        }
        c.stroke();
    },
    stein: (c, p, v, f) => {
        mangekant(c, p);
        c.fillStyle = blandet(
            v.fyll,
            tilf(v.nr, 1) > 0.5 ? '#d8d6cc' : '#3a3f45',
            tilf(v.nr, 2) * 0.3
        );
        c.fill();
        c.save();
        c.clip();
        const m = midten(p);
        const r = Math.hypot(p[0].x - m.x, p[0].y - m.y);
        for (let i = 0; i < 16; i++) {
            c.fillStyle = i % 2 ? 'rgba(255,255,250,0.16)' : 'rgba(10,12,14,0.24)';
            const s = 1 + tilf(v.nr, i + 40) * 2.6;
            c.fillRect(
                m.x + (tilf(v.nr, i) - 0.5) * r * 1.9,
                m.y + (tilf(v.nr, i + 20) - 0.5) * r * 1.9,
                s * 1.6,
                s
            );
        }
        // Mose på noen av steinene.
        if (tilf(v.nr, 9) > 0.7) {
            c.fillStyle = `rgba(96,118,62,${0.5 - f.mork * 0.3})`;
            c.beginPath();
            c.arc(p[0].x, p[0].y, r * 0.55, 0, 7);
            c.fill();
        }
        c.restore();
        mangekant(c, p);
        c.lineJoin = 'round';
        c.strokeStyle = v.kant ?? blandet('#34362f', '#0d0e10', f.mork);
        c.lineWidth = v.kant ? 3 : 2.4;
        c.stroke();
    },
};

const PIKSEL: Stil = {
    id: 'piksel',
    navn: 'Piksel',
    piksler: 3,
    par: {
        himmel: ['#6fc2f0', '#171638'],
        bakke: ['#8a5a34', '#3a2838'],
        stein: ['#e6dcc0', '#66608a'],
        vegg: ['#b0a48c', '#4d4870'],
        fuge: ['#4a3a34', '#1a1430'],
        rom: ['#a8d8f0', '#272552'],
        folk: ['#f2bd8c', '#f2d0a0'],
        vann: ['#2f7fd8', '#2a4f9c'],
    },
    farge: {
        strek: '#2a1c28',
        trykk: '#ffd040',
        strekk: '#ff4040',
        skyv: '#70f0ff',
        valgt: '#1c4fe0',
        tre: '#a8703c',
        varm: '#e8882c',
        stov: '#e8dcc8',
        blokk: '#7a6c80',
        gal: '#f08a80',
    },
    klaer: ['#e03c3c', '#3c6ce0', '#e0b03c', '#3ca050'],
    glod: 'lighter',
    himmel: (c, f) => {
        const lag = ['#4a9ee8', '#6fc2f0', '#9adcf4', '#c8f0f0'];
        const morkt = ['#100f2c', '#171638', '#232050', '#3a2c60'];
        lag.forEach((l, i) => {
            c.fillStyle = blandet(l, morkt[i], f.mork);
            c.fillRect(0, (f.y * i) / 4, f.b, f.h);
        });
        c.globalAlpha = 1 - f.mork * 0.85;
        c.fillStyle = '#ffffff';
        for (let i = 0; i < 6; i++) {
            const x = Math.round((tilf(i, 1) * f.b) / 6) * 6;
            const y = Math.round((f.y * (0.12 + tilf(i, 2) * 0.5)) / 6) * 6;
            c.fillRect(x, y, 66, 12);
            c.fillRect(x + 12, y - 9, 36, 9);
        }
        c.globalAlpha = f.mork;
        for (let i = 0; i < 50; i++) c.fillRect(tilf(i, 3) * f.b, tilf(i, 4) * f.y * 0.8, 3, 3);
        c.globalAlpha = 1;
        const s = Math.max(12, f.skala * 0.5);
        c.fillStyle = blandet('#4fa860', '#1f2c4c', f.mork);
        for (let x = 0; x < f.b; x += s) {
            const h = (1.4 + Math.sin(x / 90) * 0.7 + Math.sin(x / 37) * 0.3) * f.skala;
            c.fillRect(x, f.y - Math.round(h / s) * s, s + 1, f.h);
        }
    },
    bakke: (c, f) => {
        c.fillStyle = blandet('#58c050', '#2c5048', f.mork);
        c.fillRect(0, f.y - 1, f.b, 9);
        for (let x = 0; x < f.b; x += 12) c.fillRect(x, f.y + 8, 6, 5);
        c.fillStyle = 'rgba(30,14,20,0.35)';
        for (let i = 0; i < 70; i++)
            c.fillRect(tilf(i, 5) * f.b, f.y + 18 + tilf(i, 6) * 110, 9, 6);
    },
    stein: (c, p, v, f) => {
        mangekant(c, p);
        c.fillStyle = blandet(v.fyll, '#ffffff', v.nr % 3 ? 0 : 0.18);
        c.fill();
        const n = p.length;
        c.lineWidth = 3;
        c.strokeStyle = `rgba(255,255,255,${0.6 - f.mork * 0.35})`;
        const i = krympet(p, 0.7);
        c.beginPath();
        c.moveTo(i[n - 1].x, i[n - 1].y);
        c.lineTo(i[n - 2].x, i[n - 2].y);
        c.stroke();
        mangekant(c, p);
        c.strokeStyle = v.kant ?? '#2a1c28';
        c.lineWidth = v.kant ? 4 : 3;
        c.stroke();
    },
};

/** Eieren har ikke valgt ennå. Til da åpner spillet med et galleri. Rekkefølgen er alfabetisk. */
export const STILER: Stil[] = [
    BLAATEGNING,
    BILLEDVEV,
    GLASSMALERI,
    GRAASTEIN,
    KVELDSSOL,
    PERGAMENT,
    PIKSEL,
    TREKLOSSER,
];
