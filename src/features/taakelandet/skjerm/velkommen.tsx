// Det som står på startskjermen til den som har spilt før: navnet, målet, det som er nytt og «Spill».
// Alt ligger langs kanten, så trollet får stå i fred. Verden bygges bak imens.

import { useEffect, useState } from 'react';
import { useLasting } from '../lasting';
import { gjoremaal } from '../maalene';
import { NYTT } from '../nytt';
import { niva, type Spiller } from '../regler/spiller';
import type { Spill } from '../spill';
import { Lasting } from './start';

export const Velkommen = ({
    s,
    sp,
    spill,
}: {
    /** Tomt til verden er begynt på. Da kommer målet. */
    s: Spill | null;
    sp: Spiller;
    spill: () => void;
}) => {
    const klar = useLasting().del >= 1,
        [trykket, settTrykket] = useState(false),
        [nr, settNr] = useState(0),
        maal = s ? gjoremaal(s)[0] : undefined,
        nytt = NYTT.slice(0, 3)[nr];
    useEffect(() => {
        if (trykket && klar) spill();
    }, [trykket, klar, spill]);
    useEffect(() => {
        const id = setInterval(() => settNr((n) => (n + 1) % Math.min(3, NYTT.length)), 5000);
        return () => clearInterval(id);
    }, []);
    return (
        <div className="taake-velkommen">
            <p className="nytt" key={nr}>
                <small>Nytt</small>
                <b>{nytt.tittel}</b>
                <span>{nytt.tekst}</span>
            </p>
            <div className="meg">
                <small>
                    {sp.navn}, nivå {niva(sp, 'slaas')}
                </small>
                <p>{maal?.tekst}</p>
            </div>
            <button
                type="button"
                autoFocus
                className={klar ? '' : 'bygges'}
                aria-busy={trykket && !klar}
                onClick={() => settTrykket(true)}
            >
                {trykket && !klar ? 'Vent litt …' : 'Spill'}
            </button>
            {!klar && <Lasting />}
        </div>
    );
};
