// De store som går rundt i landet: bergtrollene, tåkehjorten, sjøormen og risen med lykta.
// Hvor de er, følger bare av klokka i verden. Derfor ser alle dem på samme sted, uten at noen sender noe.

import { bland, jevn, klem } from './tall';

export type Kjempeslag = 'troll' | 'hjort' | 'orm' | 'rise';
export type Kjempe = {
    id: string;
    slag: Kjempeslag;
    navn: string;
    /** Omtrent så høy, i meter. */
    hoy: number;
    /** Meter i sekundet, og hvor langt det er mellom to fotspor. */
    fart: number;
    steg: number;
    /** Hvor på runden den er når klokka er null, 0-1. */
    skift: number;
    rute: Rute;
};
type Rute = { x: Float64Array; z: Float64Array; lengde: number };
export type Kjempested = { x: number; z: number; r: number };

/** En myk, lukket runde gjennom punktene, delt i like lange biter. */
const runde = (p: [number, number][]): Rute => {
    const n = p.length,
        tett: [number, number][] = [];
    for (let i = 0; i < n; i++) {
        const [a, b, c, d] = [p[(i + n - 1) % n], p[i], p[(i + 1) % n], p[(i + 2) % n]];
        for (let k = 0; k < 24; k++) {
            const t = k / 24,
                f = (q: 0 | 1) =>
                    0.5 *
                    (2 * b[q] +
                        (c[q] - a[q]) * t +
                        (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t +
                        (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t);
            tett.push([f(0), f(1)]);
        }
    }
    const langs = [0];
    for (let i = 1; i <= tett.length; i++) {
        const [a, b] = [tett[i - 1], tett[i % tett.length]];
        langs.push(langs[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
    }
    const lengde = langs[tett.length],
        N = Math.round(lengde / 4),
        x = new Float64Array(N),
        z = new Float64Array(N);
    for (let i = 0, k = 0; i < N; i++) {
        const s = (i / N) * lengde;
        while (langs[k + 1] < s) k++;
        const u = (s - langs[k]) / (langs[k + 1] - langs[k] || 1),
            b = tett[(k + 1) % tett.length];
        x[i] = bland(tett[k][0], b[0], u);
        z[i] = bland(tett[k][1], b[1], u);
    }
    return { x, z, lengde };
};

// Runden går rundt byen, enga og stupet. Den som bor på enga, ser ett av de to trollene hvert sjuende minutt.
// prettier-ignore
const DALEN = runde([[-290, 20], [-292, 130], [-262, 226], [-226, 330], [-120, 400], [40, 470], [190, 462], [262, 350], [266, 230], [274, 130], [268, -20], [252, -130], [200, -214], [90, -244], [0, -240], [-150, -236], [-300, -232], [-440, -196], [-448, -70], [-372, -28]]);
// prettier-ignore
const LUNDENE = runde([[-128, 306], [-196, 330], [-262, 400], [-254, 510], [-60, 524], [60, 556], [240, 540], [330, 480], [262, 436], [130, 456], [10, 440], [-76, 392]]);
// prettier-ignore
const OSTOVER = runde([[540, 40], [570, 150], [650, 206], [760, 212], [880, 230], [900, 410], [770, 480], [630, 470], [510, 440], [452, 350], [440, 250], [486, 130]]);
const FJORDEN = runde([
    [-1110, 1650],
    [-1170, 1800],
    [-1290, 1820],
    [-1370, 1740],
    [-1330, 1630],
    [-1210, 1610],
]);
// prettier-ignore
export const KJEMPER: Kjempe[] = [
    { id: 'troll1', slag: 'troll', navn: 'Skogkallen', hoy: 24, fart: 3, steg: 4.7, skift: 0, rute: DALEN },
    { id: 'troll2', slag: 'troll', navn: 'Fjellmor', hoy: 24, fart: 3, steg: 4.7, skift: 0.5, rute: DALEN },
    { id: 'hjort', slag: 'hjort', navn: 'Tåkehjorten', hoy: 14, fart: 2.6, steg: 3.2, skift: 0.2, rute: LUNDENE },
    { id: 'rise', slag: 'rise', navn: 'Lyktemannen', hoy: 17, fart: 3.4, steg: 5.2, skift: 0.6, rute: OSTOVER },
    { id: 'orm', slag: 'orm', navn: 'Sjøormen', hoy: 9, fart: 6, steg: 0, skift: 0, rute: FJORDEN },
];

/** Hvor langt den har gått når klokka er `tid` sekunder. Tallet vokser hele tida, så fotsporene kan telles. */
export const gaatt = (k: Kjempe, tid: number) => {
    const l = k.rute.lengde;
    return ((((tid * k.fart) / l + k.skift) % 1) + 1) * l;
};
/** Punktet `s` meter ut på runden, og hvilken vei runden går der. */
export const paaRunden = ({ rute: { x, z, lengde } }: Kjempe, s: number): Kjempested => {
    const n = x.length,
        f = ((((s / lengde) % 1) + 1) % 1) * n,
        i = Math.floor(f) % n,
        u = f - Math.floor(f),
        a = (q: number) => (q + n) % n,
        px = bland(x[i], x[a(i + 1)], u),
        pz = bland(z[i], z[a(i + 1)], u),
        // Retningen måles over noen meter, så den snur seg rolig.
        dx = bland(x[a(i + 2)], x[a(i + 3)], u) - bland(x[a(i - 2)], x[a(i - 1)], u),
        dz = bland(z[a(i + 2)], z[a(i + 3)], u) - bland(z[a(i - 2)], z[a(i - 1)], u);
    return { x: px, z: pz, r: Math.atan2(dx, dz) };
};
export const kjempeVed = (k: Kjempe, tid: number) => paaRunden(k, gaatt(k, tid));
/** Sekunder før den er nærmere punktet enn `d`, eller null hvis den aldri kommer så nær. */
export const kommerOm = (k: Kjempe, tid: number, x: number, z: number, d: number) => {
    for (let t = 0; t * k.fart < k.rute.lengde; t += 2) {
        const p = kjempeVed(k, tid + t);
        if (Math.hypot(p.x - x, p.z - z) < d) return t;
    }
    return null;
};

/** Så stor del av steget står foten i bakken. */
export const STAAR = 0.64;
/**
 * Foten på den ene siden (`side` 0 eller 1): hvor langt ute på runden den står, hvor høyt den er løftet (0-1),
 * og nummeret på fotsporet. Foten står stille i bakken til den løftes, så ingen glir.
 */
export const foten = (s: number, steg: number, side: number) => {
    const rundt = steg * 2,
        f = s / rundt + side * 0.5,
        nr = Math.floor(f),
        u = f - nr,
        // Kroppen er rett over foten midt i tida den står.
        staar = (nr - side * 0.5 + STAAR / 2) * rundt,
        t = klem((u - STAAR) / (1 - STAAR), 0, 1);
    return { s: staar + rundt * jevn(t, 0.08, 1), loft: Math.sin(Math.PI * t ** 0.85), nr, t };
};

/** Lyset fra risen feier fram og tilbake. Gir retningen målt fra der den går. */
export const lyssveip = (tid: number) =>
    Math.sin(tid * 0.55) * 0.75 + Math.sin(tid * 0.23 + 1) * 0.35;
