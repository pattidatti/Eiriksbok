// Klatreveiene: troll som ble til stein da sola sto opp. Ei hånd, et troll til livet og en hel kjempe.
// Berget er for glatt til å klatre i, så du hopper fra stein til stein. Bare der det sitter lyse tak, klatrer du.
// Alle mål her er sett fra trollet: `v` er fram mot veien, `u` er til siden, og `y` er over bakken.

import { veiVed, bakke } from './kart';
import type { Tingen } from './ting';
import { STEINHAANDA } from './trollfolk';

/**
 * `kropp` er selve trollet, glatt hele veien. `trinn` er en stein å hoppe til, og du får tak i kanten av den.
 * `tak` klatrer du opp. `sopp` kaster deg i været. `vakler` faller når du har stått der litt. `glir` flytter seg.
 */
export type Delslag = 'kropp' | 'trinn' | 'tak' | 'sopp' | 'vakler' | 'glir';
export type Del = {
    slag: Delslag;
    u: number;
    v: number;
    r: number;
    /** Undersiden og toppen. */
    y0: number;
    y: number;
    /** Der fingeren kommer opp av jorda, når den står på skrå. */
    fot?: [number, number];
    /** Så langt steinen glir til hver side, og sekunder fram og tilbake. */
    glir?: [u: number, v: number, y: number];
    tid?: number;
    /** Farten soppen kaster deg opp med. */
    sprett?: number;
    /** Et hvilested: en taustige ruller seg ut her første gang du kommer opp. Retning ut fra midten, og hvor den ender. */
    stige?: { vinkel: number; ned: number };
};
export type Klatrevei = {
    id: string;
    x: number;
    z: number;
    /** Høyden fra bakken til toppen. */
    h: number;
    /** Så langt ut fra midten det står noe. */
    rad: number;
    form: 'haand' | 'loefter' | 'kjempe';
    /** Det du bare støter borti. */
    kropp: Del[];
    /** Det du står på, i den rekkefølgen du kommer til det. Den siste er toppen. */
    rute: Del[];
    /** Her står du når du har firt deg ned. */
    ned: [number, number];
    /** Det som ligger på toppen, og om det kommer tilbake neste dag. */
    slag: 'urter' | 'malm' | 'kiste';
    ting: [Tingen, number][];
    kobber: number;
    daglig: boolean;
    /** XP i Klatre første gang du kommer opp. */
    xp: number;
    knapp: string;
};
/** Så mye av kanten på en stein du får tak i. */
export const KANT = 1;
/** Så lenge holder en stein som vakler, og så lenge er den borte. */
export const HOLDER = 1.3,
    BORTE = 3;

const d = (slag: Delslag, u: number, v: number, r: number, y0: number, y: number, mer?: object) =>
    ({ slag, u, v, r, y0, y, ...mer }) as Del;

