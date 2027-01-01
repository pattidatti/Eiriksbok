// Hvor det er skog, og hvor det er åpent: teigene, lysningene, tråkkene og de store landemerketrærne.
// Alt her regnes ut likt for alle.

import { LEIR, STORVARDEN, TROLLPLASS, VOGNA } from './aasfolk';
import { BRENNBAALET, GRAVHAUGEN, HYTTA, STEINRINGEN } from './trollfolk';
import { BAATEN, LEIR as ELVLEIR, PLASSEN, SIVET, ULVEKRUKKA, VRAKET } from './elvfolk';
import { BASERADIUS } from './baser';
import { NYBY, nybyOpptatt } from './nyby';
import {
    BYRADIUS,
    DALGROTTA,
    LEIRPLASS,
    LEIRRADIUS,
    LEIRTAKET,
    STED,
    UTKIKKEN,
    elvVed,
    hoyde,
    landIPunkt,
    veiVed,
    elvFraByen,
} from './kart';
import { funnRundt } from './funn';
import { tjernVed } from './former';
import { oylund, stiVed, vedOya } from './oya';
import { jevn, klem, rutetall, stoy } from './tall';

/** Så stor er ei rute med natur, i meter. */
export const RUTE = 64;
const w = new Float32Array(6),
    tj = { d: 0, y: 0 };
/** x, z og størrelse. */
export type Kjempe = [number, number, number];
/** De første store trærne: midt på jordene du flyr over, ved byen, og like ved enga der du lander. */
export const FASTE: Kjempe[] = [
    [70, 196, 0.92],
    [-95, 75, 1.34],
    [-198, 178, 1.05],
];
/** Veien gjennom lufta fra stupet til enga. Der skal ingen fly inn i et tre. */
const FLYVEI: [number, number][] = [
    [26, 322],
    [26, 298],
    [20, 214],
    [6, 178],
    [-24, 160],
    [-128, 152],
];
export const ENGA = { x: -128, z: 152 };
/** Midten av Nybyggerfeltet, rett ved veien østover fra Byen. Her er skogen hogd, så du ser tomtene. */
export const FELTET = { x: 240, z: -150 };
export const linjeavstand = (x: number, z: number) => {
    let best = 1e9;
    for (let i = 1; i < FLYVEI.length; i++) {
        const [ax, az] = FLYVEI[i - 1],
            dx = FLYVEI[i][0] - ax,
            dz = FLYVEI[i][1] - az,
            t = klem(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1);
        best = Math.min(best, Math.hypot(ax + dx * t - x, az + dz * t - z));
    }
    return best;
};
/**
 * Der det slåss i historiene i Åsene og ved Elva, står det ingen trær. Ellers havner kameraet inne i en krone midt i kampen,
 * og Storvarden skal synes fra langt unna.
 */
const RYDDET: [{ x: number; z: number }, number][] = [
    [VOGNA, 14],
    [STORVARDEN, 24],
    [LEIR, 18],
    [TROLLPLASS, 11],
    [PLASSEN, 17],
    [ULVEKRUKKA, 13],
    [ELVLEIR, 17],
    [SIVET, 12],
    [BAATEN, 13],
    [VRAKET, 15],
    [HYTTA, 15],
    [BRENNBAALET, 15],
    [GRAVHAUGEN, 14],
    [STEINRINGEN, 19],
];
const ryddet = (x: number, z: number) =>
    RYDDET.reduce((t, [p, r]) => Math.min(t, jevn(Math.hypot(p.x - x, p.z - z), r, r + 6)), 1);
/** Midten av grendene ved Åsene, Elva og Skogkanten. Her er det hogd, så husene synes. Se tomter.ts. */
export const GRENDEMIDT = [
    { x: 1481, z: -56 },
    { x: -1490, z: 678 },
    { x: -2973, z: 243 },
];
const iGrend = (x: number, z: number) => {
    for (const g of GRENDEMIDT) {
        const d = Math.hypot(g.x - x, g.z - z);
        if (d < 125) return 0.06 + 0.94 * jevn(d, 80, 125);
    }
    return 1;
};
/** Hvor mye skog det er lov med her, 0-1: åpent ved byen, under flyveien, på enga og på stupet. */
export const apent = (x: number, z: number) => {
    const by = Math.hypot(x, z);
    if (by > 420) return Math.min(ryddet(x, z), iGrend(x, z));
    let t = 0.12 + 0.88 * jevn(by, 92, 190);
    t *= 0.05 + 0.95 * jevn(Math.hypot(x - FELTET.x, z - FELTET.z), 85, 135);
    if (z > 90) {
        t *= jevn(linjeavstand(x, z), 21, 36) * jevn(Math.hypot(x - ENGA.x, z - ENGA.z), 36, 54);
        t *= jevn(Math.hypot(x - UTKIKKEN.x, z - UTKIKKEN.z), 27, 40);
    }
    return t;
};

