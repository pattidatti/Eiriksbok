import { useSyncExternalStore } from 'react';

// Knappene som går igjen i alle kapitlene.
export const RUND =
    'flex h-11 w-11 items-center justify-center nv-papir rounded-full bg-[#fffdf6] text-[#2a2833] hover:bg-white focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#2a2833]';
export const HOVED =
    'rounded-full bg-[#2a2833] px-6 py-3 text-lg font-bold text-[#fffdf6] hover:bg-black focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#2a2833]';
export const BI =
    'rounded-full bg-[#e6dfcc] px-6 py-3 text-lg font-bold hover:bg-[#dcd3ba] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#2a2833]';

/** Mobil, brettbar telefon og små nettbrett: der får spillet et eget oppsett. */
export const erSmal = () => window.innerWidth < 900 || window.innerHeight < 500;
/** Høyere enn bred: lista over varer ligger under byen i stedet for til venstre. */
export const erStaaende = () => window.innerHeight > window.innerWidth;

const lytt = (f: () => void) => {
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
};
/** Oppsettet for små skjermer. Følger med når telefonen snus eller brettes ut. */
export const useSkjerm = () =>
    useSyncExternalStore(lytt, () => (!erSmal() ? 'stor' : erStaaende() ? 'staaende' : 'liggende'));

/** Funnkortet legger seg på siden av stedet, og nederst eller til siden på en liten skjerm. */
export const funnklasse = (ark: string) =>
    erSmal() ? `${ark} ${erStaaende() ? '' : 'w-[320px]'}` : 'absolute z-[2] w-[310px]';
