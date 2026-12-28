// Månenatt, tegnestilen eieren valgte: blått månelys, takstein og varme lykter.
// Alt er i ruter: én rute på kartet er 1.

import type { By, Punkt } from './by';

type G = CanvasRenderingContext2D;
export type Uro = 'rolig' | 'urolig' | 'jakter';

/** Delen av verden som tegnes. Den går utenfor kartet når skjermen er større. */
export interface Utsnitt {
    x0: number;
    y0: number;
    x1: number;
    y1: number;
}

export interface Figur extends Punkt {
    vinkel: number;
    /** Hvor langt figuren har gått. Får beina til å bevege seg. */
    skritt: number;
}

interface Stil {
    /** Farger på det som ligger over kartet. */
    farge: {
        menneske: string;
        gjemme: string;
        ting: string;
        maal: string;
        skilt: string;
        skiltTekst: string;
        kant: string;
        vei: string;
        sikte: string;
        stein: string;
        loeping: string;
        /** Der kartet slutter. */
        ytre: string;
    };
    bunn: (g: G, by: By, u: Utsnitt) => void;
    /** `naer` er det vakta ser overalt, `fjern` er det den bare ser i månelyset (`lys`). */
    kjegle: (g: G, naer: Path2D, fjern: Path2D, lys: Path2D, v: Punkt, uro: Uro) => void;
    vakt: (g: G, f: Figur, uro: Uro) => void;
    kurer: (g: G, f: Figur) => void;
    folge: (g: G, f: Figur) => void;
    /** Mørke kanter over hele skjermen, i skjermpiksler. */
    over: (g: G, b: number, h: number) => void;
}

/** Fast tilfeldig tall fra 0 til 1, så kartet ser likt ut hver gang. */
export const tilf = (x: number, y: number, n = 0) => {
    const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453;
    return v - Math.floor(v);
};

interface Hus {
    x: number;
    y: number;
    b: number;
    h: number;
}

/** Deler alt som er hus i firkanter, så hvert hus kan få sitt eget tak. */
const husene = (by: By, u: Utsnitt, maksB = 5, maksH = 4): Hus[] => {
    const tatt = new Set<string>();
    const ledig = (x: number, y: number) =>
        x < u.x1 && y < u.y1 && by.erHus(x, y) && !tatt.has(`${x},${y}`);
    const ut: Hus[] = [];
    for (let y = u.y0; y < u.y1; y++)
        for (let x = u.x0; x < u.x1; x++) {
            if (!ledig(x, y)) continue;
            const maks = 2 + Math.floor(tilf(x, y) * (maksB - 1));
            let b = 1;
            while (b < maks && ledig(x + b, y)) b++;
            let h = 1;
            const rad = (r: number) =>
                Array.from({ length: b }, (_, i) => ledig(x + i, r)).every(Boolean);
            while (h < maksH && rad(y + h)) h++;
            for (let i = 0; i < b; i++) for (let j = 0; j < h; j++) tatt.add(`${x + i},${y + j}`);
            ut.push({ x, y, b, h });
        }
    return ut;
};

const ruter = (u: Utsnitt, gjor: (x: number, y: number) => void) => {
    for (let y = u.y0; y < u.y1; y++) for (let x = u.x0; x < u.x1; x++) gjor(x, y);
};

/** Streken der hus møter gate. */
const kanter = (by: By, u: Utsnitt) => {
    const p = new Path2D();
    const strek = (x1: number, y1: number, x2: number, y2: number) => {
        p.moveTo(x1, y1);
        p.lineTo(x2, y2);
    };
    ruter(u, (x, y) => {
        if (!by.erHus(x, y)) return;
        if (!by.erHus(x + 1, y)) strek(x + 1, y, x + 1, y + 1);
        if (!by.erHus(x - 1, y)) strek(x, y, x, y + 1);
        if (!by.erHus(x, y + 1)) strek(x, y + 1, x + 1, y + 1);
        if (!by.erHus(x, y - 1)) strek(x, y, x + 1, y);
    });
    return p;
};

