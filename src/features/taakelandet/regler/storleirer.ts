// De store leirene: palisade med fire åpninger, vakter utenfor, telt og bål inni, og en høvding med nøkkelen
// til kista. De ligger fast, så alle finner dem på samme sted. Samme kode i spillet og på tjeneren.

import {
    BYRADIUS,
    DALGROTTA,
    STED,
    bakke,
    elvVed,
    hoyde,
    landsdel,
    vannflate,
    veiVed,
    type Land,
} from './kart';
import { funnIVeien } from './funn';
import { festningNaer } from './festninger';
import { gardVed } from './gardene';
import {
    LEDERNIVA,
    giSlekt,
    gjorLeder,
    nyttKryp,
    styrkeFor,
    type Dyr,
    type Kryp,
    type Verv,
} from './kryp';
import { nivaVed } from './nivaer';
import { slektIFlokk } from './slekter';
import { rutetall } from './tall';

/** Rutenettet reirene ligger i, i meter. */
export const REIR = 92;
/** Det er høyst én stor leir i hver blokk på så mange ruter. */
const BLOKK = 10;
/** Hvor langt ut palisaden står, og halve bredden på en åpning, i radianer. */
export const PALISADE = 13.5;
export const AAPNING = 0.36;
/** Så lenge er leiren tom etter at den siste er slått, i sekunder. */
export const LEIRTID = 1200;

/** Så ofte er det orker og ikke tusser som eier leiren. Lenger ut i verden er det bare orker igjen. */
const ORKER: Record<Land, number> = { dal: 0, skog: 0.4, kyst: 0.6, fjell: 1, ild: 1, taake: 1 };
/** Hvor ofte en blokk har en leir, og hvem de har med seg. */
const MED: Record<Land, { tett: number; dyr: Dyr; antall: number }> = {
    dal: { tett: 0.45, dyr: 'ulv', antall: 2 },
    skog: { tett: 0.75, dyr: 'ulv', antall: 3 },
    kyst: { tett: 0.75, dyr: 'troll', antall: 1 },
    fjell: { tett: 0.8, dyr: 'troll', antall: 1 },
    ild: { tett: 0.8, dyr: 'troll', antall: 1 },
    taake: { tett: 0.8, dyr: 'edderkopp', antall: 3 },
};
export type Storleir = {
    /** Ruta den ligger i. */
    i: number;
    j: number;
    x: number;
    z: number;
    land: Land;
    niva: number;
    /** Hvem som eier leiren. */
    folk: 'tusse' | 'ork';
    /** Hvor mange av dem det er, med høvdingen og vaktene. */
    tusser: number;
    vakter: number;
    vend: number;
};
/** Er hele plassen tørr, flat og ledig? */
const plass = (x: number, z: number) => {
    if (Math.hypot(x, z) < BYRADIUS + 380 || Math.hypot(x - DALGROTTA.x, z - DALGROTTA.z) < 110)
        return false;
    const h = hoyde(x, z);
    if (h < 2.5 || veiVed(x, z).d < 38 || elvVed(x, z).d < 30) return false;
    if (STED.some((s) => s.i && Math.hypot(s.x - x, s.z - z) < 110) || gardVed(x, z, 120))
        return false;
    if (festningNaer(x, z, 150)) return false;
    let lavest = h,
        hoyest = h;
    for (const d of [8, 14, 19])
        for (let k = 0; k < 8; k++) {
            const a = k * 0.785 + d,
                px = x + Math.sin(a) * d,
                pz = z + Math.cos(a) * d,
                y = hoyde(px, pz);
            lavest = Math.min(lavest, y);
            hoyest = Math.max(hoyest, y);
            if (hoyest - lavest > 5.5 || vannflate(px, pz) > bakke(px, pz) - 0.15) return false;
        }
    return !funnIVeien(x, z, 19);
};
const BLOKKER = new Map<string, Storleir | null>();
const iBlokk = (a: number, b: number): Storleir | null => {
    const id = `${a},${b}`,
        for_ = BLOKKER.get(id);
    if (for_ !== undefined) return for_;
    const finn = (): Storleir | null => {
        // Kanten av blokka holdes fri, så to leirer aldri blir naboer.
        for (let n = 0; n < 40; n++) {
            const i = a * BLOKK + 1 + Math.floor(rutetall(a, b, 70 + n * 2) * (BLOKK - 2)),
                j = b * BLOKK + 1 + Math.floor(rutetall(a, b, 71 + n * 2) * (BLOKK - 2)),
                x = (i + 0.5) * REIR,
                z = (j + 0.5) * REIR,
                land = landsdel(x, z);
            if (!land || land === 'hav' || !MED[land]) continue;
            if (rutetall(a, b, 69) > MED[land].tett) return null;
            const niva = nivaVed(x, z);
            if (niva < 4 || !plass(x, z)) continue;
            // Orkene er større, så det er færre av dem.
            const folk = rutetall(a, b, 66) < ORKER[land] ? 'ork' : 'tusse',
                tusser = (folk === 'ork' ? 7 : 9) + Math.floor(rutetall(a, b, 68) * 3);
            return {
                i,
                j,
                x,
                z,
                land,
                niva,
                folk,
                tusser,
                vakter: tusser > (folk === 'ork' ? 7 : 9) ? 4 : 3,
                vend: rutetall(a, b, 67) * 1.57,
            };
        }
        return null;
    };
    const l = finn();
    BLOKKER.set(id, l);
    return l;
};
/** Den store leiren i blokka som denne ruta er en del av. */
export const storleirVed = (i: number, j: number) =>
    iBlokk(Math.floor(i / BLOKK), Math.floor(j / BLOKK));
