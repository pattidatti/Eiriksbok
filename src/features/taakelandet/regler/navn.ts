// Navnene spillet foreslår, og det du kan rope med én tast. Navnet kan eleven også finne på selv, og i chatten
// skriver eleven fritt. Begge deler går gjennom ordvakt.ts hos tjeneren.

// prettier-ignore
export const FORNAVN = ['Rask', 'Modig', 'Lur', 'Stille', 'Sterk', 'Glad', 'Vill', 'Snill', 'Klok', 'Rød', 'Blå', 'Grå', 'Gyllen', 'Sprek', 'Trygg', 'Tapper', 'Liten', 'Stor', 'Søvnig', 'Heldig', 'Frisk', 'Seig', 'Ivrig', 'Lykkelig'];
// prettier-ignore
export const ETTERNAVN = ['Rev', 'Ulv', 'Ørn', 'Bjørn', 'Elg', 'Gaupe', 'Oter', 'Ravn', 'Hare', 'Ugle', 'Mår', 'Hjort', 'Falk', 'Grevling', 'Laks', 'Tiur', 'Røyskatt', 'Bever', 'Sel', 'Lom', 'Jerv', 'Spurv', 'Rein', 'Hval'];
// prettier-ignore
export const TEIGNAVN_A = ['Sol', 'Måne', 'Stjerne', 'Ulve', 'Reve', 'Ørne', 'Bjørke', 'Furu', 'Eike', 'Stein', 'Elve', 'Skog', 'Honning', 'Troll', 'Nord', 'Vind', 'Blomster', 'Kobber', 'Sølv', 'Ild'];
// prettier-ignore
export const TEIGNAVN_B = ['bakken', 'haugen', 'tunet', 'borga', 'sletta', 'lia', 'vika', 'toppen', 'heimen', 'lunden', 'festningen', 'gården'];
export const folkenavn = (n: number) =>
    `${FORNAVN[n % FORNAVN.length]} ${ETTERNAVN[Math.floor(n / FORNAVN.length) % ETTERNAVN.length]}`;
export const ANTALL_NAVN = FORNAVN.length * ETTERNAVN.length;
export const erFolkenavn = (s: string) => {
    const [a, b, c] = s.split(' ');
    return !c && FORNAVN.includes(a) && ETTERNAVN.includes(b);
};
export const erTeignavn = (s: string) =>
    TEIGNAVN_A.some((a) => s.startsWith(a) && TEIGNAVN_B.includes(s.slice(a.length)));
/** Det du kan si til andre, med én tast. De siste må du finne først, se `ROPSKATT`. */
// prettier-ignore
export const ROP = ['Hei!', 'Kom hit!', 'Hjelp!', 'Takk!', 'Pass på!', 'Bra jobba!', 'Hoi-ho!', 'Hysj!', 'Stedet er vårt!'];
/** Rop nummer 6 og oppover hører til disse tingene i samlingen. */
export const ROPSKATT = ['ropLur', 'ropHysj', 'ropSeier'];
/** Kan eleven rope dette ennå? */
export const kanRope = (gjort: Record<string, number>, n: number) =>
    n < ROP.length - ROPSKATT.length ||
    !!gjort[`skatt:${ROPSKATT[n - (ROP.length - ROPSKATT.length)]}`];