/** Gjør byen utenfor kartet mørkere, så eleven ser hvor spillet er. */
const demp = (g: G, by: By, u: Utsnitt, farge: string) => {
    const p = new Path2D();
    p.rect(u.x0, u.y0, u.x1 - u.x0, u.y1 - u.y0);
    p.rect(0, 0, by.bredde, by.hoyde);
    g.fillStyle = farge;
    g.fill(p, 'evenodd');
};

const sirkel = (g: G, x: number, y: number, r: number) => {
    g.beginPath();
    g.arc(x, y, r, 0, 7);
};

interface Drakt {
    kant: string;
    frakk: string;
    lue: string;
    bein: string;
    /** Farget skjerf eller belte, så figuren er lett å kjenne igjen. */
    merke: string;
    hjelm?: boolean;
    storrelse?: number;
}

/** En figur sett rett ovenfra: støvler, skuldre og lue. */
const ovenfra = (g: G, f: Figur, d: Drakt) => {
    const s = d.storrelse ?? 1;
    const gang = Math.sin(f.skritt * 5) * 0.16;
    g.save();
    g.translate(f.x, f.y);
    g.rotate(f.vinkel);
    g.scale(s, s);
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.beginPath();
    g.ellipse(0.06, 0.08, 0.32, 0.4, 0, 0, 7);
    g.fill();
    g.strokeStyle = d.kant;
    g.lineWidth = 0.07;
    g.fillStyle = d.bein;
    for (const side of [-1, 1]) {
        g.beginPath();
        g.ellipse(gang * side + 0.04, side * 0.13, 0.15, 0.09, 0, 0, 7);
        g.fill();
        g.stroke();
    }
    g.fillStyle = d.frakk;
    g.beginPath();
    g.ellipse(0, 0, 0.21, 0.37, 0, 0, 7);
    g.stroke();
    g.fill();
    g.strokeStyle = d.merke;
    g.lineWidth = 0.08;
    g.beginPath();
    g.ellipse(0, 0, 0.18, 0.25, 0, 0, 7);
    g.stroke();
    g.strokeStyle = d.kant;
    g.lineWidth = 0.06;
    g.fillStyle = d.lue;
    sirkel(g, 0, 0, d.hjelm ? 0.22 : 0.19);
    g.fill();
    g.stroke();
    if (!d.hjelm) {
        g.beginPath();
        g.ellipse(0.17, 0, 0.09, 0.14, 0, 0, 7);
        g.fill();
        g.stroke();
    }
    g.restore();
};

const RGB = { rolig: '255,214,120', urolig: '255,150,50', jakter: '255,72,60' };

const pipe = ({ x, y, b, h }: Hus): Punkt => ({
    x: x + b * (0.25 + tilf(x, y, 5) * 0.5),
    y: y + h * (0.2 + tilf(x, y, 6) * 0.4),
});

/** Pipene det ryker av: omtrent hver tredje. Midt i åpningen. */
export const piper = (by: By, u: Utsnitt): Punkt[] =>
    husene(by, u)
        .filter((h) => h.b * h.h >= 3 && tilf(h.x, h.y, 11) < 0.35)
        .map(pipe)
        .map((p) => ({ x: p.x + 0.17, y: p.y + 0.15 }));

