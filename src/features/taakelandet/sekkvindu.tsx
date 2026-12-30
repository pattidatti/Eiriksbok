// Sekken, ferdighetene og krukkeboka. De bor i samme vindu, med faner mellom seg.

import { useState, type ReactNode } from 'react';
import { Ferdbilde } from './drakt/ferdbilde';
import { Tegn } from './drakt/tegn';
import { Dukke } from './dukke';
import { lyd } from './lyd';
import { Ramme } from './ramme';
import { Samling } from './samling';
import { LITT, belonninger } from './regler/evner';
import { harFaatt, niva } from './regler/spiller';
import { PAR } from './regler/stoffer';
import {
    FERDIGHET,
    TING,
    xpTil,
    type Ferdighet,
    type Krukke,
    type Sekk,
    type Tingen,
} from './regler/ting';
import type { Spill } from './spill';

type Felles = { s: Spill; ikon: Record<string, string> };

/** Et bilde av en ting. Fargen bak sier om det er en krukke, mat, en vare eller en skatt. */
export const Rute = ({ t, ikon, n }: { t: Tingen; ikon: Record<string, string>; n?: number }) => (
    <span className={`taake-rute ${TING[t].slag}`} data-ting={t}>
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
                data-ting={p?.t}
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
const framgangen = (f: Ferdighet, xp: number, n: number) =>
    Math.max(0, Math.min(1, (xp - xpTil(f, n)) / (xpTil(f, n + 1) - xpTil(f, n))));

export const Oving = ({ s, f, n }: { s: Spill; f: Ferdighet; n: number }) => (
    <i className="oving">
        <b style={{ transform: `scaleX(${framgangen(f, s.sp.xp[f], n)})` }} />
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
const FANER = [
    ['utstyr', 'Utstyr', 'sekk'],
    ['ferdigheter', 'Ferdigheter', 'evner'],
    ['samling', 'Samlingen', 'samling'],
    ['krukkebok', 'Krukkeboka', 'belte'],
] as const;
type Fane = (typeof FANER)[number][0];
/** Deg selv: det du har på deg, det du kan, og det du har funnet. */
export const Degvindu = ({ s, ikon, start }: Felles & { start: Fane }) => {
    const [fane, settFane] = useState(start),
        flate: Record<Fane, ReactNode> = {
            utstyr: <Dukke s={s} ikon={ikon} />,
            samling: <Samling s={s} />,
            ferdigheter: <Ferdigheter s={s} ikon={ikon} />,
            krukkebok: <Krukkebok ikon={ikon} />,
        };
    return (
        <Ramme
            s={s}
            tittel={fane === 'utstyr' ? 'Deg selv' : FANER.find(([f]) => f === fane)![1]}
            bred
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
