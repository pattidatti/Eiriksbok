// Sekken, ferdighetene og krukkeboka. De bor i samme vindu, med faner mellom seg.

import { useState, type ReactNode } from 'react';
import { verdien } from './brukspill';
import { Tegning } from './drakt/blekk';
import { Ferdbilde } from './drakt/ferdbilde';
import { Meg } from './drakt/meg';
import { Tegn } from './drakt/tegn';
import { trollstripa } from './drakt/troll';
import { lyd } from './lyd';
import { Ramme } from './ramme';
import { Samling } from './samling';
import { LITT, belonninger } from './regler/evner';
import { harFaatt, niva } from './regler/spiller';
import { PAR } from './regler/stoffer';
import {
    FERDIGHET,
    TING,
    UTSTYRNAVN,
    xpFor,
    type Ferdighet,
    type Krukke,
    type Sekk,
    type Tingen,
    type Utstyr,
} from './regler/ting';
import type { Spill } from './spill';

type Felles = { s: Spill; ikon: Record<string, string> };

/** Et bilde av en ting. Fargen bak sier om det er en krukke, mat, en vare eller en skatt. */
export const Rute = ({ t, ikon, n }: { t: Tingen; ikon: Record<string, string>; n?: number }) => (
    <span className={`taake-rute ${TING[t].slag}`}>
        <img src={ikon[t]} alt={TING[t].navn} />
        {n !== undefined && n > 1 && <b>{n}</b>}
    </span>
);
/** Plassene i en sekk eller en bank. */
export const Plasser = ({
    sekk,
    ikon,
    valgt,
    velg,
}: {
    sekk: Sekk;
    ikon: Record<string, string>;
    valgt?: number;
    velg: (i: number) => void;
}) => (
    <div className="taake-plasser">
        {sekk.map((p, i) => (
            <button
                key={p ? `${i}${p.t}` : i}
                type="button"
                className={`taake-rute ${p ? TING[p.t].slag : 'tom'} ${valgt === i ? 'valgt' : ''}`}
                disabled={!p}
                title={p ? TING[p.t].navn : undefined}
                onClick={() => velg(i)}
            >
                {p && (
                    <>
                        <img src={ikon[p.t]} alt={TING[p.t].navn} />
                        {p.n > 1 && <b>{p.n}</b>}
                    </>
                )}
            </button>
        ))}
    </div>
);
const FERDIGHETER = Object.keys(FERDIGHET) as Ferdighet[];
const framgangen = (xp: number, n: number) =>
    Math.max(0, Math.min(1, (xp - xpFor(n)) / (xpFor(n + 1) - xpFor(n))));

