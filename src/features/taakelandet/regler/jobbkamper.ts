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
    ['jleire', 2, { kom: [['tusse', 'tusse', 'tusse', 'skjold']], ut: 17, maal: 90 }],
    ['jild', 2, { kom: [['tusse', 'tusse', 'tusse'], ['tusse', 'skjold', 'tusse']], ut: 17 }],
    ['jmat', 2, { kom: [['ulv', 'ulv', 'ulv'], ['ulv', 'ulv', 'ulv']], ut: 18 }],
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
    /* Embla: gloso i kullmila, og de som kaster stein. */
    ['jmila', 4, { kom: [['gloso'], ['tusse', 'tusse', 'tusse']], ut: 9 }],
    ['jstein', 6, { kom: [['kaster', 'kaster', 'tusse', 'kaster']], ut: 16 }],
    ['jstein2', 6, { kom: [['kaster', 'kaster', 'kaster'], ['skjold', 'kaster', 'tusse']], ut: 16 }],
    ['jstein3', 6, { kom: [['tusseleder', 'skjold', 'tusse', 'tusse'], ['skjold', 'tusse']], ut: 15 }],
    /* Tyra: trollet som bare et tre biter på. */
    ['jtomme', 6, { kom: [['trollleder']], ut: 12, ganger: 0.75 }],
    ['jtomme2', 6, { kom: [['ulv', 'tusse', 'tusse'], ['troll', 'tusse']], ut: 16 }],
    /* Oda: suppa som lukter, og leiren som er omringet. */
    ['jlukt', 4, { kom: [['ulv', 'ulv', 'ulv', 'ulv']], ut: 16 }],
    ['jlukt2', 4, { kom: [['ulv', 'ulv', 'ulv'], ['ulvleder', 'ulv', 'ulv']], ut: 17 }],
    ['jleir', 7, { kom: [['tusse', 'tusse', 'skjold', 'tusse']], ut: 18 }],
    ['jleir2', 7, { kom: [['tusse', 'kaster', 'tusse'], ['skjold', 'kaster', 'tusse']], ut: 18 }],
    ['jleir3', 7, { kom: [['tusse', 'skjold', 'tusse', 'kaster'], ['troll', 'tusse', 'tusse']], ut: 18, ganger: 0.85 }],
    ['jfest', 10, { kom: [['tusse', 'tusse', 'tusse'], ['tusseleder', 'skjold', 'tusse']], ut: 19 }],
    /* Leif: åte, is, olje, tårnet og gruva som raste. */
    ['jaate', 4, { kom: [['ulv', 'ulv', 'ulv', 'ulv']], ring: 6, ut: 8 }],
    ['jaate2', 4, { kom: [['ulvleder', 'ulv', 'ulv']], ut: 17 }],
    ['jfrys', 5, { kom: [['trollleder']], ut: 5, ganger: 0.85 }],
    ['jfrys2', 5, { kom: [['tusse', 'tusse', 'skjold'], ['tusse', 'kaster', 'tusse']], ut: 16 }],
    ['jporten', 6, { kom: [['tusse', 'tusse', 'tusse', 'tusse'], ['tusseleder', 'skjold', 'tusse']], ut: 6 }],
    ['jtaarnet', 8, { kom: [['tusse', 'tusse', 'tusse', 'tusse'], ['tusse', 'skjold', 'tusse', 'tusse']], ut: 19, maal: 190 }],
    ['jtaarnet2', 8, { kom: [['tusse', 'tusse', 'skjold', 'tusse'], ['troll', 'tusse', 'tusse']], ut: 19, maal: 210, ganger: 0.88 }],
    ['jraset', 8, { kom: [['edderkopp', 'edderkopp', 'edderkopp']], ut: 8 }],
    ['jraset2', 8, { kom: [['edderkoppleder', 'edderkopp'], ['edderkopp', 'edderkopp']], ut: 9 }],
    /* Solveig: gjemmestedet, og veien ned til elva. */
    ['jgjem', 5, { kom: [['tusse', 'tusse', 'kaster', 'tusse']], ring: 5, ut: 9 }],
    ['jgjem2', 5, { kom: [['tusse', 'tusse', 'tusse'], ['tusseleder', 'skjold', 'tusse']], ut: 17 }],
    ['jkara', 8, { kom: [['tusse', 'kaster', 'tusse'], ['tusse', 'skjold', 'tusse']], ut: 15 }],
    ['jkara2', 8, { kom: [['tusseleder', 'tusse', 'kaster', 'tusse']], ut: 15 }],
    /* Langt borte: Skogkanten, Havna, Passet, Isen, Ildlandet og Tåka. */
    ['jreir', 14, { kom: [['edderkopp', 'edderkopp', 'edderkopp'], ['edderkopp', 'edderkopp']], ut: 11 }],
    ['jreir2', 14, { kom: [['edderkoppleder', 'edderkopp', 'edderkopp'], ['edderkopp', 'edderkopp']], ut: 13, ganger: 0.65 }],
    ['jhav', 22, { kom: [['draug', 'draug', 'draug']], ut: 12 }],
    ['jhav2', 22, { kom: [['ormleder'], ['draug', 'draug']], ut: 10 }],
    ['jskip', 35, { kom: [['draug', 'draug', 'draug', 'draug']], ut: 16, ganger: 0.88 }],
    ['jskip2', 35, { kom: [['draug', 'draug', 'draug'], ['draugleder', 'draug', 'draug']], ut: 17, maal: 420, ganger: 0.8 }],
    ['jpass', 35, { kom: [['ork', 'kaster', 'ork'], ['ulv', 'ulv', 'ulv']], ut: 13, ganger: 0.85 }],
    ['jpass2', 35, { kom: [['ork', 'ork', 'kaster'], ['skjold', 'ork', 'ork']], ut: 14, maal: 420, ganger: 0.72 }],
    ['jpass3', 36, { kom: [['trollleder', 'ork'], ['ork']], ut: 13, ganger: 0.48 }],
    ['jis', 51, { kom: [['ulv', 'ulv', 'ulv', 'ulv']], ut: 13 }],
    ['jis2', 52, { kom: [['kjempe'], ['ulv', 'ulv', 'ulv']], ut: 13, ganger: 0.44 }],
    ['jglo', 57, { kom: [['ork', 'gast', 'ork'], ['ork', 'gast']], ut: 15, maal: 600, ganger: 0.85 }],
    ['jglo2', 58, { kom: [['ork', 'ork', 'gast', 'ork'], ['orkleder', 'gast', 'ork']], ut: 15, maal: 700, ganger: 0.62 }],
    ['jtaake', 78, { kom: [['gast', 'gast', 'draug']], ut: 12 }],
    ['jtaake2', 78, { kom: [['gast', 'draug', 'gast'], ['draug', 'gast', 'draug']], ut: 13, ganger: 0.85 }],
    ['jtaake3', 79, { kom: [['gastleder', 'gast'], ['draug', 'draug']], ut: 12, ganger: 0.8 }],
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
