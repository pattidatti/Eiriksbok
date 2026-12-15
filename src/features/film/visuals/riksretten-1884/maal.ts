/** Mål, skrift og farger som visualene i Riksretten-filmen deler. */

export const FONT = { fontFamily: 'Outfit, Inter, sans-serif' };

/** Bredden et kort trenger for en tekst (fet skrift, ca. 0,62 x skriftstørrelse per tegn). */
export function kortBredde(tekst: string, str: number, luft = 60) {
    return Math.round(tekst.length * str * 0.62 + luft);
}

/** Stortinget og flertallet: blått. Kongen og hans regjering: rødlilla. Én farge per part hele filmen. */
export const STORTING = '#2563eb';
export const STORTING_MORK = '#1e3a8a';
export const KONGE = '#9d174d';
export const KONGE_LYS = '#fce7f3';
export const DOMSTOL = '#334155';
export const NEI = '#dc2626';
export const JA = '#0d9488';
