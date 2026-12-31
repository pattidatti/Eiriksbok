// Læreboken flytter fra bok.haaland.de til lærmeg.no. Så lenge begge kan være i bruk,
// spør koden her i stedet for å skrive adressen selv. Se flytting/LESMEG.md.

export const GAMMEL_VERT = 'bok.haaland.de';
/** Slik nettleseren skriver lærmeg.no. Æ finnes ikke i adressene maskinene bruker. */
export const NY_VERT = 'xn--lrmeg-sra.no';

/** Adressene der ekte elever leser boken. */
export const erPublisert = (vert: string): boolean => vert === GAMMEL_VERT || vert === NY_VERT;

const vertNaa = (): string => (typeof window === 'undefined' ? '' : window.location.hostname);

/** Adressen eleven skal se og skrive. Alt annet enn det nye domenet viser den gamle. */
export const visVert = (vert = vertNaa()): string => (vert === NY_VERT ? 'lærmeg.no' : GAMMEL_VERT);

/** Hele adressen til en side, til å dele eller kopiere. */
export const delbarAdresse = (sti: string, vert = vertNaa()): string =>
    `https://${vert === NY_VERT ? NY_VERT : GAMMEL_VERT}${sti}`;

/** Satt av public/flytt.html når alt fra den gamle adressen er hentet. */
export const FLYTTET_NOKKEL = 'flyttet-fra-bok';

/** Skal eleven få tilbud om å hente det hen gjorde på den gamle adressen? */
export const kanHenteGammelt = (): boolean => {
    try {
        return vertNaa() === NY_VERT && localStorage.getItem(FLYTTET_NOKKEL) === null;
    } catch {
        return false;
    }
};
