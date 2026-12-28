// Kartene, og alt terrenget gjør med en avdeling: høyde, fart, vei utenom elva.

import type { EnhetType, Ellipse, Kart, Punkt } from './typer';

export const BREDDE = 1200;
export const HOYDE = 640;
export const KANT = 24;

const elvNord = (x: number, bredde: number) => ({
    bredde,
    punkter: [
        { x: x + 30, y: -20 },
        { x: x - 14, y: 130 },
        { x: x, y: 260 },
        { x: x, y: 380 },
        { x: x + 26, y: 500 },
        { x: x - 10, y: 660 },
    ],
});

export const KART = {
    sletta: {
        id: 'sletta',
        aaser: [{ x: 900, y: 120, rx: 220, ry: 150, h: 9 }],
        skog: [
            { x: 240, y: 70, rx: 120, ry: 50 },
            { x: 700, y: 590, rx: 150, ry: 56 },
        ],
        myr: [],
        broer: [],
    },
    aasen: {
        id: 'aasen',
        aaser: [
            { x: 330, y: 320, rx: 270, ry: 290, h: 30 },
            { x: 960, y: 560, rx: 200, ry: 140, h: 8 },
        ],
        skog: [
            { x: 520, y: 70, rx: 150, ry: 62 },
            { x: 900, y: 130, rx: 90, ry: 55 },
        ],
        myr: [],
        broer: [],
    },
    brua: {
        id: 'brua',
        aaser: [{ x: 120, y: 120, rx: 210, ry: 170, h: 20 }],
        skog: [
            { x: 330, y: 560, rx: 150, ry: 60 },
            { x: 1070, y: 70, rx: 110, ry: 60 },
        ],
        myr: [{ x: 510, y: 540, rx: 70, ry: 60 }],
        elv: elvNord(610, 58),
        broer: [{ x: 610, y: 320, lengde: 96, bredde: 46 }],
    },
    skogen: {
        id: 'skogen',
        aaser: [{ x: 600, y: 320, rx: 200, ry: 160, h: 10 }],
        skog: [
            { x: 560, y: 90, rx: 250, ry: 88 },
            { x: 560, y: 560, rx: 250, ry: 84 },
        ],
        myr: [{ x: 780, y: 330, rx: 80, ry: 70 }],
        broer: [],
    },
    hastings: {
        id: 'hastings',
        aaser: [{ x: 880, y: 320, rx: 270, ry: 330, h: 30 }],
        skog: [
            { x: 960, y: 50, rx: 190, ry: 62 },
            { x: 960, y: 596, rx: 190, ry: 58 },
        ],
        myr: [
            { x: 640, y: 570, rx: 90, ry: 46 },
            { x: 630, y: 70, rx: 80, ry: 44 },
        ],
        broer: [],
    },
    azincourt: {
        id: 'azincourt',
        aaser: [{ x: 260, y: 320, rx: 260, ry: 260, h: 6 }],
        // Tett skog på begge sider gjør marka smalere der hærene møtes.
        skog: [
            { x: 560, y: 40, rx: 330, ry: 96 },
            { x: 560, y: 604, rx: 330, ry: 92 },
        ],
        // Nypløyd åker etter mye regn.
        myr: [
            { x: 640, y: 225, rx: 170, ry: 104 },
            { x: 650, y: 325, rx: 180, ry: 100 },
            { x: 640, y: 425, rx: 170, ry: 104 },
        ],
        broer: [],
    },
    cannae: {
        id: 'cannae',
        aaser: [{ x: 160, y: 60, rx: 240, ry: 130, h: 12 }],
        skog: [],
        myr: [],
        elv: {
            bredde: 56,
            punkter: [
                { x: -20, y: 612 },
                { x: 300, y: 622 },
                { x: 640, y: 606 },
                { x: 900, y: 620 },
                { x: 1220, y: 604 },
            ],
        },
        broer: [],
    },
} satisfies Record<string, Kart>;

export type KartId = keyof typeof KART;

