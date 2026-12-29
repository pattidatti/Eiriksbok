// Hva som vokser og ligger hvor. Regnes ut likt for alle, rute for rute.

import {
    BYRADIUS,
    DALGROTTA,
    LEIRTAKET,
    STED,
    UTKIKKEN,
    bakke,
    elvVed,
    hoyde,
    landIPunkt,
    veiVed,
} from './kart';
import { tjernVed } from './former';
import type { Ferdighet, Tingen } from './ting';
import { bland, jevn, klem, lagTilfeldig, rutetall, stoy } from './tall';
import { funnRundt } from './funn';

export const RUTE = 64;
export type Vekst =
    | 'lauv'
    | 'bjork'
    | 'gran'
    | 'furu'
    /** Unge trær. De faller på et par slag. */
    | 'ung'
    | 'dod'
    | 'taake'
    /** Kjempene: 35-55 meter høye, med røtter du kan gå under. De kan ikke hogges. */
    | 'gammel'
    | 'busk'
    /** Store steinblokker du går rundt eller klatrer over. */
    | 'blokk'
    /** Veltede stammer med rota i været. */
    | 'velt'
    | 'stein'
    | 'kobber'
    | 'leire'
    | 'urt'
    | 'jern'
    | 'varmestein'
    | 'stjernemalm'
    | 'silke'
    | 'tonne'
    | 'is';
export type Ting = {
    /** Fast navn på tvers av maskiner: rute og nummer. */
    id: string;
    slag: Vekst;
    x: number;
    y: number;
    z: number;
    r: number;
    s: number;
};
const w = new Float32Array(6),
    tj = { d: 0, y: 0 };