export const Oving = ({ s, f, n }: { s: Spill; f: Ferdighet; n: number }) => (
    <i className="oving">
        <b style={{ transform: `scaleX(${framgangen(s.sp.xp[f], n)})` }} />
    </i>
);
/** En tegning for hver ferdighet. Hvert nivå har tegnet noe nytt. Trykk, så ser du hva den gir. */
const Ferdigheter = ({ s, ikon }: Felles) => {
    const [valgt, settValgt] = useState<Ferdighet | null>(null),
        velg = (f: Ferdighet | null) => {
            settValgt(f);
            lyd('klikk');
        },
        sp = s.sp;
    if (valgt) {
        const n = niva(sp, valgt);
        return (
            <div className="taake-to taake-stige">
                <div>
                    <button type="button" onClick={() => velg(null)}>
                        <Tegn n="tilbake" />
                        Alle ferdigheter
                    </button>
                    <div className="bilde">
                        <Ferdbilde f={valgt} n={n} />
                    </div>
                    <h3>
                        {FERDIGHET[valgt]} <em>{n}</em>
                    </h3>
                    <Oving s={s} f={valgt} n={n} />
                    <p>Når du øver: {LITT[valgt].toLowerCase()}.</p>
                </div>
                <ul>
                    {belonninger(valgt).map((b, i) => (
                        <li key={i} className={b.niva <= n ? 'har' : ''}>
                            <em>{b.niva}</em>
                            <img src={ikon[b.ikon]} alt="" />
                            <div>
                                <strong>{b.navn}</strong>
                                <span>{b.om}</span>
                            </div>
                            <Tegn n={b.niva <= n ? 'hake' : 'laas'} />
                        </li>
                    ))}
                </ul>
            </div>
        );
    }
    return (
        <ul className="taake-plater">
            {FERDIGHETER.map((f) => {
                const n = niva(sp, f),
                    neste = belonninger(f).find((q) => q.niva > n);
                return (
                    <li key={f}>
                        <button type="button" className="naken" onClick={() => velg(f)}>
                            <Ferdbilde f={f} n={n} />
                            <span className="navn">
                                <strong>{FERDIGHET[f]}</strong>
                                <em>{n}</em>
                            </span>
                            <Oving s={s} f={f} n={n} />
                            <small>{neste ? `${neste.niva}: ${neste.navn}` : LITT[f]}</small>
                        </button>
                    </li>
                );
            })}
            <li className="hint">Trykk på en tegning, så ser du hva du kan lære.</li>
        </ul>
    );
};
const KRUKKENE: Krukke[] = ['ild', 'olje', 'is', 'aate', 'royk', 'tau'];
const Krukkebok = ({ ikon }: Omit<Felles, 's'>) => {
    const [a, settA] = useState<Krukke>('ild');
    return (
        <>
            <div className="taake-krukkevalg">
                {KRUKKENE.map((k) => (
                    <button
                        key={k}
                        type="button"
                        className={a === k ? 'paa' : ''}
                        onClick={() => settA(k)}
                    >
                        <img src={ikon[k]} alt="" />
                        {TING[k].navn}
                    </button>
                ))}
            </div>
            <p className="ingress">{TING[a].om} Alt virker på alt. Også på deg.</p>
            <ul className="taake-par">
                {PAR.filter(([x, y]) => x === a || y === a).map(([x, y, t]) => (
                    <li key={x + y}>
                        <img src={ikon[x === a ? y : x]} alt="" />
                        <div>
                            <strong>+ {TING[x === a ? y : x].navn.toLowerCase()}</strong>
                            <span>{t}</span>
                        </div>
                    </li>
                ))}
            </ul>
        </>
    );
};
const UTSTYR: (keyof Utstyr)[] = ['vaapen', 'skjold', 'hjelm', 'klaer', 'oks', 'hakke', 'sekk'];
const Innholdet = ({ s, ikon }: Felles) => {
    const [valgt, velg] = useState(-1),
        sp = s.sp,
        p = sp.sekk[valgt] ?? null;
    return (
        <div className="taake-to sekken">
            <div className="taake-meg">
                <Meg s={s} />
                <ul className="taake-utstyr">
                    {UTSTYR.filter((k) => sp.utstyr[k] || k === 'klaer').map((k) => (
                        <li key={k}>
                            <span className="taake-rute">
                                <img src={ikon[`${k}${sp.utstyr[k]}`]} alt="" />
                            </span>
                            <div>
                                <strong>{UTSTYRNAVN(k, sp.utstyr[k])}</strong>
                                <span>{verdien(sp.utstyr, k, niva(sp, 'slaas'))}</span>
                            </div>
                        </li>
                    ))}
                    <li className="liten">Dette mister du aldri.</li>
                </ul>
            </div>
            <div>
                <Plasser sekk={sp.sekk} ikon={ikon} valgt={valgt} velg={velg} />
                <div className="taake-valgt">
                    {p ? (
                        <>
                            <strong>{TING[p.t].navn}</strong>
                            <p>{TING[p.t].om}</p>
                            <div className="rad">
                                {TING[p.t].slag === 'mat' && (
                                    <button
                                        type="button"
                                        className="hoved"
                                        onClick={() => s.spis(p.t)}
                                    >
                                        Spis
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => {
                                        s.leggFra(valgt);
                                        velg(-1);
                                    }}
                                >
                                    Legg fra deg
                                </button>
                            </div>
                        </>
                    ) : (
                        <p>
                            {s.sp.sekk.some(Boolean)
                                ? 'Trykk på en ting.'
                                : 'Tom. Den blir fort for liten.'}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};
const FANER = [
    ['sekk', 'Sekken', 'sekk'],
    ['samling', 'Samlingen', 'samling'],
    ['ferdigheter', 'Ferdigheter', 'evner'],
    ['krukkebok', 'Krukkeboka', 'belte'],
] as const;
type Fane = (typeof FANER)[number][0];
export const Sekkvindu = ({ s, ikon, start }: Felles & { start: Fane }) => {
    const [fane, settFane] = useState(start),
        flate: Record<Fane, ReactNode> = {
            sekk: <Innholdet s={s} ikon={ikon} />,
            samling: <Samling s={s} />,
            ferdigheter: <Ferdigheter s={s} ikon={ikon} />,
            krukkebok: <Krukkebok ikon={ikon} />,
        };
    return (
        <Ramme
            s={s}
            tittel={
                fane === 'sekk' && !s.sp.utstyr.sekk
                    ? 'Lommene'
                    : FANER.find(([f]) => f === fane)![1]
            }
            bred
            fot={
                fane === 'sekk' && (
                    <Tegning className="taake-stripe" tegn={trollstripa} navn="stripe" />
                )
            }
            faner={
                <>
                    {FANER.filter(([, , d]) => harFaatt(s.sp, d)).map(([f, navn]) => (
                        <button
                            key={f}
                            type="button"
                            className={fane === f ? 'paa' : ''}
                            onClick={() => {
                                settFane(f);
                                lyd('klikk');
                            }}
                        >
                            {navn}
                            {f === 'samling' && s.skatter.nye > 0 && <i>{s.skatter.nye}</i>}
                        </button>
                    ))}
                </>
            }
        >
            {flate[fane]}
        </Ramme>
    );
};