export const klem = (v: number, lav: number, hoy: number) => Math.max(lav, Math.min(hoy, v));
export const avstand = (a: Punkt, b: Punkt) => Math.hypot(a.x - b.x, a.y - b.y);

const iEllipse = (e: Ellipse, x: number, y: number) =>
    ((x - e.x) / e.rx) ** 2 + ((y - e.y) / e.ry) ** 2 < 1;

export const hoydeI = (kart: Kart, x: number, y: number) => {
    let sum = 0;
    for (const a of kart.aaser) {
        const d = ((x - a.x) / a.rx) ** 2 + ((y - a.y) / a.ry) ** 2;
        if (d < 1) sum += a.h * (1 - d) ** 2;
    }
    return sum;
};

export const erSkog = (kart: Kart, x: number, y: number) =>
    kart.skog.some((e) => iEllipse(e, x, y));
export const erMyr = (kart: Kart, x: number, y: number) => kart.myr.some((e) => iEllipse(e, x, y));
export const erBru = (kart: Kart, x: number, y: number) =>
    kart.broer.some((b) => Math.abs(x - b.x) < b.lengde / 2 && Math.abs(y - b.y) < b.bredde / 2);

const tilLinje = (p: Punkt, a: Punkt, b: Punkt) => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const t = klem(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(p.x - a.x - dx * t, p.y - a.y - dy * t);
};

export const erVann = (kart: Kart, x: number, y: number) => {
    if (!kart.elv || erBru(kart, x, y)) return false;
    const { punkter, bredde } = kart.elv;
    for (let i = 1; i < punkter.length; i++) {
        if (tilLinje({ x, y }, punkter[i - 1], punkter[i]) < bredde / 2) return true;
    }
    return false;
};

export const framkommelig = (kart: Kart, x: number, y: number) =>
    x >= KANT && y >= KANT && x <= BREDDE - KANT && y <= HOYDE - KANT && !erVann(kart, x, y);

export const terrengFart = (kart: Kart, type: EnhetType, x: number, y: number) => {
    if (erMyr(kart, x, y)) return type === 'rytter' ? 0.3 : 0.45;
    if (erSkog(kart, x, y)) return type === 'rytter' ? 0.38 : 0.7;
    return 1;
};

/** Nærmeste sted en avdeling kan stå. Brukes når eleven peker ut i elva. */
export const naermesteFrie = (kart: Kart, p: Punkt): Punkt => {
    const x = klem(p.x, KANT, BREDDE - KANT);
    const y = klem(p.y, KANT, HOYDE - KANT);
    if (framkommelig(kart, x, y)) return { x, y };
    for (let r = 8; r < 200; r += 8) {
        for (let i = 0; i < 16; i++) {
            const v = (i / 16) * Math.PI * 2;
            const q = { x: x + Math.cos(v) * r, y: y + Math.sin(v) * r };
            if (framkommelig(kart, q.x, q.y)) return q;
        }
    }
    return { x, y };
};

/* --- Veien utenom elva: A* på et grovt rutenett ---------------------------- */

const RUTE = 20;
const KOL = BREDDE / RUTE;
const RAD = HOYDE / RUTE;
const rutenett = new WeakMap<Kart, Partial<Record<EnhetType, Float32Array>>>();

const hentRuter = (kart: Kart, type: EnhetType) => {
    let alle = rutenett.get(kart);
    if (!alle) rutenett.set(kart, (alle = {}));
    let ruter = alle[type];
    if (!ruter) {
        ruter = new Float32Array(KOL * RAD);
        for (let r = 0; r < RAD; r++) {
            for (let k = 0; k < KOL; k++) {
                const x = (k + 0.5) * RUTE;
                const y = (r + 0.5) * RUTE;
                ruter[r * KOL + k] = framkommelig(kart, x, y)
                    ? 1 / terrengFart(kart, type, x, y)
                    : Infinity;
            }
        }
        alle[type] = ruter;
    }
    return ruter;
};

