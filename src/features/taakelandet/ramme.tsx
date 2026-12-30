// Rammen rundt alle vinduer. Har vinduet en `hvem`, står den personen bak disken og sier noe.

import { useState, type ReactNode } from 'react';
import { dempet, useVelg } from './brukspill';
import { Tegn } from './drakt/tegn';
import { Tittel } from './drakt/tittel';
import { folkebilde, hils } from './hilsener';
import { BYRADIUS } from './regler/kart';
import type { Mester } from './regler/prover';
import type { Rolle } from './scene/roller';
import type { Spill } from './spill';
import { gevinst } from './stand';

/** De som jobber ved benkene, er bare i byen. Ute i skogen lager du ting alene. */
const BARE_I_BYEN: Rolle[] = ['smed', 'krukkemaker', 'snekker', 'kokk'];
/** Her betaler du eller får betalt, så her ser du hvor mye du har. */
const HANDEL: Rolle[] = ['marked', 'tomt', 'kart', 'kusk', 'stall'];

export const Ramme = ({
    s,
    tittel,
    under,
    hvem,
    sier,
    bred,
    faner,
    fot,
    utbrett,
    children,
}: {
    s: Spill;
    tittel: string;
    under?: string;
    hvem?: Rolle;
    /** Det personen sier. Ellers blir det en vanlig hilsen. */
    sier?: string;
    bred?: boolean;
    /** Bokmerkene øverst. */
    faner?: ReactNode;
    /** Tegningen nederst på sida. Den ruller ikke. */
    fot?: ReactNode;
    /** Innholdet fyller hele sida, og tittelen ligger oppå. */
    utbrett?: boolean;
    children: ReactNode;
}) => {
    const [person] = useState(() =>
            hvem &&
            (!BARE_I_BYEN.includes(hvem) ||
                (Math.hypot(s.jeg.x, s.jeg.z) < BYRADIUS && !s.mestrene.sover(hvem as Mester)))
                ? { hvem, sier: hils(hvem) }
                : null
        ),
        [borte, settBorte] = useState(false),
        [demp] = useState(() => dempet(s)),
        // Fikk du noe stort, toner boka bort så lenge det vises.
        viker = useVelg(s, (q) => gevinst(q.tavle.s)),
        fjes = person && !borte;
    return (
        <div
            className={`taake-bak ${fjes ? 'fjes' : ''} ${viker ? 'viker' : ''}`}
            onPointerDown={(e) => {
                if (e.target !== e.currentTarget) return;
                if (viker) s.tavle.videre();
                else s.vindu(null);
            }}
        >
            <div
                className={`taake-vindu ${bred ? 'bred' : ''} ${faner ? 'medfaner' : ''} ${utbrett ? 'utbrett' : ''}`}
                style={{ '--demp': demp } as React.CSSProperties}
                role="dialog"
                aria-label={tittel}
                onClickCapture={() => s.tavle.trykk()}
            >
                <header>
                    {fjes && (
                        <img
                            className="taake-person"
                            src={folkebilde(person.hvem)}
                            alt=""
                            draggable={false}
                            onError={() => settBorte(true)}
                        />
                    )}
                    <Tittel key={tittel}>{tittel}</Tittel>
                    {person ? (
                        <p className={fjes ? 'taake-sier' : ''}>{sier ?? person.sier}</p>
                    ) : (
                        under && <p>{under}</p>
                    )}
                    {person && HANDEL.includes(person.hvem) && (
                        <p className="taake-pung">
                            <Tegn n="mynt" /> Du har <b>{s.sp.penger}</b> kobber
                        </p>
                    )}
                    {faner && <nav className="taake-faner">{faner}</nav>}
                    <button
                        type="button"
                        className="lukk"
                        aria-label="Lukk"
                        onClick={() => s.vindu(null)}
                    >
                        <Tegn n="lukk" />
                    </button>
                </header>
                <div className="taake-innhold">{children}</div>
                {fot}
            </div>
        </div>
    );
};
