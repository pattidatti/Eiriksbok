// Rammen rundt alle vinduer. Har vinduet en `hvem`, står den personen bak disken og sier noe.

import { useContext, useState, type ReactNode } from 'react';
import { dempet, useVelg } from './brukspill';
import { Tegn } from './drakt/tegn';
import { Tittel } from './drakt/tittel';
import { Vinduet, useDra } from './dra';
import { folkebilde, hils } from './hilsener';
import { BYRADIUS } from './regler/kart';
import type { Mester } from './regler/prover';
import type { Rolle } from './scene/roller';
import type { Spill } from './spill';
import { gruppen } from './stand';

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
        id = useContext(Vinduet),
        { boks, haandtak } = useDra(id),
        lag = useVelg(s, (q) => q.tavle.s.vinduer.indexOf(id)),
        fjes = person && !borte;
    return (
        <div className={`taake-bak ${fjes ? 'fjes' : ''}`} style={{ zIndex: lag + 1 }}>
            <div
                ref={boks}
                className={`taake-vindu ${gruppen(id)} ${bred ? 'bred' : ''} ${faner ? 'medfaner' : ''} ${utbrett ? 'utbrett' : ''}`}
                style={{ '--demp': demp } as React.CSSProperties}
                role="dialog"
                aria-label={tittel}
                // Vinduet du rører ved, legger seg øverst.
                onPointerDownCapture={() => s.frem(id)}
                onClickCapture={() => s.tavle.trykk()}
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
                        onClick={() => s.lukk(id)}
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