const tak = (g: G, x: number, y: number, b: number, h: number) => {
    const langs = b >= h;
    const tone = tilf(x, y, 3) * 10;
    const flate = (lys: number, fx: number, fy: number, fb: number, fh: number) => {
        g.fillStyle = `hsl(${222 + tone},${24 + tone}%,${lys}%)`;
        g.fillRect(fx, fy, fb, fh);
    };
    if (langs) {
        flate(29, x, y, b, h / 2);
        flate(16, x, y + h / 2, b, h / 2);
    } else {
        flate(27, x, y, b / 2, h);
        flate(17, x + b / 2, y, b / 2, h);
    }
    // Rader med takstein.
    g.strokeStyle = 'rgba(8,12,26,0.4)';
    g.lineWidth = 0.035;
    g.beginPath();
    const [lengde, bredde] = langs ? [b, h] : [h, b];
    for (let r = 0.22; r < bredde; r += 0.22) {
        if (langs) {
            g.moveTo(x, y + r);
            g.lineTo(x + b, y + r);
        } else {
            g.moveTo(x + r, y);
            g.lineTo(x + r, y + h);
        }
        for (let s = tilf(r, y, x) * 0.3; s < lengde; s += 0.3) {
            if (langs) {
                g.moveTo(x + s, y + r - 0.22);
                g.lineTo(x + s, y + r);
            } else {
                g.moveTo(x + r - 0.22, y + s);
                g.lineTo(x + r, y + s);
            }
        }
    }
    g.stroke();
    // Mønet fanger månelyset.
    g.strokeStyle = 'rgba(178,203,255,0.55)';
    g.lineWidth = 0.07;
    g.beginPath();
    if (langs) {
        g.moveTo(x + 0.06, y + h / 2);
        g.lineTo(x + b - 0.06, y + h / 2);
    } else {
        g.moveTo(x + b / 2, y + 0.06);
        g.lineTo(x + b / 2, y + h - 0.06);
    }
    g.stroke();
    g.strokeStyle = 'rgba(5,8,18,0.8)';
    g.lineWidth = 0.06;
    g.strokeRect(x, y, b, h);
    if (b * h < 3) return;
    const { x: px, y: py } = pipe({ x, y, b, h });
    g.fillStyle = 'rgba(0,0,0,0.4)';
    g.fillRect(px + 0.1, py + 0.1, 0.4, 0.36);
    g.fillStyle = '#5a4550';
    g.fillRect(px, py, 0.34, 0.3);
    g.fillStyle = '#120f18';
    g.fillRect(px + 0.08, py + 0.07, 0.18, 0.16);
};

const gran = (g: G, x: number, y: number) => {
    const cx = x + 0.5 + (tilf(x, y) - 0.5) * 0.2;
    const cy = y + 0.5 + (tilf(x, y, 1) - 0.5) * 0.2;
    [0.68, 0.48, 0.27].forEach((r, i) => {
        g.fillStyle = ['#0d2029', '#17343c', '#2b5157'][i];
        g.beginPath();
        for (let k = 0; k < 18; k++) {
            const a = (k / 18) * Math.PI * 2 + tilf(x, y, i);
            const l = k % 2 ? r : r * 0.72;
            g.lineTo(cx + Math.cos(a) * l - i * 0.05, cy + Math.sin(a) * l - i * 0.05);
        }
        g.fill();
    });
};

