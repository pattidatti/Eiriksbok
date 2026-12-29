// Rammen rundt alle vinduer. Har vinduet en `hvem`, står den personen bak disken og sier noe.

import { useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { folkebilde, hils } from './hilsener';
import { BYRADIUS } from './regler/kart';
import type { Rolle } from './scene/roller';
import type { Spill } from './spill';

/** De som jobber ved benkene, er bare i byen. Ute i skogen lager du ting alene. */
const BARE_I_BYEN: Rolle[] = ['smed', 'krukkemaker', 'snekker', 'kokk'];
/** Her betaler du eller får betalt, så her ser du hvor mye du har. */
const HANDEL: Rolle[] = ['marked', 'tomt', 'kart', 'kusk'];

export const Ramme = ({
    s,
    tittel,
    under,
    hvem,
    bred,
    children,
}: {
    s: Spill;
    tittel: string;
    under?: string;
    hvem?: Rolle;
    bred?: boolean;
    children: ReactNode;
}) => {
    const [person] = useState(() =>
            hvem && (!BARE_I_BYEN.includes(hvem) || Math.hypot(s.jeg.x, s.jeg.z) < BYRADIUS)
                ? { hvem, sier: hils(hvem) }
                : null
        ),
        [borte, settBorte] = useState(false),
        fjes = person && !borte;
    return (
        <div
            className={`taake-bak ${fjes ? 'fjes' : ''}`}
            onPointerDown={(e) => e.target === e.currentTarget && s.vindu(null)}
        >
            <div className={`taake-vindu ${bred ? 'bred' : ''}`} role="dialog" aria-label={tittel}>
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
                    <h2>{tittel}</h2>
                    {person ? (
                        <p className={fjes ? 'taake-sier' : ''}>{person.sier}</p>
                    ) : (
                        under && <p>{under}</p>
                    )}
                    {person && HANDEL.includes(person.hvem) && (
                        <p className="taake-pung">
                            <i /> Du har <b>{s.sp.penger}</b> kobber
                        </p>
                    )}
                    <button
                        type="button"
                        className="lukk"
                        aria-label="Lukk"
                        onClick={() => s.vindu(null)}
                    >
                        <X />
                    </button>
                </header>
                {fjes ? <div className="taake-innhold">{children}</div> : children}
            </div>
        </div>
    );
};
