/** Mål og skrift som 2D-visualene i Nihilisme-filmen deler. */

export const FONT = { fontFamily: 'Outfit, Inter, sans-serif' };

/** Bredden et kort trenger for en tekst (fet skrift, ca. 0,62 x skriftstørrelse per tegn). */
export function kortBredde(tekst: string, str: number, luft = 60) {
    return Math.round(tekst.length * str * 0.62 + luft);
}
