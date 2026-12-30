// De små tingene langs veien: krukker å knuse, en stein som skjuler noe, vind å sveve i.
// Bare noen få, så hvert av dem er noe å stoppe for. Alle maskiner regner ut det samme.

import { funnRundt, landet, opptatt, FUNNSLAG } from './funn';
import { bakke, elvVed, hoyde, veiVed, type Land } from './kart';
import { jevn, lagTilfeldig, rutetall } from './tall';
import type { Tingen } from './ting';

export type Smaaslag =
    | 'krukker'
    | 'loststein'
    | 'myntbue'
    | 'gravhaug'
    | 'blomstersti'
    | 'hoppesopp'
    | 'reirstolpe'
    | 'peker'
    | 'vindhull'
    | 'stubbe';
export type Smaa = {
    id: string;
    slag: Smaaslag;
    x: number;
    y: number;
    z: number;
    r: number;
    land: Land;
    fro: number;
};
/** Hvor stor plass hver av dem tar, i meter. */
export const SMAARAD: Record<Smaaslag, number> = {
    krukker: 2.6,
    loststein: 1.2,
    myntbue: 1,
    gravhaug: 1.4,
    blomstersti: 1,
    hoppesopp: 1.6,
    reirstolpe: 1.6,
    peker: 0.8,
    vindhull: 3.4,
    stubbe: 1.8,
};
// prettier-ignore
const LISTE: Smaaslag[] = ['krukker', 'loststein', 'myntbue', 'gravhaug', 'blomstersti', 'krukker', 'hoppesopp', 'reirstolpe', 'peker', 'vindhull', 'gravhaug', 'stubbe', 'myntbue'];
/** Disse kan du leke med eller følge. De andre ga bare noen mynter, så av dem er det få igjen. */
const GJOR_NOE: Smaaslag[] = ['hoppesopp', 'vindhull', 'peker'];
const SJELDEN = 8;
const TOMME: Smaaslag[] = ['stubbe', 'myntbue', 'reirstolpe'];
export const SMAARUTE = 62;
/** Enga der de fleste lander og bygger det første huset sitt. Der er det tettest. */
const ENGA = { x: -128, z: 152 };
/** Hvor stor sjanse det er for noe i en rute her. */
const tetthet = (x: number, z: number) =>
    Math.max(
        1 - jevn(Math.hypot(x - ENGA.x, z - ENGA.z), 430, 640) * 0.55,
        1 - jevn(Math.hypot(x, z), 260, 460) * 0.55,
        0
    ) * 0.92;

/** Noen få er lagt ut for hånd, der de aller fleste nye elever går den første stunden. */
const FASTE: { slag: Smaaslag; x: number; z: number; r: number }[] = [
    { slag: 'hoppesopp', x: -100, z: 199, r: 0.4 },
];
const lag = (i: number, j: number): Smaa | null => {
    const fast = FASTE.find(
        (f) => Math.floor(f.x / SMAARUTE) === i && Math.floor(f.z / SMAARUTE) === j
    );
    if (fast) return { ...fast, id: `${i},${j}`, y: bakke(fast.x, fast.z), land: 'dal', fro: 7 };
    const r = lagTilfeldig(rutetall(i, j, 417) * 2e9),
        x0 = i * SMAARUTE,
        z0 = j * SMAARUTE;
    if (r() > tetthet(x0 + SMAARUTE / 2, z0 + SMAARUTE / 2)) return null;
    const n = LISTE.length,
        slag = LISTE[(((i * 5 + j * 3 + Math.floor(rutetall(i >> 2, j >> 2, 8) * n)) % n) + n) % n],
        rad = SMAARAD[slag];
    for (let k = 0; k < 6; k++) {
        const x = x0 + 7 + r() * (SMAARUTE - 14),
            z = z0 + 7 + r() * (SMAARUTE - 14),
            h = hoyde(x, z);
        if (h < 1.6 || opptatt(x, z, rad - 8)) continue;
        if (Math.hypot(x - ENGA.x, z - ENGA.z) < 27) continue;
        if (veiVed(x, z).d < rad + 3.4) continue;
        const e = elvVed(x, z);
        if (e.d < e.bred + 5 + rad) continue;
        const bratt = Math.max(
            Math.abs(hoyde(x + 2, z) - hoyde(x - 2, z)),
            Math.abs(hoyde(x, z + 2) - hoyde(x, z - 2))
        );
        if (bratt > 1.5) continue;
        if (
            funnRundt(x, z, 34).some((f) => Math.hypot(f.x - x, f.z - z) < FUNNSLAG[f.slag].rad + 9)
        )
            continue;
        const land = landet(x, z);
        if (!land) continue;
        const v = r() * 6.283,
            fro = Math.floor(r() * 1e6);
        // Disse hadde bare lysfrø eller løse mynter, og det ligger ikke rundt i landet lenger. Plassene i lista må
        // stå, ellers bytter alt sted.
        if (TOMME.includes(slag) || (!GJOR_NOE.includes(slag) && fro % SJELDEN)) return null;
        return {
            id: `${i},${j}`,
            slag,
            x,
            y: bakke(x, z),
            z,
            r: v,
            land,
            fro,
        };
    }
    return null;
};
const minne = new Map<number, Smaa | null>();
export const smaaI = (i: number, j: number) => {
    const k = (i + 1024) * 2048 + j + 1024;
    let f = minne.get(k);
    if (f === undefined) minne.set(k, (f = lag(i, j)));
    return f;
};
/** Alt smått innenfor `d` meter. `maks` er hvor mange nye ruter som kan regnes ut nå. */
export const smaaRundt = (x: number, z: number, d: number, maks = 1e9) => {
    const ut: Smaa[] = [];
    for (let j = Math.floor((z - d) / SMAARUTE); j <= Math.floor((z + d) / SMAARUTE); j++)
        for (let i = Math.floor((x - d) / SMAARUTE); i <= Math.floor((x + d) / SMAARUTE); i++) {
            if (!minne.has((i + 1024) * 2048 + j + 1024) && maks-- <= 0) continue;
            const f = smaaI(i, j);
            if (f && Math.hypot(f.x - x, f.z - z) < d) ut.push(f);
        }
    return ut;
};
const GRAVD: Record<Land, Tingen[]> = {
    dal: ['urt', 'stein', 'krukke', 'aate'],
    skog: ['tau', 'olje', 'urt'],
    kyst: ['olje', 'fett', 'aate'],
    fjell: ['jern', 'iskrystall', 'is'],
    ild: ['varmestein', 'jern'],
    taake: ['stjernemalm', 'is'],
};
/** Det du graver opp. */
export const gravd = (f: Smaa): { kobber: number; ting: [Tingen, number] | null } => {
    const r = lagTilfeldig(f.fro + 9),
        l = GRAVD[f.land],
        rik = { dal: 1, skog: 1.5, kyst: 2, fjell: 2.5, ild: 3.5, taake: 4 }[f.land];
    return {
        kobber: Math.round((3 + r() * 6) * rik),
        ting: r() < 0.7 ? [l[Math.floor(r() * l.length)], 1] : null,
    };
};
