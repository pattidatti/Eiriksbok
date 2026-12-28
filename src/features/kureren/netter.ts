// «Tre netter»: prøven på alt. Valgene følger med fra natt til natt.

import {
    BYEN,
    FASTE_RUNDER,
    finnSted,
    HJEM,
    HJEMMEVAKTER,
    STEDER,
    TRYKKERI,
    type StedId,
} from './kart';
import { TALL, type Brett } from './sim';

export interface Nett {
    /** Hvor pakken ble levert hver natt, eldste først. */
    levert: StedId[];
}

export const ANTALL_NETTER = 3;

/** De som har sett ansiktet ditt, og derfor kan røpe deg. */
export const kjennerDeg = (nett: Nett) =>
    STEDER.filter((s) => s.slag === 'menneske' && nett.levert.includes(s.id));

/** Før tredje natt blir noen tatt. Har personen sett deg, leter vaktene der du bor. */
export const roptAv = (nett: Nett) =>
    nett.levert.length === ANTALL_NETTER - 1 ? (kjennerDeg(nett)[0] ?? null) : null;

export const nattbrett = (nett: Nett): Brett => {
    const runder = [...FASTE_RUNDER];
    const sist = nett.levert.at(-1);
    // Én vakt for hver gang stedet er brukt. De går mot hverandre.
    nett.levert
        .filter((id) => id === sist)
        .forEach((id, i) => {
            const { post } = finnSted(id);
            runder.push(i % 2 ? [...post].reverse() : post);
        });
    if (roptAv(nett)) runder.push(...HJEMMEVAKTER);
    return {
        by: BYEN,
        start: HJEM,
        vakter: runder.map((runde) => ({ runde })),
        etapper: [
            { steder: [TRYKKERI], tekst: 'Hent avisene i trykkeriet', pakke: true },
            { steder: STEDER, tekst: 'Velg hvor avisene skal' },
        ],
        steiner: TALL.steiner,
    };
};
