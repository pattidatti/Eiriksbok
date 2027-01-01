// Oppdragsboka: et lite vindu med alt du har gjort, det du holder på med, og hvor neste eventyr begynner.
// Hva som står der, regnes ut i regler/logg.ts.

import { useState } from 'react';
import { bildeAv } from './drakt/bildevalg';
import { Provebilde } from './drakt/provebilde';
import { Tegn } from './drakt/tegn';
import { gjoremaal, type Naa } from './maalene';
import { Ramme } from './ramme';
import { fulgt, stortSide, visVei } from './veivalg';
import { GRUPPENAVN, loggen, type Side, type Status, type Steg } from './regler/logg';
import { naaMaal } from './regler/spiller';
import type { Spill } from './spill';

type Felles = { s: Spill; ikon: Record<string, string> };

const FANER: [Status, string, string][] = [
    ['paagaar', 'Pågår', 'Du holder ikke på med noe akkurat nå. Se under «Nye».'],
    ['ny', 'Nye', 'Ingen nye eventyr akkurat nå. Gjør ferdig det du holder på med.'],
    ['ferdig', 'Ferdig', 'Her kommer alt du blir ferdig med.'],
];
/** Boka åpner der du var sist. */
type Valg = { fane: Status; valgt: string | null };
let sist: Valg = { fane: 'paagaar', valgt: null };
const husk = (q: Valg) => (sist = q);

const Bilde = ({ p, ikon }: { p: Side; ikon: Record<string, string> }) => (
    <span className="bilde">
        {bildeAv(ikon, p.ikon) || p.ikon.includes(':') ? (
            <Provebilde ikon={ikon} navn={p.ikon} />
        ) : (
            <Tegn n="flagg" />
        )}
    </span>
);
const Stegliste = ({ steg }: { steg: Steg[] }) => (
    <ol className="steg">
        {steg.map((q, i) => (
            <li key={i} className={q.gjort ? 'gjort' : 'naa'}>
                {q.gjort ? <Tegn n="hake" /> : <i />}
                <div>
                    <span>{q.tekst}</span>
                </div>
                {q.av !== undefined && (
                    <b>
                        {q.har}/{q.av}
                    </b>
                )}
            </li>
        ))}
    </ol>
);
/** Blikkfanget på siden: det ene du skal gjøre nå, og knappen som viser veien dit. */
const Fokus = ({ s, p, live, viser }: { s: Spill; p: Side; live?: Naa; viser: boolean }) => {
    const over = p.steg.find((q) => q.over),
        naa = p.steg.filter((q) => q.naa),
        // Med et navn over (oppdraget hos en mester) er stegene under det du må klare.
        tittel = over?.tekst ?? live?.tekst ?? naa[0]?.tekst,
        om = over ? live?.tekst : (live?.om ?? naa[0]?.om),
        rader = over ? naa.filter((q) => !q.kort) : naa.length > 1 ? naa : ([] as Steg[]),
        av = !over && live && live.av > 1 ? live : !over && naa.length === 1 ? naa[0] : null;
    if (p.status === 'ferdig' || (!tittel && !p.vei)) return null;
    return (
        <div className="fokus">
            {tittel && (
                <>
                    <strong>Gjør dette nå</strong>
                    <span className="stort">
                        {tittel}
                        {av?.av !== undefined && av.av > 1 && (
                            <b>
                                {' '}
                                {av.har}/{av.av}
                            </b>
                        )}
                    </span>
                </>
            )}
            {om && om !== tittel && <small>{om}</small>}
            {rader.length > 0 && <Stegliste steg={rader} />}
            {p.vei &&
                (viser ? (
                    <p className="viser">
                        <Tegn n="naal" /> Pila viser vei hit
                    </p>
                ) : (
                    <button type="button" className="hoved bredt" onClick={() => visVei(s, p)}>
                        Vis vei
                    </button>
                ))}
        </div>
    );
};
const Sida = ({
    s,
    ikon,
    p,
    live,
    viser,
}: Felles & { p: Side; live: Naa | undefined; viser: boolean }) => {
    const gjort = p.steg.filter((q) => q.gjort);
    return (
        <article>
            <div className="hode">
                <Bilde p={p} ikon={ikon} />
                <div>
                    <h3>{p.tittel}</h3>
                    {p.start && (
                        <p>
                            {p.status === 'ny' ? 'Begynner hos: ' : 'Fra: '}
                            {p.start}
                        </p>
                    )}
                </div>
            </div>
            {p.laast && <p className="laast">{p.laast}</p>}
            {p.lonn && (
                <p className="lonn">
                    {p.status === 'ferdig' ? 'Du fikk: ' : 'Du får: '}
                    {p.lonn}
                </p>
            )}
            <Fokus s={s} p={p} live={live} viser={viser} />
            {gjort.length > 0 && (
                <details open={p.status === 'ferdig'}>
                    <summary>Det du har gjort ({gjort.length})</summary>
                    <Stegliste steg={gjort} />
                </details>
            )}
            {p.sagt && (
                <details>
                    <summary>Det som ble sagt</summary>
                    {p.sagt.map(([hvem, tekst], i) => (
                        <p key={i}>
                            <b>{hvem}:</b> {tekst}
                        </p>
                    ))}
                </details>
            )}
        </article>
    );
};

