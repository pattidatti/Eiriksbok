// Det alle tegnestilene deler. Alt er i ruter: én rute på kartet er 1.

import type { By, Punkt } from '../by';

export type G = CanvasRenderingContext2D;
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

export interface Stil {
    id: string;
    navn: string;
    /** Tegn med så få piksler per rute, og blås det opp. */
    piksler?: number;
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
    /** Vær og lys over hele skjermen, i skjermpiksler. */
    over?: (g: G, b: number, h: number, tid: number) => void;
}

/** Fast tilfeldig tall fra 0 til 1, så kartet ser likt ut hver gang. */
export const tilf = (x: number, y: number, n = 0) => {
    const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453;
    return v - Math.floor(v);
};

export const velg = <T>(liste: T[], t: number) => liste[Math.floor(t * liste.length)];

export interface Hus {
    x: number;
    y: number;
    b: number;
    h: number;
}

/** Deler alt som er hus i firkanter, så hvert hus kan få sitt eget tak. */
export const husene = (by: By, u: Utsnitt, maksB = 5, maksH = 4): Hus[] => {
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

export const ruter = (u: Utsnitt, gjor: (x: number, y: number) => void) => {
    for (let y = u.y0; y < u.y1; y++) for (let x = u.x0; x < u.x1; x++) gjor(x, y);
};

/** Streken der hus møter gate. */
export const kanter = (by: By, u: Utsnitt) => {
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
export const demp = (g: G, by: By, u: Utsnitt, farge: string) => {
    const p = new Path2D();
    p.rect(u.x0, u.y0, u.x1 - u.x0, u.y1 - u.y0);
    p.rect(0, 0, by.bredde, by.hoyde);
    g.fillStyle = farge;
    g.fill(p, 'evenodd');
};

export const sirkel = (g: G, x: number, y: number, r: number) => {
    g.beginPath();
    g.arc(x, y, r, 0, 7);
};

export interface Drakt {
    kant: string;
    frakk: string;
    lue: string;
    hud: string;
    bein: string;
    /** Farget skjerf eller belte, så figuren er lett å kjenne igjen. */
    merke: string;
    hjelm?: boolean;
    storrelse?: number;
    /** Tykkelsen på omrisset. */
    strek?: number;
}

/** En figur sett rett ovenfra: støvler, skuldre og lue. */
export const ovenfra = (g: G, f: Figur, d: Drakt) => {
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

/** En figur som står oppreist, sett litt skrått ovenfra. */
export const oppreist = (g: G, f: Figur, d: Drakt) => {
    const s = d.storrelse ?? 1;
    const vei = Math.cos(f.vinkel) < -0.2 ? -1 : 1;
    const bort = Math.sin(f.vinkel) < -0.6;
    const gang = Math.sin(f.skritt * 5);
    g.save();
    g.translate(f.x, f.y + 0.28);
    g.fillStyle = 'rgba(10,16,34,0.35)';
    g.beginPath();
    g.ellipse(0.05, 0.02, 0.32 * s, 0.13 * s, 0, 0, 7);
    g.fill();
    g.scale(vei * s, s);
    g.translate(0, -Math.abs(gang) * 0.04);
    g.lineJoin = 'round';
    g.strokeStyle = d.kant;
    g.lineWidth = d.strek ?? 0.09;
    const del = (farge: string, tegn: () => void) => {
        g.fillStyle = farge;
        g.beginPath();
        tegn();
        g.stroke();
        g.fill();
    };
    del(d.bein, () => {
        g.roundRect(-0.15 + gang * 0.06, -0.2, 0.12, 0.2, 0.03);
        g.roundRect(0.03 - gang * 0.06, -0.2, 0.12, 0.2, 0.03);
    });
    del(d.frakk, () => {
        g.moveTo(-0.15, -0.58);
        g.lineTo(0.15, -0.58);
        g.lineTo(0.24, -0.14);
        g.lineTo(-0.24, -0.14);
        g.closePath();
    });
    g.fillStyle = d.merke;
    g.fillRect(-0.17, -0.58, 0.34, 0.1);
    del(bort ? d.lue : d.hud, () => g.arc(0, -0.74, 0.18, 0, 7));
    del(d.lue, () => {
        if (d.hjelm) {
            g.moveTo(-0.26, -0.74);
            g.quadraticCurveTo(-0.24, -1, 0, -1);
            g.quadraticCurveTo(0.24, -1, 0.26, -0.74);
        } else {
            g.moveTo(-0.2, -0.8);
            g.quadraticCurveTo(-0.18, -0.98, 0.02, -0.96);
            g.quadraticCurveTo(0.2, -0.94, 0.3, -0.8);
        }
        g.closePath();
    });
    if (!bort) {
        g.fillStyle = d.kant;
        sirkel(g, 0.08, -0.7, 0.028);
        g.fill();
    }
    g.restore();
};