/** Hvor bred tingen er når du går på den. 0 betyr at du går rett gjennom. */
export const BREDDE: Record<Vekst, number> = {
    lauv: 0.66,
    bjork: 0.34,
    gran: 0.56,
    furu: 0.58,
    ung: 0.14,
    dod: 0.62,
    taake: 0.7,
    gammel: 2.35,
    busk: 0,
    blokk: 1.45,
    velt: 0,
    stein: 1.25,
    kobber: 1.15,
    leire: 0,
    urt: 0,
    jern: 1.15,
    varmestein: 1.1,
    stjernemalm: 0.9,
    silke: 0.5,
    tonne: 0.55,
    is: 0.9,
};
/** Hvor langt ut krona rekker. Skal noe stå der for godt, må også greinene over det bort. */
export const KRONE: Partial<Record<Vekst, number>> = {
    lauv: 5.6,
    bjork: 3,
    gran: 4.2,
    furu: 4.8,
    ung: 1.4,
    dod: 2.5,
    taake: 4.2,
    gammel: 14,
    busk: 1.6,
    blokk: 1.7,
    velt: 9,
};
/** x, z og størrelse. */
type Kjempe = [number, number, number];
/** De to første store trærne: ett du ser fra stupet, og ett like ved enga der du lander. */
const FASTE: Kjempe[] = [
    [-95, 75, 1.34],
    [-198, 178, 1.05],
];
/** Gamle, vindbøyde furuer på kanten av stupet. De rammer inn det aller første bildet av landet. */
const FASTTRE: [Vekst, number, number, number][] = [['furu', 11, 312, 1.2]];
/** Veien gjennom lufta fra stupet til enga. Der skal ingen fly inn i et tre. */
const FLYVEI: [number, number][] = [
    [26, 322],
    [26, 298],
    [20, 214],
    [6, 178],
    [-24, 160],
    [-128, 152],
];
const ENGA = { x: -128, z: 152 };
const linjeavstand = (x: number, z: number) => {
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
/** Hvor mye skog det er lov med her, 0-1: åpent ved byen, under flyveien, på enga og på stupet. */
const apent = (x: number, z: number) => {
    const by = Math.hypot(x, z);
    if (by > 420) return 1;
    let t = 0.12 + 0.88 * jevn(by, 92, 190);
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
    const felt = (a: number, b: number) => stoy(a / 118 + 40, b / 118 - 17),
        n = Math.abs(felt(x, z));
    if (n > 0.055) return 0;
    // Avstanden i meter til midten av tråkket, så det er like bredt overalt.
    const f = Math.hypot(felt(x + 2, z) - felt(x - 2, z), felt(x, z + 2) - felt(x, z - 2)) / 4;
    return 1 - jevn(n / Math.max(f, 0.004), 0.7, 1.9);
};
/** Hvor tett skogen er, 0-1. `v` er hvor mye av hver landsdel det er i punktet. */
const tetthetI = (v: Float32Array, x: number, z: number, h: number) => {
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
    tetthetI(landIPunkt(x, z, w), x, z, h) * apent(x, z) * rundtLandemerket(x, z);

/** Hva slags trær som står her. Bjørkelunder, granholt og eikeskog hver for seg, ikke alt i én røre. */
const treslag = (x: number, z: number, h: number, lys: number, v: number): Vekst => {
    const felt = stoy(x / 170 + 70, z / 170 - 30);
    if (w[1] > 0.45) {
        if (lys > 0) return v < 0.7 ? 'bjork' : 'gran';
        if (felt > 0.24) return v < 0.72 ? 'furu' : v < 0.94 ? 'gran' : 'bjork';
        return v < 0.8 ? 'gran' : v < 0.91 ? 'furu' : v < 0.96 ? 'bjork' : 'lauv';
    }
    if (w[3] > 0.4) return h > 95 && v < 0.45 + (h - 95) / 130 ? 'bjork' : 'gran';
    if (w[4] > 0.4) return 'dod';
    if (w[5] > 0.4) return 'taake';
    if (w[2] > 0.5) return v < 0.8 ? 'furu' : 'bjork';
    if (felt > 0.2) return v < 0.78 ? 'bjork' : v < 0.93 ? 'lauv' : 'gran';
    if (felt < -0.24) return v < 0.48 ? 'gran' : v < 0.84 ? 'furu' : 'bjork';
    return v < 0.77 ? 'lauv' : v < 0.9 ? 'bjork' : v < 0.96 ? 'furu' : 'gran';
};
/** Er det plass her, med `kant` meter ekstra til veier, elver og steder? */
const ledig = (x: number, z: number, h: number, kant: number, bratt: number) => {
    if (h < 1.6 || x * x + z * z < (BYRADIUS + 7 + kant) ** 2) return false;
    if (Math.hypot(x - DALGROTTA.x, z - DALGROTTA.z + 8) < 31 + kant) return false;
    if (Math.hypot(x - LEIRTAKET.x, z - LEIRTAKET.z) < 22 + kant) return false;
    if (STED.some((s) => s.i && Math.abs(s.x - x) < 28 + kant && Math.abs(s.z - z) < 28 + kant))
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
const rundtLandemerket = (x: number, z: number) => {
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

export const lagRute = (i: number, j: number): Ting[] => {
    const ut: Ting[] = [],
        r = lagTilfeldig(rutetall(i, j, 1) * 2e9),
        x0 = i * RUTE,
        z0 = j * RUTE;
    const legg = (slag: Vekst, x: number, z: number, s = 1) =>
        ut.push({ id: `${i},${j},${ut.length}`, slag, x, y: bakke(x, z), z, r: r() * 6.283, s });
    /** Kjempene her og i rutene rundt. Under dem har ingenting stort fått lys. */
    const kjemper: [number, number, number][] = [];
    for (let b = -1; b <= 1; b++)
        for (let a = -1; a <= 1; a++) {
            const k = kjempeI(i + a, j + b);
            if (k) kjemper.push(k);
        }
    const tilKjempe = (x: number, z: number) =>
        kjemper.reduce((d, k) => Math.min(d, Math.hypot(x - k[0], z - k[1])), 1e9);

    /* trærne */
    const N = 9,
        STEG = RUTE / N;
    for (let a = 0; a < N; a++)
        for (let b = 0; b < N; b++) {
            const x = x0 + (a + 0.12 + r() * 0.76) * STEG,
                z = z0 + (b + 0.12 + r() * 0.76) * STEG,
                valg = r(),
                v = r(),
                u = r();
            landIPunkt(x, z, w);
            if (w[0] + w[1] + w[2] + w[3] + w[4] + w[5] < 0.4) continue;
            const ap = apent(x, z) * rundtLandemerket(x, z),
                // Uten høyden først. Da slipper vi å regne den ut der det uansett ikke står noe.
                f = tetthetI(w, x, z, 0) * ap;
            if (valg >= f) continue;
            const h = hoyde(x, z),
                t = w[3] > 0.01 ? tetthetI(w, x, z, h) * ap : f;
            if (valg >= t || !ledig(x, z, h, 2, 0.75)) continue;
            const dk = tilKjempe(x, z);
            if (dk < 10.5 || traakk(x, z) > 0.02) continue;
            landIPunkt(x, z, w);
            // I kanten av skogen er trærne yngre, og noen har ikke rukket å bli store.
            const inne = jevn(t, 0.12, 0.62),
                alder = stoy(x / 130 + 20, z / 130 - 8);
            if (w[4] < 0.4 && w[5] < 0.4 && u < bland(t < 0.05 ? 0.1 : 0.42, 0.1, inne)) {
                legg('ung', x, z, 0.72 + v * 0.55);
                continue;
            }
            const slag = treslag(x, z, h, lysning(x + 5, z + 5) + lysning(x - 5, z - 5), v),
                // De som står alene, har fått all plassen de ville ha.
                s =
                    t < 0.05
                        ? 1 + u * 0.3
                        : (0.66 + u * 0.5 + 0.3 * alder) *
                          bland(0.84, 1, inne) *
                          (dk < 18 ? 0.82 : 1);
            legg(slag, x, z, klem(s, 0.6, 1.34));
        }
    const stammer = ut.length;

    /* undervegetasjonen: busker, unge trær, blokker og veltede stammer */
    const M = 8,
        STEG2 = RUTE / M;
    for (let a = 0; a < M; a++)
        for (let b = 0; b < M; b++) {
            const x = x0 + (a + 0.05 + r() * 0.9) * STEG2,
                z = z0 + (b + 0.05 + r() * 0.9) * STEG2,
                valg = r(),
                v = r();
            landIPunkt(x, z, w);
            if (w[0] + w[1] + w[2] + w[3] + w[4] + w[5] < 0.4) continue;
            const ap = apent(x, z) * rundtLandemerket(x, z),
                f = tetthetI(w, x, z, 90) * ap,
                kant = jevn(f, 0.03, 0.2) * (1 - jevn(f, 0.42, 0.74)),
                inne = jevn(f, 0.45, 0.8),
                gront = w[0] + w[1] + w[2] * 0.7 + w[3] * 0.3,
                dEng = Math.hypot(x - ENGA.x, z - ENGA.z),
                // Rundt enga står det mange unge trær, så den første veden er lett å få tak i.
                pUng =
                    gront * (0.24 * kant + 0.05 * inne + 0.012) +
                    (dEng > 39 && dEng < 84 ? 0.17 : 0),
                pBusk =
                    gront *
                    (0.4 * kant +
                        0.1 * inne +
                        0.02 +
                        0.3 * jevn(stoy(x / 36 + 9, z / 36), 0.3, 0.5)),
                pBlokk =
                    0.34 * jevn(stoy(x / 66 + 33, z / 66 - 20), 0.27, 0.52) +
                    0.008 +
                    w[1] * 0.02 +
                    (w[3] + w[4]) * 0.05 +
                    w[5] * 0.03,
                pVelt = w[1] * 0.024 * inne + w[0] * 0.008 * inne + (w[4] + w[5]) * 0.006;
            if (valg >= pUng + pBusk + pBlokk + pVelt) continue;
            const slag: Vekst =
                valg < pUng
                    ? 'ung'
                    : valg < pUng + pBusk
                      ? 'busk'
                      : valg < pUng + pBusk + pBlokk
                        ? 'blokk'
                        : 'velt';
            const h = hoyde(x, z),
                stor = slag === 'blokk' ? 0.5 + 1.9 * v * v * v : 0.75 + v * 0.55;
            if (
                !ledig(
                    x,
                    z,
                    h,
                    slag === 'velt' ? 7 : slag === 'blokk' ? stor * 1.8 : 1,
                    slag === 'blokk' ? 1 : slag === 'velt' ? 0.32 : 0.6
                )
            )
                continue;
            if (tilKjempe(x, z) < (slag === 'busk' ? 8.5 : slag === 'velt' ? 17 : 10.5)) continue;
            // Høye ting skal ikke stå i flyveien, og enga skal være åpen.
            if (z > 90 && z < 340 && Math.abs(x) < 190) {
                const d = Math.min(linjeavstand(x, z), dEng);
                if (d < (slag === 'busk' ? 24 : 30)) continue;
            }
            if (Math.hypot(x - UTKIKKEN.x, z - UTKIKKEN.z) < 27) continue;
            if (slag !== 'velt' && traakk(x, z) > (slag === 'ung' ? 0.02 : 0)) continue;
            // Ikke tvers gjennom en stamme.
            const plass = slag === 'blokk' ? 1.5 * stor : slag === 'velt' ? 3 : 0.5;
            if (
                ut.some(
                    (q, n) =>
                        n < stammer && Math.hypot(q.x - x, q.z - z) < plass + BREDDE[q.slag] * q.s
                )
            )
                continue;
            legg(slag, x, z, stor);
        }

    /* det du kan hente som ikke er trær */
    for (let a = 0; a < 10; a++)
        for (let b = 0; b < 10; b++) {
            const x = x0 + (a + 0.15 + r() * 0.7) * 6.4,
                z = z0 + (b + 0.15 + r() * 0.7) * 6.4,
                valg = r();
            if (valg < 0.957) continue;
            landIPunkt(x, z, w);
            if (w[0] + w[1] + w[2] + w[3] + w[4] + w[5] < 0.4) continue;
            const h = hoyde(x, z);
            if (!ledig(x, z, h, 2, 0.75) || tilKjempe(x, z) < 6) continue;
            let slag: Vekst | null = null,
                s = 0.85 + r() * 0.4;
            if (w[3] > 0.5 && valg > 0.978 && r() < 0.75)
                slag = h > 190 && r() < 0.5 ? 'is' : 'jern';
            else if (w[4] > 0.5 && valg > 0.98) slag = 'varmestein';
            else if (w[5] > 0.5 && valg > 0.983) slag = 'stjernemalm';
            else if (w[1] > 0.5 && valg > 0.978) slag = 'silke';
            else if (w[2] > 0.5 && h < 9 && valg > 0.978) slag = 'tonne';
            else if (valg > 0.985) {
                slag = 'stein';
                s = 0.7 + r() * 0.8;
            } else if (valg > 0.963 && w[0] + w[1] > 0.5) {
                slag = 'urt';
                s = 1;
            } else if (w[0] + w[3] > 0.6 && (h > 21 || w[3] > 0.3)) slag = 'kobber';
            if (!slag) continue;
            const plass = BREDDE[slag] * s + 0.7;
            if (ut.some((q) => Math.hypot(q.x - x, q.z - z) < plass + BREDDE[q.slag] * q.s))
                continue;
            legg(slag, x, z, s);
        }
    const kjempe = kjempeI(i, j);
    if (kjempe) legg('gammel', ...kjempe);
    for (const [slag, x, z, s] of FASTTRE)
        if (Math.floor(x / RUTE) === i && Math.floor(z / RUTE) === j) legg(slag, x, z, s);
    // Leirtaket ved elva, og mindre leirhull langs resten av elvebredden.
    if (
        LEIRTAKET.x >= x0 &&
        LEIRTAKET.x < x0 + RUTE &&
        LEIRTAKET.z >= z0 &&
        LEIRTAKET.z < z0 + RUTE
    )
        for (let k = 0; k < 9; k++) {
            const a = k * 2.4,
                d = 3 + k * 1.35;
            legg(
                'leire',
                // Inni ruta si, ellers finner ikke hakka den fra den andre sida.
                Math.max(x0 + 0.5, LEIRTAKET.x + Math.cos(a) * d),
                LEIRTAKET.z + Math.sin(a) * d,
                0.85 + r() * 0.4
            );
        }
    for (let k = 0; k < 5; k++) {
        const x = x0 + r() * RUTE,
            z = z0 + r() * RUTE,
            e = elvVed(x, z);
        if (e.d > e.bred + 2.5 && e.d < e.bred + 8 && hoyde(x, z) > 1 && Math.hypot(x, z) > 100)
            legg('leire', x, z, 0.8 + r() * 0.4);
    }
    return ut;
};

/** Hva du får av tingene, og hva som skal til. */
export type Henting = {
    navn: string;
    redskap: 'oks' | 'hakke' | 'hand';
    ferdighet: Ferdighet;
    liv: number;
    xp: number;
    ut: [Tingen, number][];
    /** Sekunder til den er tilbake. */
    tilbake: number;
    /** Nivået du må ha, og hvor god hakka må være. */
    niva?: number;
    trinn?: number;
};
const tre = (navn: string, liv: number, n: number, xp: number, tilbake = 240): Henting => ({
    navn,
    redskap: 'oks',
    ferdighet: 'hogge',
    liv,
    xp,
    ut: [['tre', n]],
    tilbake,
});
export const HENT: Partial<Record<Vekst, Henting>> = {
    lauv: tre('Eik', 6, 7, 22),
    bjork: tre('Bjørk', 5, 6, 17),
    gran: tre('Gran', 7, 9, 27),
    furu: tre('Furu', 7, 8, 26),
    ung: tre('Ungt tre', 2, 2, 7, 150),
    dod: tre('Dødt tre', 5, 5, 20),
    taake: tre('Tåketre', 10, 9, 44),
    stein: {
        navn: 'Stein',
        redskap: 'hakke',
        ferdighet: 'grave',
        liv: 4,
        xp: 12,
        ut: [['stein', 3]],
        tilbake: 240,
    },
    kobber: {
        navn: 'Kobberstein',
        redskap: 'hakke',
        ferdighet: 'grave',
        liv: 6,
        xp: 24,
        ut: [['kobbermalm', 2]],
        tilbake: 420,
    },
    leire: {
        navn: 'Leire',
        redskap: 'hakke',
        ferdighet: 'grave',
        liv: 3,
        xp: 10,
        ut: [['leire', 2]],
        tilbake: 150,
    },
    jern: {
        navn: 'Jernstein',
        redskap: 'hakke',
        ferdighet: 'grave',
        liv: 9,
        xp: 45,
        ut: [['jern', 2]],
        tilbake: 420,
        niva: 12,
        trinn: 1,
    },
    is: {
        navn: 'Iskrystall',
        redskap: 'hakke',
        ferdighet: 'grave',
        liv: 6,
        xp: 40,
        ut: [['iskrystall', 2]],
        tilbake: 420,
        niva: 8,
        trinn: 1,
    },
    varmestein: {
        navn: 'Varmestein',
        redskap: 'hakke',
        ferdighet: 'grave',
        liv: 14,
        xp: 90,
        ut: [['varmestein', 2]],
        tilbake: 500,
        niva: 30,
        trinn: 2,
    },
    stjernemalm: {
        navn: 'Stjernemalm',
        redskap: 'hakke',
        ferdighet: 'grave',
        liv: 14,
        xp: 110,
        ut: [['stjernemalm', 1]],
        tilbake: 600,
        niva: 25,
        trinn: 2,
    },
    silke: {
        navn: 'Silkesekk',
        redskap: 'hand',
        ferdighet: 'sy',
        liv: 1,
        xp: 26,
        ut: [['silke', 2]],
        tilbake: 420,
    },
    tonne: {
        navn: 'Tønne med tran',
        redskap: 'hand',
        ferdighet: 'fiske',
        liv: 1,
        xp: 28,
        ut: [['fett', 2]],
        tilbake: 420,
    },
    urt: {
        navn: 'Urter',
        redskap: 'hand',
        ferdighet: 'dyrke',
        liv: 1,
        xp: 8,
        ut: [['urt', 1]],
        tilbake: 200,
    },
};
/** Det samme for akkurat dette treet: et stort tre tåler flere slag og gir mer ved enn et lite. */
export const hentingAv = (t: Ting): Henting => {
    const h = HENT[t.slag]!;
    if (h.redskap !== 'oks' || t.slag === 'ung') return h;
    return {
        ...h,
        liv: Math.max(2, Math.round(h.liv * t.s)),
        xp: Math.round(h.xp * t.s),
        ut: h.ut.map(([q, n]): [Tingen, number] => [q, Math.max(2, Math.round(n * t.s))]),
    };
};
