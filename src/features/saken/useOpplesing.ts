// Leser en tekst høyt, bit for bit, med den norske stemmen i nettleseren.
import { useEffect, useRef, useState } from 'react';
import { lagNettleserStemme, ventPaStemmer } from '../auditoriet/stemme';

export function useOpplesing(biter: string[]) {
    /** Biten som leses nå. */
    const [leser, setLeser] = useState<number | null>(null);
    const [utenStemme, setUtenStemme] = useState(false);
    const stans = useRef<() => void>(() => {});
    useEffect(() => () => stans.current(), []);

    const stopp = () => {
        stans.current();
        setLeser(null);
    };
    const start = async () => {
        await ventPaStemmer();
        const stemme = lagNettleserStemme();
        if (!stemme) return setUtenStemme(true);
        const si = (i: number) => {
            if (i >= biter.length) return setLeser(null);
            setLeser(i);
            stans.current = stemme.si(biter[i], { onSlutt: () => si(i + 1) });
        };
        si(0);
    };
    return { leser, utenStemme, start, stopp };
}
