// Handelshallen i markedshuset i Byen: kjøp det andre elever har lagt ut, og legg ut ditt eget.

import { useEffect, useState, type ReactNode } from 'react';
import { lyd } from './lyd';
import { kanByttes } from './regler/bytte';
import { MAKSBUD, MAKSPRIS, etterAvgift, hvaKoster, type Budslag } from './regler/hallen';
import { TING, antall, type Tingen } from './regler/ting';
import type { Vistbud } from './nett/pakker';
import { Rute } from './sekkvindu';
import type { Spill } from './spill';

type Felles = { s: Spill; ikon: Record<string, string> };
type Side = 'kjop' | 'selg' | 'mine';
const somBud = ([id, slag, t, n, pris]: Vistbud) => ({ id, slag, t, n, pris });
const ALLE = (Object.keys(TING) as Tingen[]).filter(kanByttes);

/** Et tall du endrer med knapper. Tallet står i midten. */
const Teller = ({
    navn,
    n,
    min = 1,
    maks,
    steg,
    sett,
}: {
    navn: string;
    n: number;
    min?: number;
    maks: number;
    steg: number[];
    sett: (n: number) => void;
}) => {
    const knapp = (d: number) => (
        <button
            key={d}
            type="button"
            aria-label={`${navn}: ${Math.abs(d)} ${d < 0 ? 'mindre' : 'mer'}`}
            disabled={d < 0 ? n <= min : n >= maks}
            onClick={() => {
                sett(Math.max(min, Math.min(maks, n + d)));
                lyd('klikk');
            }}
        >
            {d < 0 ? `−${-d}` : `+${d}`}
        </button>
    );
    return (
        <div className="taake-teller">
            <span>{navn}</span>
            {[...steg].reverse().map((d) => knapp(-d))}
            <b>{n}</b>
            {steg.map(knapp)}
        </div>
    );
};
/** Hentes i hallen og i alle banker. */
export const Hallkasse = ({ s }: { s: Spill }) => {
    const h = s.nett?.hall,
        { varer, penger } = h?.kasse ?? { varer: [], penger: 0 };
    useEffect(() => {
        s.nett?.hall.spor();
    }, [s]);
    if (!h || !s.nett?.oppe || (!varer.length && !penger)) return null;
    return (
        <div className="taake-hallkasse">
            <span>
                <strong>Fra Handelshallen:</strong>{' '}
                {[
                    ...varer.map((p) => `${p.n} ${TING[p.t].navn.toLowerCase()}`),
                    ...(penger ? [`${penger} kobber`] : []),
                ].join(', ')}
            </span>
            <button type="button" className="hoved" disabled={h.opptatt} onClick={() => h.hent()}>
                Hent
            </button>
        </div>
    );
};
/** Det du holder på å kjøpe eller selge. `naa` er mot det som alt ligger ute, ellers blir det liggende. */
const Handel = ({
    s,
    ikon,
    slag,
    t,
    bud,
    lukk,
}: Felles & { slag: Budslag; t: Tingen; bud: ReturnType<typeof somBud>[]; lukk: () => void }) => {
    const h = s.nett!.hall,
        finnes = hvaKoster(bud, slag, t, 1e9).n,
        [n, settN] = useState(1),
        [legg, settLegg] = useState(!finnes),
        [pris, settPris] = useState(() => {
            const beste = hvaKoster(bud, slag, t, 1).tak;
            // Midt mellom det Solveig gir og det hun tar. Da tjener både den som selger og den som kjøper.
            return beste || Math.round((s.pris(t) + s.kjopspris(t)) / 2);
        }),
        har = antall(s.sp.sekk, t),
        naa = !legg && finnes > 0,
        maks = Math.max(
            1,
            Math.min(TING[t].stabel * 20, slag === 'selg' ? har : 1e9, naa ? finnes : 1e9)
        ),
        antallet = Math.min(n, maks),
        q = hvaKoster(bud, slag, t, antallet),
        sum = naa ? q.kobber : antallet * pris,
        raad = slag === 'selg' ? har >= antallet : s.sp.penger >= sum,
        /** Tjeneren tar det beste først, så du betaler aldri mer enn det som står på knappen. */
        laaser = naa && slag === 'kjop' ? antallet * q.tak : sum,
        raadTilLaas = slag === 'selg' || s.sp.penger >= laaser,
        fullt = !naa && h.bud!.filter((b) => b[5]).length >= MAKSBUD;
    let knapp: string;
    if (slag === 'kjop')
        knapp = naa ? `Kjøp ${antallet} for ${sum} kobber` : `Legg ut ønsket for ${sum} kobber`;
    else knapp = naa ? `Selg ${antallet} for ${sum} kobber` : `Legg ut for ${sum} kobber`;
    return (
        <div className="taake-hallhandel">
            <div className="tingen">
                <Rute t={t} ikon={ikon} />
                <span>
                    <strong>{TING[t].navn}</strong>
                    <small>
                        Du har {har}. Solveig {slag === 'selg' ? 'gir' : 'tar'}{' '}
                        {slag === 'selg' ? s.pris(t) : s.kjopspris(t)} kobber.
                    </small>
                </span>
                <button type="button" onClick={lukk}>
                    Tilbake
                </button>
            </div>
            {finnes > 0 && (
                <div className="taake-hallvalg">
                    <button
                        type="button"
                        className={naa ? 'paa' : ''}
                        onClick={() => settLegg(false)}
                    >
                        {slag === 'kjop' ? 'Kjøp nå' : 'Selg nå'}
                    </button>
                    <button
                        type="button"
                        className={naa ? '' : 'paa'}
                        onClick={() => settLegg(true)}
                    >
                        Sett din egen pris
                    </button>
                </div>
            )}
            <Teller navn="Antall" n={antallet} maks={maks} steg={[1, 10]} sett={settN} />
            {!naa && (
                <Teller
                    navn="Kobber for hver"
                    n={pris}
                    maks={MAKSPRIS}
                    steg={[1, 10]}
                    sett={settPris}
                />
            )}
            <button
                type="button"
                className="hoved bredt"
                disabled={!raad || !raadTilLaas || fullt || h.opptatt}
                onClick={() => {
                    h.leggUt(slag, t, antallet, naa ? q.tak : pris, naa);
                    lukk();
                }}
            >
                {knapp}
            </button>
            <p className="fot">
                {fullt
                    ? `Du kan ha ${MAKSBUD} ting ute på en gang. Ta ned noe først.`
                    : !raad || !raadTilLaas
                      ? slag === 'kjop'
                          ? `Du trenger ${laaser} kobber.`
                          : 'Du har ikke nok.'
                      : naa
                        ? 'Du får det med en gang.'
                        : slag === 'selg'
                          ? `Når noen kjøper alt, får du ${etterAvgift(sum)} kobber. Det virker også når du er logget av.`
                          : 'Pengene legges av til noen selger. Du kan ta dem tilbake når du vil.'}
            </p>
        </div>
    );
};
export const Hallen = ({ s, ikon }: Felles) => {
    const h = s.nett?.hall,
        oppe = !!s.nett?.oppe,
        [side, settSide] = useState<Side>('kjop'),
        [valgt, velg] = useState<{ slag: Budslag; t: Tingen } | null>(null),
        [onsker, settOnsker] = useState(false);
    useEffect(() => {
        if (!oppe) return;
        const spor = () => s.nett?.hall.spor();
        spor();
        const t = setInterval(spor, 8000);
        return () => clearInterval(t);
    }, [s, oppe]);
    if (!h || !oppe)
        return <p>Handelshallen er stengt når du spiller alene. Den åpner når du får kontakt.</p>;
    if (!h.bud) return <p>Ser etter hva som ligger ute …</p>;
    const andres = h.bud.filter((b) => !b[5]).map(somBud),
        mine = h.bud.filter((b) => b[5]).map(somBud),
        /** Alle ting av ett slag, med den beste prisen for deg. */
        rader = (slag: Budslag) =>
            [...new Set(andres.filter((b) => b.slag !== slag).map((b) => b.t))]
                .map((t) => ({
                    t,
                    n: hvaKoster(andres, slag, t, 1e9).n,
                    pris: hvaKoster(andres, slag, t, 1).tak,
                }))
                .sort((a, b) => TING[a.t].navn.localeCompare(TING[b.t].navn, 'nb')),
        iSekken = [...new Set(s.sp.sekk.flatMap((p) => (p && kanByttes(p.t) ? [p.t] : [])))],
        rad = (t: Tingen, under: ReactNode, tekst: string, gjor: () => void) => (
            <li key={t}>
                <Rute t={t} ikon={ikon} />
                <div>
                    <strong>{TING[t].navn}</strong>
                    <span>{under}</span>
                </div>
                <button type="button" onClick={gjor}>
                    {tekst}
                </button>
            </li>
        );
    if (valgt)
        return (
            <Handel
                key={valgt.slag + valgt.t}
                s={s}
                ikon={ikon}
                {...valgt}
                bud={andres}
                lukk={() => velg(null)}
            />
        );
    const kjop = rader('kjop'),
        vilHa = new Map(rader('selg').map((q) => [q.t, q]));
    return (
        <>
            <Hallkasse s={s} />
            <nav className="taake-hallvalg">
                {(
                    [
                        ['kjop', 'Kjøp'],
                        ['selg', 'Selg'],
                        ['mine', `Mine (${mine.length})`],
                    ] as const
                ).map(([k, navn]) => (
                    <button
                        key={k}
                        type="button"
                        className={side === k ? 'paa' : ''}
                        onClick={() => {
                            settSide(k);
                            settOnsker(false);
                            lyd('klikk');
                        }}
                    >
                        {navn}
                    </button>
                ))}
            </nav>
            {side === 'kjop' && !onsker && (
                <>
                    <ul className="taake-varer en hall">
                        {kjop.map(({ t, n, pris }) =>
                            rad(t, `Fra ${pris} kobber · ${n} til salgs`, 'Kjøp', () =>
                                velg({ slag: 'kjop', t })
                            )
                        )}
                        {!kjop.length && (
                            <li className="tomt">Ingen har lagt ut noe ennå. Bli den første!</li>
                        )}
                    </ul>
                    <button
                        type="button"
                        className="bredt"
                        disabled={mine.length >= MAKSBUD}
                        onClick={() => settOnsker(true)}
                    >
                        Ønsk deg noe annet
                    </button>
                </>
            )}
            {side === 'kjop' && onsker && (
                <>
                    <h3>Hva vil du ha?</h3>
                    <div className="taake-plasser">
                        {ALLE.map((t) => (
                            <button
                                key={t}
                                type="button"
                                className={`taake-rute ${TING[t].slag}`}
                                title={TING[t].navn}
                                aria-label={TING[t].navn}
                                onClick={() => velg({ slag: 'kjop', t })}
                            >
                                <img src={ikon[t]} alt="" />
                            </button>
                        ))}
                    </div>
                </>
            )}
            {side === 'selg' && (
                <ul className="taake-varer en hall">
                    {iSekken.map((t) => {
                        const q = vilHa.get(t);
                        return rad(
                            t,
                            q ? `Noen gir ${q.pris} kobber` : `Du har ${antall(s.sp.sekk, t)}`,
                            'Selg',
                            () => velg({ slag: 'selg', t })
                        );
                    })}
                    {!iSekken.length && (
                        <li className="tomt">Du har ingenting i sekken som kan selges her.</li>
                    )}
                </ul>
            )}
            {side === 'mine' && (
                <ul className="taake-varer en hall">
                    {mine.map((b) => (
                        <li key={b.id}>
                            <Rute t={b.t} ikon={ikon} />
                            <div>
                                <strong>
                                    {b.n} {TING[b.t].navn}
                                </strong>
                                <span>
                                    {b.slag === 'selg' ? 'Til salgs' : 'Du ønsker'} · {b.pris}{' '}
                                    kobber for hver
                                </span>
                            </div>
                            <button type="button" onClick={() => h.slett(b.id)}>
                                Ta ned
                            </button>
                        </li>
                    ))}
                    {!mine.length && <li className="tomt">Du har ikke lagt ut noe.</li>}
                </ul>
            )}
        </>
    );
};
