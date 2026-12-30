// Rammen rundt alle vinduer. Har vinduet en `hvem`, står den personen bak disken og sier noe.

import { useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useSpill } from './brukspill';
import { useFlytt } from './flytt';
import { folkebilde, hils } from './hilsener';
import { BYRADIUS } from './regler/kart';
import type { Rolle } from './scene/roller';
import type { Spill } from './spill';
import type { Vinduslag } from './stand';

/** De som jobber ved benkene, er bare i byen. Ute i skogen lager du ting alene. */
const BARE_I_BYEN: Rolle[] = ['smed', 'krukkemaker', 'snekker', 'kokk'];
/** Her betaler du eller får betalt, så her ser du hvor mye du har. */
const HANDEL: Rolle[] = ['marked', 'tomt', 'kart', 'kusk'];

export const Ramme = ({
    s,
    id,
    tittel,
    under,
    hvem,
    bred,
    children,
}: {
    s: Spill;
    id: Vinduslag;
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
        fjes = person && !borte,
        { boks, haandtak } = useFlytt(id),
        lag = useSpill(s).vinduer.indexOf(id);
    return (
        <div
            ref={boks}
            className={`taake-vindu ${id} ${bred ? 'bred' : ''} ${fjes ? 'fjes' : ''}`}
            style={{ zIndex: lag + 1 }}
            role="dialog"
            aria-label={tittel}
            // Vinduet du rører ved, legger seg øverst.
            onPointerDownCapture={() => s.tavle.loft(id)}
            // Ellers ville mellomrom trykke på knappen igjen i stedet for å hoppe.
            onClick={(e) => e.detail && (e.target as HTMLElement).closest('button')?.blur()}
        >
            <header {...haandtak}>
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
                <button type="button" className="lukk" aria-label="Lukk" onClick={() => s.lukk(id)}>
                    <X />
                </button>
            </header>
            <div className="taake-innhold">{children}</div>
        </div>
    );
};