const bratthet = (x: number, z: number) =>
    Math.hypot(hoyde(x + 2, z) - hoyde(x - 2, z), hoyde(x, z + 2) - hoyde(x, z - 2)) / 4;

/** Store skogteiger med tydelig kant, og åpent land imellom. */
const teigfelt = (x: number, z: number) =>
    stoy(x / 215 + 3, z / 215 - 4) + 0.5 * stoy(x / 83, z / 83) + 0.16 * stoy(x / 27, z / 27);
const LYSNING = 176;
/** Lysningene inne i skogen, der sola når ned: 0 utenfor og 1 midt i. */
export const lysning = (x: number, z: number) => {
    const i = Math.floor(x / LYSNING),
        j = Math.floor(z / LYSNING);
    if (rutetall(i, j, 51) > 0.74) return 0;
    const r = 13 + 13 * rutetall(i, j, 54),
        d = Math.hypot(
            x - (i + 0.28 + 0.44 * rutetall(i, j, 52)) * LYSNING,
            z - (j + 0.28 + 0.44 * rutetall(i, j, 53)) * LYSNING
        );
    return d > r * 1.3 ? 0 : 1 - jevn(d * (1 + 0.2 * stoy(x / 9, z / 9)), r * 0.7, r);
};
/** Smale stier der dyr og folk har gått: 1 midt i tråkket og 0 utenfor. De bukter seg gjennom skog og eng. */
export const traakk = (x: number, z: number) => {
    if (vedOya(x, z)) return 1 - jevn(stiVed(x, z), 1.1, 2.3);
    const felt = (a: number, b: number) => stoy(a / 118 + 40, b / 118 - 17),
        n = Math.abs(felt(x, z));
    if (n > 0.055) return 0;
    // Avstanden i meter til midten av tråkket, så det er like bredt overalt.
    const f = Math.hypot(felt(x + 2, z) - felt(x - 2, z), felt(x, z + 2) - felt(x, z - 2)) / 4;
    return 1 - jevn(n / Math.max(f, 0.004), 0.7, 1.9);
};
/** Hvor tett skogen er, 0-1. `v` er hvor mye av hver landsdel det er i punktet. */
export const tetthetI = (v: Float32Array, x: number, z: number, h: number) => {
    const f = teigfelt(x, z);
    let t = 0;
    if (v[0] > 0.01) {
        // Små lunder ute på jordene, så ingen steder er en tom slette.
        const lund = jevn(stoy(x / 57 + 90, z / 57 - 20), 0.3, 0.5);
        t +=
            v[0] *
            (0.016 + 0.9 * Math.max(jevn(f, -0.04, 0.17), 0.75 * lund)) *
            (1 - 0.97 * lysning(x, z));
    }
    if (v[1] > 0.01) t += v[1] * (0.3 + 0.64 * jevn(f, -0.85, -0.2)) * (1 - 0.98 * lysning(x, z));
    if (v[2] > 0.01) t += v[2] * (0.008 + 0.5 * jevn(f, 0.26, 0.6));
    if (v[3] > 0.01) t += v[3] * (0.02 + 0.72 * jevn(f, -0.34, 0.16)) * jevn(-h, -186, -122);
    if (v[4] > 0.01) t += v[4] * (0.045 + 0.34 * jevn(f, -0.1, 0.35));
    if (v[5] > 0.01) t += v[5] * (0.05 + 0.5 * jevn(f, -0.2, 0.35)) * (1 - 0.95 * lysning(x, z));
    return t;
};
export const tetthet = (x: number, z: number, h: number) =>
    vedOya(x, z)
        ? oylund(x, z)
        : tetthetI(landIPunkt(x, z, w), x, z, h) * apent(x, z) * rundtLandemerket(x, z);

