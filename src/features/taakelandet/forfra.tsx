// «Begynn på nytt» i pausevinduet. Ingen skal miste alt ved et uhell, så «nei» ligger der du nettopp
// trykket, og «ja» våkner først når du har rukket å lese.

import { useEffect, useState } from 'react';
import type { Spill } from './spill';

const LESETID = 1500;
export const Forfra = ({ s }: { s: Spill }) => {
    const [steg, sett] = useState<'lukket' | 'les' | 'klar' | 'sletter'>('lukket');
    useEffect(() => {
        if (steg !== 'les' && steg !== 'sletter') return;
        // Svarer ikke tjeneren, får du prøve igjen.
        const n = setTimeout(
            () => sett(steg === 'les' ? 'klar' : 'lukket'),
            steg === 'les' ? LESETID : 11_000
        );
        return () => clearTimeout(n);
    }, [steg]);
    if (steg === 'lukket')
        return (
            <section className="taake-forfra">
                <button type="button" className="fare" onClick={() => sett('les')}>
                    Begynn på nytt
                </button>
            </section>
        );
    return (
        <section className="taake-forfra sikker">
            <h3>Vil du slette alt?</h3>
            <p>Alt du har laget, funnet og bygd, blir borte. Du kan ikke angre.</p>
            <div className="taake-knapperad">
                <button type="button" className="hoved" onClick={() => sett('lukket')}>
                    Nei, behold alt
                </button>
                <button
                    type="button"
                    className="fare"
                    disabled={steg !== 'klar'}
                    onClick={() => {
                        // Uten kontakt med tjeneren sier spillet fra, og ingenting blir slettet.
                        sett(s.nett && !s.nett.oppe ? 'lukket' : 'sletter');
                        s.glem();
                    }}
                >
                    {steg === 'sletter' ? 'Sletter …' : 'Ja, slett alt'}
                </button>
            </div>
        </section>
    );
};
