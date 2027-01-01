// Rammen rundt alle vinduer. Har vinduet en `hvem`, står den personen bak disken og sier noe.

import { useContext, useState, type ReactNode } from 'react';
import { dempet, useVelg } from './brukspill';
import { Tegn } from './drakt/tegn';
import { KANTENE, Vinduet, useDra } from './dra';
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
/** Hvor ansiktet er i hvert portrett, fra venstre og ovenfra. */
const ANSIKT: Partial<Record<Rolle, [number, number]>> = {
    falk: [0.58, 0.35],
    kaptein: [0.58, 0.31],
    kart: [0.52, 0.37],
    krukkemaker: [0.51, 0.31],
    smed: [0.49, 0.31],
    stall: [0.58, 0.39],
    vaktsjef: [0.58, 0.61],
    vert: [0.49, 0.24],
    bank: [0.49, 0.33],
    kokk: [0.49, 0.33],
    tomt: [0.48, 0.35],
};
/** Tegnet i hjørnet, når det ikke står noen bak disken. */
const IKON = {
    sekk: 'sekk',
    deg: 'deg',
    sted: 'hammer',
    kart: 'kart',
    meny: 'meny',
    logg: 'bok',
    svartbok: 'svartbok',
} as const;

export const Ramme = ({
    s,
    tittel,
    under,
    hvem,
    sier,
    stille,
    bred,
    faner,
    topp,
    fot,
    utbrett,
    strekkbar,
    children,
}: {
    s: Spill;
    tittel: string;
    under?: string;
    hvem?: Rolle;
    /** Det personen sier. Ellers blir det en vanlig hilsen. */
    sier?: string;
    /** Innholdet viser selv det personen sier, så linja under tittelen står ikke der. */
    stille?: boolean;
    bred?: boolean;
    /** Bokmerkene øverst. */
    faner?: ReactNode;
    /** Det som alltid står øverst på sida, som et søkefelt. Det ruller ikke. */
    topp?: ReactNode;
    /** Tegningen nederst på sida. Den ruller ikke. */
    fot?: ReactNode;
    /** Innholdet fyller hele sida, og tittelen ligger oppå. */
    utbrett?: boolean;
    /** Kan dras større og mindre i kantene. */
    strekkbar?: boolean;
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
        { boks, haandtak, kanten } = useDra(id),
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
                    <span className="taake-portrett">
                        {fjes ? (
                            <img
                                className="taake-person"
                                src={folkebilde(person.hvem)}
                                style={
                                    {
                                        '--x': ANSIKT[person.hvem]?.[0] ?? 0.48,
                                        '--y': ANSIKT[person.hvem]?.[1] ?? 0.37,
                                    } as React.CSSProperties
                                }
                                alt=""
                                draggable={false}
                                onError={() => settBorte(true)}
                            />
                        ) : (
                            <Tegn
                                n={id === 'bytte' || id === 'folk' ? 'folk' : IKON[gruppen(id)]}
                            />
                        )}
                    </span>
                    <h2>{tittel}</h2>
                    <button
                        type="button"
                        className="lukk"
                        aria-label="Lukk"
                        onClick={() => s.lukk(id)}
                    >
                        <Tegn n="lukk" />
                    </button>
                </header>
                {stille ? null : person ? (
                    <p className="taake-sier">{sier ?? person.sier}</p>
                ) : (
                    under && <p className="taake-sier">{under}</p>
                )}
                {topp}
                <div className="taake-innhold">{children}</div>
                {fot}
                {person && HANDEL.includes(person.hvem) && (
                    <p className="taake-pung">
                        <b>{s.sp.penger}</b> <Tegn n="mynt" />
                    </p>
                )}
                {faner && <nav className="taake-faner">{faner}</nav>}
                {strekkbar &&
                    KANTENE.map((k) => (
                        <i key={k} className={`taake-kant ${k}`} aria-hidden {...kanten(k)} />
                    ))}
            </div>
        </div>
    );
};
