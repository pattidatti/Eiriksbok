// Svartboka: alle formlene, også dem du ikke kan ennå, og rutene på linja de skal ligge i.

import { useState } from 'react';
import { Tegn } from './drakt/tegn';
import { lyd } from './lyd';
import { Ramme } from './ramme';
import { niva } from './regler/spiller';
import { OPPSKRIFTER, TING, antall, type Rune } from './regler/ting';
import { FORMLENE, FORMLER, FRIE, kanFormel, leggI, linja, type Formel } from './regler/trolldom';
import type { Spill } from './spill';

type Felles = { s: Spill; ikon: Record<string, string> };

/** Det en rune lages av, med hvor mye du har. */
const Runa = ({ s, ikon, r }: Felles & { r: Rune }) => {
    const op = OPPSKRIFTER.find((o) => o.id === r)!,
        { sekk, bank } = s.sp,
        har = antall(sekk, r);
    return (
        <div className="taake-runa">
            <img src={ikon[r]} alt="" data-ting={r} />
            <div>
                <strong>
                    {TING[r].navn} <b className={har ? '' : 'null'}>{har}</b>
                </strong>
                <span className="av">
                    {op.inn.map(([t, n]) => {
                        const q = antall(sekk, t) + antall(bank, t);
                        return (
                            <i key={t} data-ting={t} className={q >= n ? 'har' : ''}>
                                <img src={ikon[t]} alt={TING[t].navn} />
                                {n}
                            </i>
                        );
                    })}
                </span>
                <small>
                    {op.benk === 'toppstein'
                        ? 'Risses ved steinen på toppen av en klatrevei.'
                        : 'Risses ved en runestein.'}
                    {niva(s.sp, 'trolldom') < op.niva && ` Trolldom nivå ${op.niva}.`}
                </small>
            </div>
        </div>
    );
};
export const Svartbok = ({ s, ikon }: Felles) => {
    const l = linja(s.sp),
        n = niva(s.sp, 'trolldom'),
        [valgt, velg] = useState<Formel>(l.find((f) => f) ?? 'gnist'),
        q = FORMLER[valgt],
        kan = kanFormel(s.sp, valgt),
        legg = (rute: number, f: Formel | null) => {
            leggI(s.sp, rute, f);
            lyd('klikk', 0.7);
            s.tavle.endret();
        };
    return (
        <Ramme
            s={s}
            tittel="Svartboka"
            under={`Trolldom nivå ${n}`}
            bred
            fot={
                <div className="taake-formel">
                    <img
                        className={`stor ${kan ? '' : 'laast'}`}
                        src={ikon[`formel:${valgt}`]}
                        alt=""
                        draggable={kan}
                        onDragStart={(e) => e.dataTransfer.setData('text/plain', valgt)}
                    />
                    <div className="om">
                        <strong>{q.navn}</strong>
                        <p>{q.om}</p>
                        {q.rune ? (
                            <Runa s={s} ikon={ikon} r={q.rune} />
                        ) : (
                            <small>Gratis. Klar igjen etter {q.vent} sekunder.</small>
                        )}
                    </div>
                    <div className="ruter">
                        {kan ? (
                            <>
                                <small>Legg i rute</small>
                                <div>
                                    {Array.from({ length: FRIE }, (_, i) => (
                                        <button
                                            key={i}
                                            type="button"
                                            className={`naken taake-rute formel ${l[i] === valgt ? 'valgt' : ''} ${l[i] ? '' : 'tom'}`}
                                            aria-label={`Legg ${q.navn} i rute ${i + 5}`}
                                            onClick={() => legg(i, l[i] === valgt ? null : valgt)}
                                            onDragOver={(e) => e.preventDefault()}
                                            onDrop={(e) => {
                                                e.preventDefault();
                                                const f = e.dataTransfer.getData(
                                                    'text/plain'
                                                ) as Formel;
                                                if (kanFormel(s.sp, f)) legg(i, f);
                                            }}
                                        >
                                            {l[i] && <img src={ikon[`formel:${l[i]}`]} alt="" />}
                                            <kbd>{i + 5}</kbd>
                                        </button>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <p className="laas">Trolldom nivå {q.niva}</p>
                        )}
                    </div>
                </div>
            }
        >
            <ul className="taake-formler">
                {FORMLENE.map((f) => {
                    const o = FORMLER[f],
                        har = kanFormel(s.sp, f),
                        i = l.indexOf(f);
                    return (
                        <li key={f}>
                            <button
                                type="button"
                                className={`naken ${f === valgt ? 'valgt' : ''} ${har ? '' : 'laast'}`}
                                draggable={har}
                                onDragStart={(e) => e.dataTransfer.setData('text/plain', f)}
                                onClick={() => {
                                    velg(f);
                                    lyd('klikk', 0.5);
                                }}
                                onDoubleClick={() => {
                                    const tom = l.indexOf(null);
                                    if (har && i < 0) legg(tom < 0 ? FRIE - 1 : tom, f);
                                }}
                            >
                                <span className="bilde">
                                    <img src={ikon[`formel:${f}`]} alt="" />
                                    {i >= 0 && <kbd>{i + 5}</kbd>}
                                </span>
                                <strong>{o.navn}</strong>
                                <small>
                                    {!har ? (
                                        `Nivå ${o.niva}`
                                    ) : o.rune ? (
                                        <>
                                            <img src={ikon[o.rune]} alt="" />
                                            {antall(s.sp.sekk, o.rune)}
                                        </>
                                    ) : (
                                        'Gratis'
                                    )}
                                </small>
                            </button>
                        </li>
                    );
                })}
            </ul>
        </Ramme>
    );
};
/** Hvor skal du? Bare basene du har gått til selv. */
export const Veihopp = ({ s, ikon }: Felles) => (
    <Ramme s={s} tittel="Veihopp" under="Silkeruna tar deg til en base du har gått til før.">
        <ul className="taake-varer en rader">
            {s.formler.baser().map((b) => (
                <li key={b.i}>
                    <span className="taake-rute formel">
                        <img src={ikon['formel:veihopp']} alt="" />
                    </span>
                    <div>
                        <strong>{b.navn}</strong>
                        <span>
                            {Math.round(Math.hypot(b.x - s.jeg.x, b.z - s.jeg.z) / 10) * 10} meter
                        </span>
                    </div>
                    <button type="button" className="hoved" onClick={() => s.formler.velgBase(b.i)}>
                        <Tegn n="finn" /> Reis
                    </button>
                </li>
            ))}
        </ul>
    </Ramme>
);