// prettier-ignore
export const KLATREVEIER: Klatrevei[] = [
    {
        // Ei hånd opp av jorda, med pekefingeren høyest.
        id: 'kv1', x: -50, z: -134, h: 11, rad: 7, form: 'haand',
        kropp: [d('kropp', 0, -0.4, 3.3, -1, 2)],
        rute: [
            d('tak', 2.6, 3.4, 1.3, -1, 3.2),
            d('trinn', -2.6, 3.3, 1.3, -1, 5, { fot: [-1.3, 1.7] }),
            d('trinn', -4.5, 0, 1.35, -1, 7, { fot: [-2.2, 0] }),
            d('trinn', -2.3, -3.8, 1.4, -1, 9, { fot: [-1.2, -1.9] }),
            d('trinn', 2.3, -3.9, 1.8, -1, 11, { fot: [1.2, -1.9] }),
        ],
        ned: [5.4, -5],
        slag: 'urter', ting: [['urt', 6]], kobber: 0, daglig: true, xp: 40, knapp: 'Plukk urtene',
    },
    {
        // Et troll som sitter fast til livet, og som løftet en stein over hodet da sola kom.
        id: 'kv2', x: 1544, z: -250, h: 28, rad: 11, form: 'loefter',
        kropp: [
            d('kropp', -8.3, -1, 1.7, 8.4, 17), d('kropp', -6.2, -1, 1.6, 15, 22.4),
            d('kropp', 8.3, -1.4, 1.7, 8.4, 15.6), d('kropp', 6.4, -1.6, 1.5, 19.4, 22.4),
        ],
        rute: [
            d('trinn', 5, 6.6, 1.4, -1, 0.9),
            d('trinn', 1.4, 7.4, 1.35, -1, 2.9),
            d('trinn', -2.4, 7, 1.35, -1, 5),
            d('tak', -5.2, 2.8, 1.5, 4.8, 9.5),
            d('kropp', 0, -1, 5.2, -2, 9.5, { stige: { vinkel: 0.9, ned: 0 } }),
            d('trinn', -8.2, 1.8, 1.4, 10.3, 11.3),
            d('vakler', -4.6, 5.3, 1.25, 12, 12.7),
            d('trinn', 0, 3.6, 1.3, 12.6, 14),
            d('vakler', 4.3, 4.3, 1.25, 14.6, 15.3),
            d('kropp', 0, -1, 3, 9.5, 16, { stige: { vinkel: Math.PI, ned: 9.5 } }),
            d('trinn', 7.2, 0.6, 1.4, 16.3, 17.4),
            d('sopp', 9, 4, 1.25, 16.6, 17.6, { sprett: 19 }),
            d('trinn', 5.2, 5.6, 1.5, 22.9, 24),
            d('trinn', 0.6, 6.8, 1.4, 24.9, 26),
            d('kropp', 0, -1, 5.6, 22, 28),
        ],
        ned: [3, -9],
        slag: 'malm', ting: [['kobbermalm', 6], ['jern', 2]], kobber: 0, daglig: true, xp: 90, knapp: 'Bryt løs malmen',
    },
    {
        // En hel kjempe med klubba løftet.
        id: 'kv3', x: -1276, z: 548, h: 44, rad: 15, form: 'kjempe',
        kropp: [
            d('kropp', -4.2, 0, 2.7, -2, 14), d('kropp', 4.2, 0, 2.7, -2, 14),
            d('kropp', -8.4, -0.5, 1.7, 13, 27.5), d('kropp', 7.6, -0.5, 1.7, 26.5, 36.4),
        ],
        rute: [
            d('trinn', -9.8, 4.4, 1.4, -1, 1.8),
            d('trinn', -5.6, 8, 1.35, -1, 3.6),
            d('tak', -4.6, 3.9, 1.5, 3, 8.4),
            d('glir', 0, 5, 1.3, 8.6, 9.3, { glir: [1.9, 0, 0], tid: 5 }),
            d('trinn', 4.9, 4.3, 1.4, 9.5, 10.8),
            d('trinn', 1.8, 7.3, 1.35, 11.5, 12.6),
            d('trinn', -2.4, 7.3, 2, 13, 14.4, { stige: { vinkel: 0, ned: 0 } }),
            d('vakler', -6.8, 5.7, 1.3, 15.4, 16.1),
            d('trinn', -10, 2.9, 1.35, 16.8, 17.9),
            d('vakler', -12.2, -1, 1.3, 18.8, 19.5),
            d('trinn', -9.6, -4.8, 1.4, 20, 21.1),
            d('tak', -5.2, -5.6, 1.5, 20.6, 26),
            d('trinn', -0.8, -7.4, 1.4, 26.6, 27.7),
            d('kropp', 0, 0, 5.6, 14, 29, { stige: { vinkel: -0.4, ned: 14.4 } }),
            d('glir', 4.8, 6.3, 1.35, 31, 31.8, { glir: [0, 0, 2], tid: 6 }),
            d('trinn', 0, 5, 1.35, 33.2, 34.6),
            d('vakler', -4, 4, 1.3, 35.3, 36),
            d('kropp', 0, 0, 3.4, 29, 37.6, { stige: { vinkel: -1.9, ned: 29 } }),
            d('trinn', 5.3, 3, 1.35, 38.1, 39.2),
            d('glir', 9.6, 5.6, 1.35, 39.8, 40.5, { glir: [1.5, 0, 0], tid: 4.6 }),
            d('trinn', 13.9, 2.9, 1.35, 41.1, 42.2),
            d('kropp', 9.6, -0.5, 3.3, 35.6, 44),
        ],
        ned: [11, -6],
        slag: 'kiste', ting: [['edelstein', 2], ['barre', 2]], kobber: 60, daglig: false, xp: 180, knapp: 'Åpne kista',
    },
    {
        // Den andre hånda til det samme trollet, med seks fingre. Sidene fra Svartboka blåser opp hit (trollfolk.ts).
        id: 'kv4', x: STEINHAANDA.x, z: STEINHAANDA.z, h: 13.6, rad: 7.6, form: 'haand',
        kropp: [d('kropp', 0, -0.4, 3.5, -1, 2)],
        rute: [
            d('tak', -2.8, 3.6, 1.35, -1, 3.4),
            d('trinn', 2.8, 3.6, 1.35, -1, 5.4, { fot: [1.4, 1.8] }),
            d('trinn', 5, 0, 1.35, -1, 7.5, { fot: [2.5, 0] }),
            d('trinn', 3, -4, 1.4, -1, 9.6, { fot: [1.5, -2] }),
            d('trinn', -1.6, -5, 1.4, -1, 11.6, { fot: [-0.8, -2.4] }),
            d('trinn', -5, -1.9, 1.8, -1, 13.6, { fot: [-2.5, -0.9] }),
        ],
        ned: [-5.4, -6.6],
        slag: 'urter', ting: [['urt', 6]], kobber: 0, daglig: true, xp: 60, knapp: 'Plukk urtene',
    },
];

/** Rundt en klatrevei slår du deg ikke når du faller. */
export const vedKlatrevei = (x: number, z: number) =>
    KLATREVEIER.find((k) => Math.hypot(k.x - x, k.z - z) < k.rad + 5) ?? null;

/** Retningen mot veien. Den veien ser trollet, så banen synes for den som går forbi. */
export const framsida = (k: Klatrevei) => {
    let best = 1e9,
        a = 0;
    for (let i = 0; i < 24; i++) {
        const v = (i / 24) * Math.PI * 2,
            d = veiVed(k.x + Math.sin(v) * 14, k.z + Math.cos(v) * 14).d;
        if (d < best) {
            best = d;
            a = v;
        }
    }
    return a;
};
export const fot = (k: Klatrevei) => bakke(k.x, k.z);
/** Fra trollets mål til landet. */
export const ute = (k: Klatrevei, a: number, u: number, v: number) => ({
    x: k.x + u * Math.cos(a) + v * Math.sin(a),
    z: k.z - u * Math.sin(a) + v * Math.cos(a),
});
/** Så langt en stein som glir, har kommet etter `t` sekunder. Den hviler litt i hver ende. */
export const glid = (q: Del, t: number) => {
    const s = Math.sin((t / (q.tid ?? 5)) * Math.PI * 2);
    return Math.sign(s) * Math.min(1, Math.abs(s) * 1.25);
};