export const storleirI = (i: number, j: number) => {
    const l = storleirVed(i, j);
    return l && l.i === i && l.j === j ? l : null;
};
/** Den store leiren som er nærmere enn `d` meter fra punktet. */
export const storleirNaer = (x: number, z: number, d: number) => {
    const l = storleirVed(Math.floor(x / REIR), Math.floor(z / REIR));
    return l && Math.hypot(l.x - x, l.z - z) < d ? l : null;
};
export const antallI = (l: Storleir) => l.tusser + MED[l.land].antall;
/** Retningene til de fire åpningene. */
export const aapninger = (l: Pick<Storleir, 'vend'>) =>
    [0, 1, 2, 3].map((k) => l.vend + (k * Math.PI) / 2);
/** Bitene av palisaden: tre mellom hver åpning. `r` er retningen de står i, sett fra midten. */
export const palisaden = (l: Pick<Storleir, 'x' | 'z' | 'vend'>) =>
    aapninger(l).flatMap((a) =>
        [-0.285, 0, 0.285].map((v) => {
            const r = a + Math.PI / 4 + v;
            return { x: l.x + Math.sin(r) * PALISADE, z: l.z + Math.cos(r) * PALISADE, r };
        })
    );
/** Alle som bor der, på plass. Den første er høvdingen. */
export const fyllStor = (l: Storleir): Kryp[] => {
    const ut: Kryp[] = [],
        bo = `${l.i},${l.j}`,
        ny = (dyr: Dyr, a: number, d: number, verv?: Verv, niva = l.niva) => {
            const k = nyttKryp(dyr, l.x + Math.sin(a) * d, l.z + Math.cos(a) * d, styrkeFor(niva));
            k.r = a;
            k.land = l.land;
            k.bo = bo;
            if (verv) k.verv = verv;
            // Vaktene må kunne blåse i hornet, så de er alltid den vanlige sorten.
            if (verv !== 'vakt') giSlekt(k, slektIFlokk(dyr, l.land, niva, l.x, l.z, ut.length));
            // De inne i leiren sitter og prater. Bare vaktene følger ordentlig med.
            if (verv !== 'vakt') k.vaken = 0.5;
            ut.push(k);
            return k;
        };
    gjorLeder(ny(l.folk, l.vend + 2.4, 3.4, undefined, l.niva + LEDERNIVA));
    const porter = aapninger(l);
    for (let k = 0; k < l.vakter; k++) ny(l.folk, porter[k], PALISADE + 4.5, 'vakt');
    // Resten sitter i små grupper ved teltene, så du kan ta én gruppe om gangen.
    const VERV: (Verv | undefined)[] = [
            'skjold',
            'kaster',
            undefined,
            'kaster',
            'skjold',
            undefined,
        ],
        resten = l.tusser - 1 - l.vakter;
    for (let k = 0; k < resten; k++) {
        const gruppe = Math.floor(k / 2);
        ny(l.folk, l.vend + 0.8 + gruppe * 1.57 + (k % 2 ? 0.2 : -0.2), 8.5, VERV[k % 6]);
    }
    const { dyr, antall } = MED[l.land];
    for (let k = 0; k < antall; k++) ny(dyr, l.vend + 5.5 + k * 0.45, dyr === 'troll' ? 7 : 8.5);
    return ut;
};
