// Sekken, ferdighetene og krukkeboka. De bor i samme vindu, med faner mellom seg.

import { useState, type ReactNode } from 'react';
import { FERDIKON } from './brukspill';
import { Tegn } from './drakt/tegn';
import { lyd } from './lyd';
import { Ramme } from './ramme';
import { LITT, belonninger } from './regler/evner';
import { niva } from './regler/spiller';
import { PAR } from './regler/stoffer';
import {
    FERDIGHET,
    KLAER,
    TING,
    UTSTYRNAVN,
    skadeAv,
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
                style={{ '--nr': i } as React.CSSProperties}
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

/** Åkleet ditt. Hver ferdighet er ei stripe, og hvert nivå er ei rose. Trykk, så ser du hva den gir. */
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
            <div className="taake-stige">
                <div className="topp">
                    <button type="button" onClick={() => velg(null)}>
                        <Tegn n="tilbake" />
                        Tilbake
                    </button>
                    <h3>
                        <img src={ikon[FERDIKON[valgt]]} alt="" />
                        {FERDIGHET[valgt]} {n}
                    </h3>
                    <p>Hvert nivå: {LITT[valgt].toLowerCase()}.</p>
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
        <div>
            <ul className="taake-ferdigheter">
                {FERDIGHETER.map((f) => {
                    const n = niva(sp, f),
                        neste = belonninger(f).find((q) => q.niva > n);
                    return (
                        <li key={f}>
                            <button
                                type="button"
                                className="taake-ferdigheter-rad"
                                onClick={() => velg(f)}
                            >
                                <span className="navn">
                                    <img src={ikon[FERDIKON[f]]} alt="" />
                                    <strong>{FERDIGHET[f]}</strong>
                                    <span>{neste ? `${neste.niva}: ${neste.navn}` : LITT[f]}</span>
                                    <em>{n}</em>
                                </span>
                                <i style={{ transform: `scaleX(${framgangen(sp.xp[f], n)})` }} />
                            </button>
                        </li>
                    );
                })}
            </ul>
        </div>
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
const vern = (u: Utstyr, k: keyof Utstyr, slaas: number) =>
    k === 'vaapen'
        ? `Gjør rundt ${Math.round(skadeAv(u.vaapen, slaas))} skade`
        : k === 'klaer'
          ? KLAER[u.klaer].vern
              ? `Stopper ${Math.round(KLAER[u.klaer].vern * 100)} av 100 skade`
              : 'Varm, men stopper ingenting'
          : ['Treg', 'Halvannen gang så rask', 'Over dobbelt så rask'][u[k]];
const Innholdet = ({ s, ikon }: Felles) => {
    const [valgt, velg] = useState(-1),
        sp = s.sp,
        p = sp.sekk[valgt] ?? null;
    return (
        <div className="taake-to">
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
                            Trykk på en ting for å se hva den er. Sekken har {sp.sekk.length}{' '}
                            plasser, så velg det som er verdt å bære.
                        </p>
                    )}
                </div>
            </div>
            <div>
                <ul className="taake-utstyr">
                    {(['vaapen', 'oks', 'hakke', 'klaer'] as (keyof Utstyr)[]).map((k) => (
                        <li key={k}>
                            <span className="taake-rute">
                                <img src={ikon[`${k}${sp.utstyr[k]}`]} alt="" />
                            </span>
                            <div>
                                <strong>{UTSTYRNAVN(k, sp.utstyr[k])}</strong>
                                <span>{vern(sp.utstyr, k, niva(sp, 'slaas'))}</span>
                            </div>
                        </li>
                    ))}
                    <li className="liten">Utstyret mister du aldri. Bare sekken.</li>
                </ul>
                <div className="taake-rosemaling" />
            </div>
        </div>
    );
};
const FANER = [
    ['sekk', 'Sekken'],
    ['ferdigheter', 'Ferdigheter'],
    ['krukkebok', 'Krukkeboka'],
] as const;
type Fane = (typeof FANER)[number][0];
export const Sekkvindu = ({ s, ikon, start }: Felles & { start: Fane }) => {
    const [fane, settFane] = useState(start),
        flate: Record<Fane, ReactNode> = {
            sekk: <Innholdet s={s} ikon={ikon} />,
            ferdigheter: <Ferdigheter s={s} ikon={ikon} />,
            krukkebok: <Krukkebok ikon={ikon} />,
        };
    return (
        <Ramme
            s={s}
            tittel={FANER.find(([f]) => f === fane)![1]}
            bred
            faner={
                <>
                    {FANER.map(([f, navn]) => (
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
                        </button>
                    ))}
                    <button type="button" onClick={() => s.vindu('speil')}>
                        Hår og klær
                    </button>
                </>
            }
        >
            {flate[fane]}
        </Ramme>
    );
};
