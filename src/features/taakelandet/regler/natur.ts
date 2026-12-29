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
import { jevn, lagTilfeldig, rutetall, stoy } from './tall';

export const RUTE = 64;
export type Vekst =
    | 'lauv'
    | 'bjork'
    | 'gran'
    | 'dod'
    | 'taake'
    /** Eldgamle, svære trær. De kan ikke hogges. */
    | 'gammel'
    | 'busk'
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
    lauv: 0.42,
    bjork: 0.34,
    gran: 0.42,
    dod: 0.4,
    taake: 0.5,
    gammel: 0.52,
    busk: 0,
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

const bratthet = (x: number, z: number) =>
    Math.hypot(hoyde(x + 2, z) - hoyde(x - 2, z), hoyde(x, z + 2) - hoyde(x, z - 2)) / 4;

/** Hvor tett skogen er. Lunder og lysninger, for skogen klumper seg. */
export const tetthet = (x: number, z: number, h: number) => {
    landIPunkt(x, z, w);
    const lund = stoy(x / 95, z / 95) + 0.45 * stoy(x / 34, z / 34),
        t =
            w[0] * (0.075 + 0.7 * jevn(lund, -0.02, 0.5)) +
            w[1] * (0.36 + 0.55 * jevn(lund, -0.5, 0.3)) +
            w[2] * (0.03 + 0.3 * jevn(lund, 0.15, 0.6)) +
            w[3] * (0.34 * jevn(-h, -190, -90)) +
            w[4] * 0.1 +
            w[5] * (0.1 + 0.42 * jevn(lund, -0.1, 0.5));
    // Rundt byen er det hogd ut, så du ser fjellet og veien.
    return t * (0.25 + 0.75 * jevn(Math.hypot(x, z), 90, 210));
};

export const lagRute = (i: number, j: number): Ting[] => {
    const ut: Ting[] = [],
        r = lagTilfeldig(rutetall(i, j, 1) * 2e9),
        x0 = i * RUTE,
        z0 = j * RUTE;
    const legg = (slag: Vekst, x: number, z: number, s = 1) =>
        ut.push({ id: `${i},${j},${ut.length}`, slag, x, y: bakke(x, z), z, r: r() * 6.283, s });
    // Noen få steder står et eldgammelt tre, og rundt det har ingenting annet fått lys.
    let gx = 1e9,
        gz = 0;
    if (rutetall(i, j, 41) < 0.16) {
        const x = x0 + (0.2 + 0.6 * rutetall(i, j, 42)) * RUTE,
            z = z0 + (0.2 + 0.6 * rutetall(i, j, 43)) * RUTE;
        landIPunkt(x, z, w);
        const e = elvVed(x, z);
        if (
            w[0] + w[1] > 0.7 &&
            Math.hypot(x, z) > 105 &&
            veiVed(x, z).d > 9 &&
            e.d > e.bred + 6 &&
            tjernVed(x, z, tj).d > 9 &&
            hoyde(x, z) > 3 &&
            bratthet(x, z) < 0.4 &&
            Math.hypot(x - DALGROTTA.x, z - DALGROTTA.z) > 45 &&
            Math.hypot(x - LEIRTAKET.x, z - LEIRTAKET.z) > 34 &&
            Math.hypot(x - UTKIKKEN.x, z - UTKIKKEN.z) > 40 &&
            !STED.some((s) => Math.abs(s.x - x) < 45 && Math.abs(s.z - z) < 45)
        ) {
            gx = x;
            gz = z;
        }
    }
    const STEG = 6.4;
    for (let a = 0; a < 10; a++)
        for (let b = 0; b < 10; b++) {
            const x = x0 + (a + 0.15 + r() * 0.7) * STEG,
                z = z0 + (b + 0.15 + r() * 0.7) * STEG,
                valg = r(),
                stor = 0.8 + r() * 0.5;
            landIPunkt(x, z, w);
            const land = w[0] + w[1] + w[2] + w[3] + w[4] + w[5];
            if (land < 0.4) continue;
            if (x * x + z * z < (BYRADIUS + 9) ** 2) continue;
            if (Math.hypot(x - DALGROTTA.x, z - DALGROTTA.z + 8) < 33) continue;
            if (Math.hypot(x - LEIRTAKET.x, z - LEIRTAKET.z) < 24) continue;
            if (veiVed(x, z).d < 5.5) continue;
            if (Math.hypot(x - gx, z - gz) < 9) continue;
            const e = elvVed(x, z);
            if (e.d < e.bred + 3 || tjernVed(x, z, tj).d < 2.5) continue;
            if (STED.some((s) => s.i && Math.abs(s.x - x) < 30 && Math.abs(s.z - z) < 30)) continue;
            const h = hoyde(x, z);
            if (h < 1.6) continue;
            const br = bratthet(x, z);
            if (br > 0.75) continue;
            if (valg < tetthet(x, z, h)) {
                const v = r();
                let slag: Vekst = 'lauv';
                if (w[1] > 0.45) slag = v < 0.82 ? 'gran' : v < 0.93 ? 'bjork' : 'lauv';
                else if (w[3] > 0.4) slag = 'gran';
                else if (w[4] > 0.4) slag = 'dod';
                else if (w[5] > 0.4) slag = 'taake';
                else slag = v < 0.62 ? 'lauv' : v < 0.84 ? 'bjork' : 'gran';
                legg(slag, x, z, stor * (w[1] > 0.45 ? 1.18 : 1));
            } else if (w[3] > 0.5 && valg > 0.978 && r() < 0.75)
                legg(h > 190 && r() < 0.5 ? 'is' : 'jern', x, z, 0.85 + r() * 0.4);
            else if (w[4] > 0.5 && valg > 0.98) legg('varmestein', x, z, 0.85 + r() * 0.4);
            else if (w[5] > 0.5 && valg > 0.983) legg('stjernemalm', x, z, 0.85 + r() * 0.4);
            else if (w[1] > 0.5 && valg > 0.978) legg('silke', x, z, 0.85 + r() * 0.4);
            else if (w[2] > 0.5 && h < 9 && valg > 0.978) legg('tonne', x, z, 1);
            else if (valg > 0.985) legg('stein', x, z, 0.7 + r() * 0.8);
            else if (valg > 0.972 && w[4] + w[5] < 0.4) legg('busk', x, z, stor);
            else if (valg > 0.963 && w[0] + w[1] > 0.5) legg('urt', x, z, 1);
            else if (valg > 0.957 && w[0] + w[3] > 0.6 && (h > 21 || w[3] > 0.3))
                legg('kobber', x, z, 0.85 + r() * 0.4);
        }
    if (gx < 1e8) legg('gammel', gx, gz, 2.3 + rutetall(i, j, 44) * 0.9);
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
const tre = (navn: string, liv: number, n: number, xp: number): Henting => ({
    navn,
    redskap: 'oks',
    ferdighet: 'hogge',
    liv,
    xp,
    ut: [['tre', n]],
    tilbake: 240,
});
export const HENT: Partial<Record<Vekst, Henting>> = {
    lauv: tre('Eik', 4, 4, 14),
    bjork: tre('Bjørk', 3, 3, 10),
    gran: tre('Gran', 5, 5, 18),
    dod: tre('Dødt tre', 3, 3, 12),
    taake: tre('Tåketre', 7, 6, 30),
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
