/** Konstanter og hjelpefunksjoner som visualene i KI-filmen deler (guiden §3c punkt 54). */

export const FONT = { fontFamily: 'Outfit, Inter, sans-serif' };
export const B = 1600;
export const H = 900;

/** Bredden et kort trenger for en tekst (ca. 0,6 x skriftstørrelse per tegn i fet skrift). */
export function bredde(tekst: string, str: number, luft = 60) {
    return Math.round(tekst.length * str * 0.62 + luft);
}
