// Sekken, ferdighetene og krukkeboka. De bor i samme vindu, med faner mellom seg.

import { useState, type ReactNode } from 'react';
import { Dukke } from './dukke';
import { Ferdigheter, Sokefelt } from './ferdigheter';
import { lyd } from './lyd';
import { Ramme } from './ramme';
import { Samling } from './samling';
import { harFaatt } from './regler/spiller';
import { PAR } from './regler/stoffer';
import { TING, type Krukke, type Sekk, type Tingen } from './regler/ting';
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
        [leter, settLeter] = useState(''),
        flate: Record<Fane, ReactNode> = {
            utstyr: <Dukke s={s} ikon={ikon} />,
            samling: <Samling s={s} />,
            ferdigheter: <Ferdigheter s={s} ikon={ikon} leter={leter} settLeter={settLeter} />,
            krukkebok: <Krukkebok ikon={ikon} />,
        };
    return (
        <Ramme
            s={s}
            tittel={fane === 'utstyr' ? 'Deg selv' : FANER.find(([f]) => f === fane)![1]}
            bred
            topp={fane === 'ferdigheter' && <Sokefelt leter={leter} settLeter={settLeter} />}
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
