// Utstyr slites, og smeden reparerer det for mynter. Det går aldri i stykker for godt: et utslitt våpen slår
// halvt så hardt, et utslitt redskap biter halvt så godt, og utslitte klær stopper ingen slag.
// Det du har laget av tre, stein og skinn (trinn 1), slites aldri, så de nye slipper å tenke på det.

import type { Spiller } from './spiller';
import { grad, type Utstyr } from './ting';

export type Slitedel = Exclude<keyof Utstyr, 'sekk' | 'belte' | 'amulett' | 'ring1' | 'ring2'>;
/** Så mye tåler hver del: slag og hugg for våpen og redskap, skudd for buen, slag mot deg for klærne. */
const TAALER: Record<Slitedel, number> = {
    vaapen: 500,
    tohand: 400,
    bue: 400,
    oks: 400,
    hakke: 400,
    klaer: 200,
    hjelm: 200,
    skjold: 200,
    skuldre: 200,
    bukser: 200,
    stovler: 200,
    hansker: 200,
    kappe: 200,
};
export const KLAERNE: Slitedel[] = [
    'klaer',
    'hjelm',
    'skjold',
    'skuldre',
    'bukser',
    'stovler',
    'hansker',
    'kappe',
];
export const SLITEDELER = Object.keys(TAALER) as Slitedel[];
/** Så stor del av alt du har på deg, ryker når du blir slått ut. */
const FALLET = 0.1;
/** Under dette sier spillet fra. */
export const SLITT = 0.2;
/** Hva det koster å få en helt utslitt del hel igjen. Våpen koster det dobbelte. */
const KOST = [0, 0, 20, 45, 80, 130];

type Eier = Pick<Spiller, 'utstyr' | 'slit'>;
const nokkel = (k: Slitedel, n: number) => `${k}${n}`;
/** Hvor mye som er igjen av en del, fra 1 (hel) til 0 (utslitt). */
export const helhet = (s: Eier, k: Slitedel, n: number = s.utstyr[k]) =>
    1 - Math.min(1, (s.slit?.[nokkel(k, n)] ?? 0) / TAALER[k]);
export const utslitt = (s: Eier, k: Slitedel) => helhet(s, k) <= 0;
/** Ganges med skaden og hakkekraften. */
export const virkning = (s: Eier, k: Slitedel) => (utslitt(s, k) ? 0.5 : 1);
/**
 * Sliter på det du har på den plassen. Svarer med `slitt` eller `utslitt` idet delen går over streken, så
 * spillet kan si fra én gang.
 */
export const slit = (s: Eier, k: Slitedel, n = 1): 'slitt' | 'utslitt' | null => {
    const t = s.utstyr[k];
    if (t < 2) return null;
    const foer = helhet(s, k),
        id = nokkel(k, t);
    if (foer <= 0) return null;
    (s.slit ??= {})[id] = Math.min(TAALER[k], (s.slit[id] ?? 0) + n);
    const etter = helhet(s, k);
    return etter <= 0 ? 'utslitt' : foer > SLITT && etter <= SLITT ? 'slitt' : null;
};
/** Et fall tar en bit av alt du har på deg og i hendene. */
export const slitAvFall = (s: Eier) =>
    SLITEDELER.map((k) => ({ k, hva: slit(s, k, Math.ceil(TAALER[k] * FALLET)) })).filter(
        (q) => q.hva
    );

export type Reparasjon = { k: Slitedel; n: number; igjen: number; pris: number };
/** Alt du eier som trenger smeden, det mest slitte først. Også det som ligger i sekken. */
export const reparasjoner = (s: Eier): Reparasjon[] =>
    Object.entries(s.slit ?? {})
        .flatMap(([id, brukt]) => {
            const k = SLITEDELER.find((d) => id.startsWith(d) && /^\d$/.test(id.slice(d.length)));
            if (!k || brukt <= 0) return [];
            const n = Number(id.slice(k.length)),
                andel = Math.min(1, brukt / TAALER[k]),
                dobbelt = k === 'vaapen' || k === 'tohand' || k === 'bue' ? 2 : 1;
            return [{ k, n, igjen: 1 - andel, pris: Math.ceil(KOST[grad(n)] * dobbelt * andel) }];
        })
        .sort((a, b) => a.igjen - b.igjen);
export const prisForAlt = (l: Reparasjon[]) => l.reduce((a, q) => a + q.pris, 0);
/** Gjør delene hele og tar betalt. Svarer nei, og gjør ingenting, når du ikke har råd. */
export const reparer = (s: Eier & Pick<Spiller, 'penger'>, l: Reparasjon[]) => {
    const pris = prisForAlt(l);
    if (!l.length || s.penger < pris) return false;
    s.penger -= pris;
    for (const q of l) delete s.slit![nokkel(q.k, q.n)];
    return true;
};
