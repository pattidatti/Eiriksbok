// Det som står på startskjermen: «Spill», det som er nytt, og for den som har spilt før, navnet og
// målet. Alt ligger langs kanten, så trollet får stå i fred. Verden bygges i det skjulte: streken
// kommer bare hvis eleven trykker før den er klar.

import { useEffect, useState } from 'react';
import { useLasting } from '../lasting';
import { gjoremaal } from '../maalene';
import { NYTT } from '../nytt';
import { niva, type Spiller } from '../regler/spiller';
import type { Spill } from '../spill';
import { tegnet } from './tegnet';
import { Lasting } from './start';

export const Velkommen = ({
    s,
    lagret,
    spill,
}: {
    /** Tomt til verden er begynt på. Da kommer målet. */
    s: Spill | null;
    lagret: Spiller | null;
    spill: () => void;
}) => {
    const { del } = useLasting(),
        ny = s?.erNy,
        sp = ny ? null : (s?.sp ?? lagret),
        // Boka til den nye kan åpnes så snart verden er begynt på. De andre venter til landet står.
        klar = !!s && (s.tavle.s.flyr === 'bok' || del >= 1),
        [trykket, settTrykket] = useState(false),
        [nr, settNr] = useState(0),
        maal = s && !ny ? gjoremaal(s)[0] : undefined,
        nytt = NYTT.slice(0, 3)[nr];
    useEffect(() => {
        if (!trykket || !klar) return;
        let borte = false;
        // Knappen må rekke å vise at den er trykket før maskinen får det travelt.
        void tegnet().then(() => !borte && spill());
        return () => {
            borte = true;
        };
    }, [trykket, klar, spill]);
    useEffect(() => {
        const id = setInterval(() => settNr((n) => (n + 1) % Math.min(3, NYTT.length)), 5000);
        return () => clearInterval(id);
    }, []);
    return (
        <div className={`taake-velkommen ${trykket && !klar ? 'venter' : ''}`}>
            <p className="nytt" key={nr}>
                <small>Nytt</small>
                <b>{nytt.tittel}</b>
                <span>{nytt.tekst}</span>
            </p>
            {sp && (
                <div className="meg">
                    <small>
                        {sp.navn}, nivå {niva(sp, 'slaas')}
                    </small>
                    <p>{maal?.tekst}</p>
                </div>
            )}
            <button
                type="button"
                autoFocus
                className={trykket ? 'trykket' : ''}
                aria-busy={trykket}
                onClick={() => settTrykket(true)}
            >
                {trykket ? (klar ? 'Åpner …' : 'Vent litt …') : 'Spill'}
            </button>
            {trykket && !klar && <Lasting />}
        </div>
    );
};
