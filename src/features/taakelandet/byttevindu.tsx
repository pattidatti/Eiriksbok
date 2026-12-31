// Byttet mellom to elever: det du gir, det du får, og sekken din under. Begge ser det samme hele tida.

import { useEffect, useState } from 'react';
import { useSpill } from './brukspill';
import { Tegn } from './drakt/tegn';
import { Ramme } from './ramme';
import { kanByttes, verdt, type Bunke } from './regler/bytte';
import { TING, type Tingen } from './regler/ting';
import { Rute } from './sekkvindu';
import type { Spill } from './spill';

type Felles = { s: Spill; ikon: Record<string, string> };

/** Det en av dere legger fram. Bare din egen side har knapper. */
const Side = ({
    tittel,
    gir,
    penger,
    ja,
    ikon,
    endre,
    tom,
}: {
    tittel: string;
    gir: Bunke[];
    penger: number;
    ja: boolean;
    ikon: Record<string, string>;
    endre?: (t: Tingen, n: number) => void;
    tom: string;
}) => (
    <section className={ja ? 'ja' : ''} aria-label={tittel}>
        <h3>
            {tittel}
            {ja && <em>Godtatt</em>}
        </h3>
        <ul>
            {gir.map(({ t, n }) => (
                <li key={t}>
                    <Rute t={t} ikon={ikon} />
                    <span>
                        <strong>{n}</strong> {TING[t].navn}
                    </span>
                    {endre && !ja && (
                        <>
                            <button
                                type="button"
                                aria-label={`Færre ${TING[t].navn}`}
                                onClick={() => endre(t, -1)}
                            >
                                −
                            </button>
                            <button
                                type="button"
                                aria-label={`Flere ${TING[t].navn}`}
                                onClick={() => endre(t, 1)}
                            >
                                +
                            </button>
                            <button type="button" onClick={() => endre(t, 999)}>
                                Alle
                            </button>
                        </>
                    )}
                </li>
            ))}
            {penger > 0 && (
                <li className="penger">
                    <Tegn n="mynt" />
                    <span>
                        <strong>{penger}</strong> kobber
                    </span>
                </li>
            )}
            {!gir.length && !penger && <li className="tomt">{tom}</li>}
        </ul>
        {(gir.length > 0 || penger > 0) && (
            <p className="verdt">Verdt rundt {verdt(gir, penger)} kobber i byen</p>
        )}
    </section>
);
export const Byttevindu = ({ s, ikon }: Felles) => {
    useSpill(s);
    const b = s.nett?.bytte,
        o = b?.oppe,
        // Lista står stille mens vinduet er åpent, så ingenting hopper under fingeren.
        [har] = useState(() => [
            ...new Set(s.sp.sekk.flatMap((p) => (p && kanByttes(p.t) ? [p.t] : []))),
        ]),
        [, tikk] = useState(0);
    // Et nytt bud må stå litt før du kan godta det.
    useEffect(() => {
        const t = setInterval(() => tikk((n) => n + 1), 500);
        return () => clearInterval(t);
    }, []);
    if (!b || !o) return null;
    const nye = s.sp.sekk.flatMap((p) => (p && kanByttes(p.t) && !har.includes(p.t) ? [p.t] : [])),
        sekken = [...har, ...new Set(nye)],
        { godtatt, venter } = b;
    return (
        <Ramme
            s={s}
            tittel={`Bytt med ${o.navn}`}
            under="Trykk på det du vil gi. Ingenting skifter eier før begge har godtatt."
            bred
            fot={
                <div className="taake-godta">
                    {godtatt ? (
                        <button type="button" onClick={() => b.angre()}>
                            Angre
                        </button>
                    ) : (
                        <button
                            type="button"
                            className="hoved"
                            disabled={!!venter}
                            onClick={() => b.godta()}
                        >
                            Godta byttet
                        </button>
                    )}
                    <span role="status">
                        {godtatt
                            ? `Venter på ${o.navn}`
                            : venter || (o.ditt[2] ? `${o.navn} har godtatt` : '')}
                    </span>
                </div>
            }
        >
            <div className="taake-bytte">
                <Side
                    tittel="Du gir"
                    gir={b.gir}
                    penger={b.penger}
                    ja={godtatt}
                    ikon={ikon}
                    endre={(t, n) => b.leggFram(t, n)}
                    tom="Ingenting ennå"
                />
                <Side
                    tittel="Du får"
                    gir={o.ditt[0]}
                    penger={o.ditt[1]}
                    ja={!!o.ditt[2]}
                    ikon={ikon}
                    tom={`${o.navn} har ikke lagt fram noe ennå`}
                />
            </div>
            {!godtatt && (
                <>
                    <h3>Sekken din</h3>
                    <div className="taake-plasser taake-byttesekk">
                        {sekken.map((t) => {
                            const n = b.igjen(t);
                            return (
                                <button
                                    key={t}
                                    type="button"
                                    className={`taake-rute ${TING[t].slag}`}
                                    disabled={n < 1}
                                    aria-label={`Gi ${TING[t].navn}`}
                                    title={TING[t].navn}
                                    onClick={() => b.leggFram(t, 1)}
                                >
                                    <img src={ikon[t]} alt="" />
                                    <b>{n}</b>
                                </button>
                            );
                        })}
                        {!sekken.length && <p>Du har ingenting i sekken som kan byttes.</p>}
                    </div>
                    <div className="taake-kobber">
                        <span>
                            <Tegn n="mynt" /> Du har {s.sp.penger - b.penger} kobber igjen
                        </span>
                        {[-10, -1, 1, 10, 100].map((n) => (
                            <button
                                key={n}
                                type="button"
                                aria-label={n < 0 ? `Gi ${-n} mindre` : `Gi ${n} mer`}
                                disabled={n < 0 ? !b.penger : s.sp.penger <= b.penger}
                                onClick={() => b.leggPenger(n)}
                            >
                                {n < 0 ? `−${-n}` : `+${n}`}
                            </button>
                        ))}
                    </div>
                </>
            )}
        </Ramme>
    );
};
