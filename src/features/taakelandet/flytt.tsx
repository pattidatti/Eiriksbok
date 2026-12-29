// Samme figur på to maskiner: den ene lager en kode, og den andre skriver den inn.

import { useEffect, useState } from 'react';
import { useSpill } from './brukspill';
import { Ramme } from './ramme';
import type { Spill } from './spill';

export const Flytt = ({ s }: { s: Spill }) => {
    const { kode } = useSpill(s),
        [skrevet, settSkrevet] = useState(''),
        [sikker, settSikker] = useState(false),
        klar = skrevet.replace(/[^a-z0-9]/gi, '').length === 6,
        // Den som nettopp har begynt, har ikke noe å miste.
        noeAaMiste = !!s.sp.teig || Object.values(s.sp.xp).reduce((a, b) => a + b, 0) > 400;
    useEffect(() => () => void s.tavle.sett({ kode: '' }), [s]);
    return (
        <Ramme
            s={s}
            tittel="Spill på en annen maskin"
            under="Du kan bruke den samme figuren på telefonen og på skolemaskinen."
        >
            <h3>Fra denne maskinen</h3>
            {kode ? (
                <>
                    <p className="taake-kode">
                        {kode.slice(0, 3)} {kode.slice(3)}
                    </p>
                    <p>
                        Åpne spillet på den andre maskinen, trykk på tannhjulet og skriv koden der.
                        Den virker i ti minutter. Ikke gi den til noen andre.
                    </p>
                </>
            ) : (
                <div className="taake-knapperad">
                    <button type="button" className="hoved" onClick={() => s.lagKode()}>
                        Lag en kode
                    </button>
                </div>
            )}
            <h3>Har du en kode?</h3>
            <form
                className="taake-kodefelt"
                onSubmit={(e) => {
                    e.preventDefault();
                    if (!klar) return;
                    if (noeAaMiste && !sikker) return settSikker(true);
                    s.brukKode(skrevet);
                }}
            >
                <input
                    value={skrevet}
                    onChange={(e) => settSkrevet(e.target.value.toUpperCase())}
                    maxLength={8}
                    placeholder="ABC 123"
                    aria-label="Koden fra den andre maskinen"
                    autoComplete="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                />
                <button type="submit" className={sikker ? 'fare' : 'hoved'} disabled={!klar}>
                    {sikker ? 'Ja, bytt figur' : 'Hent figuren'}
                </button>
            </form>
            {sikker && (
                <p>
                    Da bytter du ut {s.sp.navn}, som du spiller med nå. Lag en kode for {s.sp.navn}{' '}
                    først hvis du vil ha figuren på en annen maskin.
                </p>
            )}
        </Ramme>
    );
};