/** Er det plass her, med `kant` meter ekstra til veier, elver og steder? */
export const ledig = (x: number, z: number, h: number, kant: number, bratt: number) => {
    if (NYBY.paa && nybyOpptatt(x, z, kant, elvFraByen)) return false;
    if (h < 1.6 || x * x + z * z < (BYRADIUS + 7 + kant) ** 2) return false;
    if (Math.hypot(x - DALGROTTA.x, z - DALGROTTA.z + 8) < 31 + kant) return false;
    if (Math.hypot(x - LEIRTAKET.x, z - LEIRTAKET.z) < 22 + kant) return false;
    if (STED.some((s) => s.i && Math.hypot(s.x - x, s.z - z) < BASERADIUS + 3 + kant)) return false;
    if (LEIRPLASS.some(([a, b], i) => i && Math.hypot(a - x, b - z) < LEIRRADIUS + kant))
        return false;
    if (veiVed(x, z).d < 3.5 + kant) return false;
    const e = elvVed(x, z);
    if (e.d < e.bred + 1 + kant || tjernVed(x, z, tj).d < 0.5 + kant) return false;
    return bratthet(x, z) < bratt;
};
/** Så langt er det mellom landemerkene: et tre dobbelt så høyt som skogen, synlig langt av gårde. */
const LANDRUTE = 6 * RUTE,
    merkene = new Map<number, Kjempe[]>(),
    lw = new Float32Array(6);
const lagLandemerke = (i: number, j: number): Kjempe[] => {
    const faste = FASTE.filter(
        (f) => Math.floor(f[0] / LANDRUTE) === i && Math.floor(f[1] / LANDRUTE) === j
    );
    if (faste.length) return faste;
    for (let k = 0; k < 9; k++) {
        const x = (i + 0.15 + 0.7 * rutetall(i, j, 61 + k)) * LANDRUTE,
            z = (j + 0.15 + 0.7 * rutetall(i, j, 81 + k)) * LANDRUTE;
        landIPunkt(x, z, lw);
        if (lw[0] + lw[1] + lw[4] + lw[5] < 0.6 || Math.hypot(x, z) < 170 || apent(x, z) < 0.98)
            continue;
        if (Math.hypot(x - ENGA.x, z - ENGA.z) < 120) continue;
        const h = hoyde(x, z);
        if (h < 3 || !ledig(x, z, h, 12, 0.3)) continue;
        if (funnRundt(x, z, 34).length) continue;
        return [[x, z, 1.2 + rutetall(i, j, 60) * 0.22]];
    }
    return [];
};
const landemerker = (x: number, z: number) => {
    const i = Math.floor(x / LANDRUTE),
        j = Math.floor(z / LANDRUTE),
        k = (i + 512) * 1024 + j + 512;
    let m = merkene.get(k);
    if (!m) merkene.set(k, (m = lagLandemerke(i, j)));
    return m;
};
/** Et landemerke står i sin egen lysning, så du ser hele treet når du kommer fram. */
export const rundtLandemerket = (x: number, z: number) => {
    let t = 1;
    for (const m of landemerker(x, z))
        t = Math.min(t, jevn(Math.hypot(x - m[0], z - m[1]), 17, 29));
    return t;
};
/** Kjempen i ei rute, hvis det er noen: x, z og størrelse. Naboene spør også, for krona rekker over kanten. */
export const kjempeI = (i: number, j: number): Kjempe | null => {
    const midt = landemerker((i + 0.5) * RUTE, (j + 0.5) * RUTE);
    for (const f of midt)
        if (Math.floor(f[0] / RUTE) === i && Math.floor(f[1] / RUTE) === j) return f;
    const v = rutetall(i, j, 41);
    if (v > 0.25) return null;
    const x = (i + 0.2 + 0.6 * rutetall(i, j, 42)) * RUTE,
        z = (j + 0.2 + 0.6 * rutetall(i, j, 43)) * RUTE;
    landIPunkt(x, z, w);
    if (v > w[0] * 0.03 + w[1] * 0.25 + w[4] * 0.12 + w[5] * 0.2) return null;
    if (Math.hypot(x, z) < 135 || apent(x, z) < 0.98 || lysning(x, z) > 0) return null;
    if (Math.hypot(x - ENGA.x, z - ENGA.z) < 78) return null;
    if (midt.some((m) => Math.hypot(m[0] - x, m[1] - z) < 75)) return null;
    const h = hoyde(x, z);
    return h > 3 && ledig(x, z, h, 9, 0.36) ? [x, z, 0.8 + rutetall(i, j, 44) * 0.24] : null;
};
