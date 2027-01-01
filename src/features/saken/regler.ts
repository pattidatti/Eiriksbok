// Reglene i labbene og på slutten. Ren kode, så de kan testes uten nettleser.
import type { Brikke } from './typer';

// --- Makt: del ti biter makt mellom fire ------------------------------------------------

export const MAKT = 10;
export type Makthaver = 'konsul1' | 'konsul2' | 'senat' | 'folk';
export type Fordeling = Record<Makthaver, number>;
export interface Aar {
    holdt: boolean;
    tekst: string;
    /** Den som tar over, eller går sin vei. */
    hvem?: Makthaver;
    hva?: 'krone' | 'gaar';
}

const TAR_OVER: Record<Makthaver, string> = {
    konsul1:
        'Den ene konsulen har over halve makten. Ingen klarer å stoppe ham. Roma har fått en ny konge!',
    konsul2:
        'Den ene konsulen har over halve makten. Ingen klarer å stoppe ham. Roma har fått en ny konge!',
    senat: 'De rike har over halve makten. De lager lover som bare er bra for dem selv, og ingen kan si nei.',
    folk: 'Folket har over halve makten. De rike nekter å være med, og samler sine egne soldater.',
};

/** Ett år i Roma. Hva skjer når noen vil ha mer makt? */
export function ettAar(f: Fordeling): Aar {
    const sterkest = (Object.keys(f) as Makthaver[]).find((k) => f[k] > MAKT / 2);
    if (sterkest) return { holdt: false, tekst: TAR_OVER[sterkest], hvem: sterkest, hva: 'krone' };
    if (f.folk === 0)
        return {
            holdt: false,
            tekst: 'Folket fikk ingen makt. De slutter å jobbe og går ut av byen. Nå har ikke Roma noen hær.',
            hvem: 'folk',
            hva: 'gaar',
        };
    if (f.senat === 0)
        return {
            holdt: false,
            tekst: 'De rike fikk ingen makt. De eier mye av jorda, og nå gjør de opprør.',
            hvem: 'senat',
            hva: 'gaar',
        };
    if (f.konsul1 === 0 || f.konsul2 === 0)
        return {
            holdt: false,
            tekst: 'Nå er det bare én konsul. Ingen leder kan si nei til ham, så han tar litt mer makt hver dag.',
            hvem: f.konsul1 === 0 ? 'konsul2' : 'konsul1',
            hva: 'krone',
        };
    return {
        holdt: true,
        tekst: 'En konsul prøver å ta all makten. De andre sier nei, og sammen er de sterkere. Det holdt!',
    };
}

// --- Hæren: hvem er soldatene lojale mot? ----------------------------------------------

export const SOLDATER = 40;
export const NOK = 30;
export interface Gave {
    id: string;
    navn: string;
    svar: string;
    /** Så mange soldater går over til deg. */
    gir: number;
}
export const GAVER: Gave[] = [
    {
        id: 'tale',
        navn: 'Hold en tale om Roma',
        svar: 'Fin tale. Men de er sultne, og Roma har aldri gitt dem noe.',
        gir: 2,
    },
    {
        id: 'loenn',
        navn: 'Gi dem lønn',
        svar: 'Endelig penger å sende hjem! Og de kom fra deg, ikke fra Roma.',
        gir: 11,
    },
    {
        id: 'bytte',
        navn: 'Del gullet fra krigen',
        svar: 'Alle får sin del. De roper navnet ditt i leiren.',
        gir: 12,
    },
    {
        id: 'jord',
        navn: 'Lov dem jord',
        svar: 'Noen gråter. Besteforeldrene deres hadde en gård en gang.',
        gir: 13,
    },
];
export const lojale = (gitt: string[]) =>
    GAVER.filter((g) => gitt.includes(g.id)).reduce((n, g) => n + g.gir, 0);

// --- Dominoen: hva førte til hva? ------------------------------------------------------

/** Hvor mange brikker som faller før det stopper. */
export function fall(rekke: Brikke[]): number {
    const stopp = rekke.findIndex((b, i) => b.trenger !== rekke[i - 1]?.id);
    return stopp === -1 ? rekke.length : stopp;
}
