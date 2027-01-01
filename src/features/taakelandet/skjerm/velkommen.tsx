// Startskjermen til den som har spilt før: figuren din, målet ditt og det som er nytt, mens
// verden bygges bak. «Spill» står der med en gang, og fylles mens landet blir til.

import { useEffect, useState } from 'react';
import { Meg } from '../drakt/meg';
import { useLasting } from '../lasting';
import { gjoremaal } from '../maalene';
import { NYTT } from '../nytt';
import { niva, type Spiller } from '../regler/spiller';
import type { Spill } from '../spill';

export const Velkommen = ({
    s,
    sp,
    spill,
}: {
    /** Tomt til verden er begynt på. Da kommer figuren og målet. */
    s: Spill | null;
    sp: Spiller;
    spill: () => void;
}) => {
    const { mot, del, hva } = useLasting(),
        [trykket, settTrykket] = useState(false),
        klar = del >= 1,
        maal = s ? gjoremaal(s)[0] : undefined;
    useEffect(() => {
        if (trykket && klar) spill();
    }, [trykket, klar, spill]);
    return (
        <div className="taake-velkommen">
            <section className="meg">
                {s ? <Meg s={s} /> : <figure />}
                <h2>{sp.navn}</h2>
                <p>
                    Nivå <b>{niva(sp, 'slaas')}</b> · Klatring <b>{niva(sp, 'klatre')}</b>
                </p>
            </section>
            <section className="maalet">
                <h3>Målet ditt</h3>
                <p className="maal">{maal?.tekst ?? '…'}</p>
            </section>
            <section className="nytt">
                <h3>Nytt i Eventyrmarka</h3>
                <ul>
                    {NYTT.slice(0, 3).map((n) => (
                        <li key={n.tittel}>
                            <b>{n.tittel}</b>
                            <span>{n.tekst}</span>
                        </li>
                    ))}
                </ul>
            </section>
            <button
                type="button"
                autoFocus
                className={klar ? '' : 'bygges'}
                aria-busy={trykket && !klar}
                onClick={() => settTrykket(true)}
            >
                <i style={{ transform: `scaleX(${mot})` }} />
                <span>{trykket && !klar ? `${hva} …` : 'Spill'}</span>
            </button>
        </div>
    );
};