const friLinje = (kart: Kart, a: Punkt, b: Punkt) => {
    const steg = Math.ceil(avstand(a, b) / 8);
    for (let i = 1; i <= steg; i++) {
        const t = i / steg;
        if (!framkommelig(kart, a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)) return false;
    }
    return true;
};

const NABOER = [
    [1, 0, 1],
    [-1, 0, 1],
    [0, 1, 1],
    [0, -1, 1],
    [1, 1, 1.414],
    [1, -1, 1.414],
    [-1, 1, 1.414],
    [-1, -1, 1.414],
];

/** Rett fram når det går an. Ellers finner avdelingen veien over brua. */
export const finnSti = (kart: Kart, type: EnhetType, fra: Punkt, til: Punkt): Punkt[] => {
    const maal = naermesteFrie(kart, til);
    if (!kart.elv || friLinje(kart, fra, maal)) return [maal];
    const ruter = hentRuter(kart, type);
    const rute = (p: Punkt) =>
        klem(Math.floor(p.y / RUTE), 0, RAD - 1) * KOL + klem(Math.floor(p.x / RUTE), 0, KOL - 1);
    const start = rute(fra);
    const slutt = rute(maal);
    const kostnad = new Float32Array(KOL * RAD).fill(Infinity);
    const forrige = new Int32Array(KOL * RAD).fill(-1);
    const ferdig = new Uint8Array(KOL * RAD);
    const sx = slutt % KOL;
    const sy = Math.floor(slutt / KOL);
    const heap: [number, number][] = [[0, start]];
    kostnad[start] = 0;
    while (heap.length) {
        // Enkel binærhaug: nettet har under 2000 ruter.
        const [, naa] = heap[0];
        const siste = heap.pop()!;
        if (heap.length) {
            heap[0] = siste;
            for (let i = 0; ;) {
                const v = i * 2 + 1;
                if (v >= heap.length) break;
                const m = v + 1 < heap.length && heap[v + 1][0] < heap[v][0] ? v + 1 : v;
                if (heap[m][0] >= heap[i][0]) break;
                [heap[m], heap[i]] = [heap[i], heap[m]];
                i = m;
            }
        }
        if (naa === slutt) break;
        if (ferdig[naa]) continue;
        ferdig[naa] = 1;
        const k = naa % KOL;
        const r = Math.floor(naa / KOL);
        for (const [dk, dr, lengde] of NABOER) {
            const nk = k + dk;
            const nr = r + dr;
            if (nk < 0 || nr < 0 || nk >= KOL || nr >= RAD) continue;
            const n = nr * KOL + nk;
            // Slutten kan ligge i en rute der midtpunktet er vann.
            const pris = n === slutt ? 1 : ruter[n];
            if (pris === Infinity) continue;
            const g = kostnad[naa] + pris * lengde;
            if (g >= kostnad[n]) continue;
            kostnad[n] = g;
            forrige[n] = naa;
            heap.push([g + Math.hypot(nk - sx, nr - sy), n]);
            for (let i = heap.length - 1; i > 0;) {
                const p = (i - 1) >> 1;
                if (heap[p][0] <= heap[i][0]) break;
                [heap[p], heap[i]] = [heap[i], heap[p]];
                i = p;
            }
        }
    }
    if (forrige[slutt] === -1) return [maal];
    const raa: Punkt[] = [maal];
    for (let n = forrige[slutt]; n !== -1 && n !== start; n = forrige[n]) {
        raa.push({ x: ((n % KOL) + 0.5) * RUTE, y: (Math.floor(n / KOL) + 0.5) * RUTE });
    }
    raa.reverse();
    const sti: Punkt[] = [];
    let her = fra;
    for (let i = 0; i < raa.length;) {
        let j = raa.length - 1;
        while (j > i && !friLinje(kart, her, raa[j])) j--;
        sti.push(raa[j]);
        her = raa[j];
        i = j + 1;
    }
    return sti;
};