export const STIL: Stil = {
    farge: {
        menneske: '#ffb36b',
        gjemme: '#7fe3cf',
        ting: '#ffd76a',
        maal: '#ffffff',
        skilt: 'rgba(8,12,26,0.92)',
        skiltTekst: '#e3e8f3',
        kant: '#070a16',
        vei: 'rgba(255,255,255,0.85)',
        sikte: 'rgba(200,228,255,0.9)',
        stein: '190,225,255',
        loeping: '255,190,120',
        ytre: '#0a1020',
    },
    bunn: (g, by, u) => {
        const skog = by.tema === 'skog';
        g.fillStyle = skog ? '#0c1a22' : '#141b30';
        g.fillRect(u.x0, u.y0, u.x1 - u.x0, u.y1 - u.y0);
        ruter(u, (x, y) => {
            if (by.erHus(x, y)) return;
            const morkt = by.erSkygge(x, y);
            g.fillStyle = skog ? (morkt ? '#223c42' : '#7f9da0') : morkt ? '#2a3553' : '#7386ab';
            g.fillRect(x, y, 1.01, 1.01);
            if (skog) {
                for (let i = 0; i < 7; i++) {
                    g.fillStyle = morkt ? 'rgba(120,170,165,0.18)' : 'rgba(235,250,245,0.3)';
                    g.fillRect(x + tilf(x, y, i) * 0.9, y + tilf(x, y, i + 9) * 0.9, 0.06, 0.12);
                }
                return;
            }
            // Brostein.
            for (let r = 0; r < 4; r++)
                for (let k = 0; k < 4; k++) {
                    const l = tilf(x * 4 + k, y * 4 + r);
                    g.fillStyle = morkt
                        ? `rgba(110,130,185,${0.08 + l * 0.14})`
                        : `rgba(225,236,255,${0.12 + l * 0.3})`;
                    g.beginPath();
                    g.roundRect(
                        x + k * 0.25 + 0.02 + (r % 2) * 0.04,
                        y + r * 0.25 + 0.02,
                        0.2,
                        0.2,
                        0.06
                    );
                    g.fill();
                }
        });
        ruter(u, (x, y) => {
            if (!by.erPortrom(x, y)) return;
            g.fillStyle = '#070b16';
            g.fillRect(x, y, 1, 1);
            g.strokeStyle = skog ? '#5d8a7a' : '#a07a52';
            g.lineWidth = 0.09;
            g.strokeRect(x + 0.06, y + 0.06, 0.88, 0.88);
        });
        if (skog)
            ruter(u, (x, y) => {
                if (by.erHus(x, y)) gran(g, x, y);
            });
        else {
            for (const h of husene(by, u)) tak(g, h.x, h.y, h.b, h.h);
            g.strokeStyle = 'rgba(150,178,235,0.75)';
            g.lineWidth = 0.05;
            g.stroke(kanter(by, u));
        }
        demp(g, by, u, 'rgba(6,9,20,0.62)');
    },
    kjegle: (g, naer, fjern, lys, v, uro) => {
        const rgb = RGB[uro];
        const glod = g.createRadialGradient(v.x, v.y, 0.2, v.x, v.y, 7.5);
        glod.addColorStop(0, `rgba(${rgb},0.75)`);
        glod.addColorStop(0.5, `rgba(${rgb},0.42)`);
        glod.addColorStop(1, `rgba(${rgb},0.3)`);
        g.fillStyle = glod;
        g.fill(naer);
        g.strokeStyle = `rgba(${rgb},0.8)`;
        g.lineWidth = 0.05;
        g.stroke(naer);
        g.save();
        g.clip(lys);
        g.fill(fjern);
        g.stroke(fjern);
        g.restore();
    },
    vakt: (g, f, uro) => {
        ovenfra(g, f, {
            kant: '#0a0e1c',
            frakk: uro === 'jakter' ? '#b8433a' : '#77836f',
            lue: '#8d9a86',
            bein: '#14161f',
            merke: `rgb(${RGB[uro]})`,
            hjelm: true,
            storrelse: 1.2,
        });
        // Lykta i hånda.
        const x = f.x + Math.cos(f.vinkel + 0.7) * 0.42;
        const y = f.y + Math.sin(f.vinkel + 0.7) * 0.42;
        g.fillStyle = `rgb(${RGB[uro]})`;
        sirkel(g, x, y, 0.11);
        g.fill();
    },
    kurer: (g, f) => {
        const glod = g.createRadialGradient(f.x, f.y, 0.2, f.x, f.y, 0.95);
        glod.addColorStop(0, 'rgba(150,190,255,0.75)');
        glod.addColorStop(1, 'rgba(150,190,255,0)');
        g.fillStyle = glod;
        sirkel(g, f.x, f.y, 0.95);
        g.fill();
        ovenfra(g, f, {
            kant: '#0a1233',
            frakk: '#2f6bff',
            lue: '#f1c94f',
            bein: '#1b2440',
            merke: '#ffffff',
            storrelse: 1.3,
        });
    },
    folge: (g, f) =>
        ovenfra(g, f, {
            kant: '#241208',
            frakk: '#e08a4c',
            lue: '#ffcf9c',
            bein: '#33231b',
            merke: '#ffe2bd',
            storrelse: 1.1,
        }),
    over: (g, b, h) => {
        const v = g.createRadialGradient(
            b / 2,
            h / 2,
            Math.min(b, h) * 0.35,
            b / 2,
            h / 2,
            Math.max(b, h) * 0.72
        );
        v.addColorStop(0, 'rgba(4,7,18,0)');
        v.addColorStop(1, 'rgba(4,7,18,0.55)');
        g.fillStyle = v;
        g.fillRect(0, 0, b, h);
    },
};
