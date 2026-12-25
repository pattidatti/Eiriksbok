import { createContext } from 'react';
import { useSearchParams } from 'react-router-dom';

/** Satt når filmen går som et lysbilde på projektoren: da navigerer knappene mellom lysbildene. */
export const LysbildeNav = createContext<{ forrige: () => void; neste: () => void } | null>(null);

/** Stien eleven kom fra (?fra=/fag/emne/sti), eller null. Bare interne stier godtas. */
export function useFraSti() {
    const [sok] = useSearchParams();
    const fra = sok.get('fra');
    return fra && fra.startsWith('/') && !fra.startsWith('//') ? fra : null;
}