export const Loggvindu = ({ s, ikon }: Felles) => {
    const [valg, settValg] = useState(sist),
        naa = gjoremaal(s),
        sider = loggen(s.sp),
        hit = fulgt(s, sider, naa),
        liste = sider.filter((p) => p.status === valg.fane),
        valgt = liste.find((p) => p.id === valg.valgt),
        // På to sider står det alltid noe på høyre side.
        vist = valgt ?? liste.find((p) => p.id === hit) ?? liste[0],
        velg = (q: Valg) => settValg(husk(q)),
        /** Det spillet ber deg om akkurat nå på denne siden, når det sier mer enn stegene. */
        live = (p: Side) =>
            p.status !== 'paagaar'
                ? undefined
                : naa.find((q) => {
                      const stort = stortSide(q);
                      if (q.hos) return p.id === `mester:${q.hos}`;
                      return stort
                          ? p.id === stort
                          : p.gruppe === 'eventyr' && !!q.om && q.id === naaMaal(s.sp)?.id;
                  });
    return (
        <Ramme
            s={s}
            tittel="Oppdragsboka"
            bred
            faner={FANER.map(([f, navn]) => (
                <button
                    key={f}
                    type="button"
                    className={f === valg.fane ? 'paa' : ''}
                    onClick={() => velg({ fane: f, valgt: null })}
                >
                    {navn} {sider.filter((p) => p.status === f).length}
                </button>
            ))}
        >
            <div className={`taake-logg ${valgt ? 'valgt' : ''}`}>
                <nav>
                    {(Object.keys(GRUPPENAVN) as Side['gruppe'][]).map((g) => {
                        const l = liste.filter((p) => p.gruppe === g);
                        return (
                            l.length > 0 && (
                                <section key={g}>
                                    <h4>{GRUPPENAVN[g]}</h4>
                                    {l.map((p) => (
                                        <button
                                            key={p.id}
                                            type="button"
                                            className={`naken ${p === vist ? 'paa' : ''}`}
                                            onClick={() => velg({ ...valg, valgt: p.id })}
                                        >
                                            <Bilde p={p} ikon={ikon} />
                                            <span>{p.tittel}</span>
                                            {p.id === hit && <Tegn n="naal" />}
                                        </button>
                                    ))}
                                </section>
                            )
                        );
                    })}
                    {!liste.length && (
                        <p className="liten">{FANER.find((q) => q[0] === valg.fane)![2]}</p>
                    )}
                </nav>
                {vist && (
                    <div className="sida" key={vist.id}>
                        <button
                            type="button"
                            className="tilbake"
                            onClick={() => velg({ ...valg, valgt: null })}
                        >
                            <Tegn n="tilbake" /> Alle oppdrag
                        </button>
                        <Sida
                            s={s}
                            ikon={ikon}
                            p={vist}
                            live={live(vist)}
                            viser={vist.id === hit}
                        />
                    </div>
                )}
            </div>
        </Ramme>
    );
};
