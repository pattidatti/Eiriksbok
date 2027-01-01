// Kampene i prøvene der mesteren er ute: hvem som kommer, hvor mange om gangen, og hvor sterke de er. Kortene går inn i
// EGNE_KORT i scener.ts, og flokkene i manus.ts, så tjeneren kjenner dem og dere kan slåss sammen.

import type { Dyr } from './kryp';
import type { Kort } from './regissor';

export type Kjempende = Dyr | 'skjold' | 'kaster' | 'vakt' | `${Dyr}leder`;
export type Flokkvalg = {
    /** Hvem som kommer, én liste for hver gang. Høyst tolv til sammen. */
    kom: Kjempende[][];
    /** Så langt fra midten kommer de. */
    ut?: number;
    /** De første står her, i meter fra midten, og venter til noen kommer. */
    plasser?: [number, number][];
    /** De første går i ring rundt midten til noen er så nær. */
    ring?: number;
    /** De går etter det som står i midten. Så mye tåler det. */
    maal?: number;
    /** Så svake er de, ganger resten. */
    ganger?: number;
    /** Den første sover til noen løper, bråker eller slår. Først da kommer resten. */
    sover?: true;
};
// prettier-ignore
const RADER: [id: string, niva: number, valg: Flokkvalg][] = [
    /* Tyra ved klatretårnet: tusser som hogger stigen til ved. */
    ['jtaarn', 2, { kom: [['tusse', 'tusse', 'tusse'], ['tusse', 'skjold']], ring: 11, ut: 14 }],
    /* Leif og Oda. */
    ['jleire', 2, { kom: [['tusse', 'tusse', 'tusse']], ut: 17, maal: 90 }],
    ['jild', 2, { kom: [['tusse', 'tusse', 'tusse'], ['tusse', 'skjold', 'tusse']], ut: 17 }],
    ['jmat', 2, { kom: [['ulv', 'ulv'], ['ulv', 'ulv', 'ulv']], ut: 18 }],
    /* Sigrun på enga: først de som drar i kassa, så vennene deres. */
    ['jenga', 2, { kom: [['tusseleder', 'tusse', 'tusse', 'tusse']], ring: 9 }],
    ['jenga2', 2, { kom: [['tusse', 'skjold', 'tusse'], ['tusse', 'kaster', 'tusse']], ut: 18 }],
    /* Embla i Kobbergruva. */
    ['jsmie', 2, { kom: [['tusse', 'tusse', 'tusse'], ['skjold', 'tusse', 'tusse']], ut: 16 }],
    ['jstollen', 2, { kom: [['troll'], ['tusse', 'tusse']], ut: 9 }],
    /* Solveig på sørveien. Tyvene løp hver sin vei, og sjefen kommer til slutt. */
    ['jtyver', 2, { kom: [['tusse', 'tusse', 'tusse', 'tusse'], ['tusseleder', 'tusse']], plasser: [[14, 5], [-14, 8], [10, -13], [-9, -14]], ut: 17 }],
    ['julver', 2, { kom: [['ulv', 'ulv', 'ulv'], ['ulv', 'ulv', 'ulv']], ut: 18 }],
    ['jveien', 2, { kom: [['ulv', 'ulv'], ['ulvleder', 'ulv', 'ulv']], ut: 18 }],
    /* Tyra og stokkene på nordveien. */
    ['jbakhold', 3, { kom: [['tusse', 'kaster', 'tusse'], ['skjold', 'tusse', 'kaster']], ut: 15 }],
];
export const JOBBKAMPER: Record<string, Flokkvalg> = Object.fromEntries(
    RADER.map(([id, , valg]) => [id, valg])
);
export const JOBBKORT: Kort[] = RADER.map(([id, niva]) => ({
    id,
    niva,
    stemning: 'kamp',
    tid: 'alltid',
    vekt: 0,
    hvile: 0,
    monstre: true,
    historie: true,
}));
export const jobbkort = (id: string) => JOBBKORT.find((k) => k.id === id)!;
