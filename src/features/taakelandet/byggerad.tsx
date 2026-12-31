// Lista med byggeklosser og møbler nederst på skjermen mens du bygger.

import { useEffect, useRef, useState } from 'react';
import { erKloss, type Valg } from './bygging';
import { useSpill } from './brukspill';
import { Tegn } from './drakt/tegn';
import { KLOSS, KLOSSER } from './regler/klosser';
import { BYGG, BYGGTING } from './regler/teig';
import type { Spill } from './spill';

type Ting = Exclude<Valg, 'riv'>;
const FANER: [string, string, (s: Spill) => Ting[]][] = [
    ['Tre', 'kloss:vegg', () => KLOSSER.filter((k) => !KLOSS[k].stein)],
    ['Stein', 'kloss:steinvegg', () => KLOSSER.filter((k) => KLOSS[k].stein)],
    ...(['Møbler', 'Benker', 'Ute'] as const).map(
        (g) =>
            [
                g,
                { Møbler: 'bygg:seng', Benker: 'bygg:arbeidsbenk', Ute: 'bygg:lykt' }[g],
                (s: Spill) =>
                    BYGGTING.filter(
                        (k) =>
                            BYGG[k].gruppe === g && (!BYGG[k].krever || s.sp.gjort[BYGG[k].krever!])
                    ),
            ] as [string, string, (s: Spill) => Ting[]]
    ),
];
export const Byggerad = ({
    s,
    ikon,
    beroring,
}: {
    s: Spill;
    ikon: Record<string, string>;
    beroring: boolean;
}) => {
    const t = useSpill(s),
        v = t.bygger!,
        b = s.bygging,
        [fane, settFane] = useState(() =>
            Math.max(
                0,
                FANER.findIndex(([, , l]) => v !== 'riv' && l(s).includes(v as Ting))
            )
        ),
        rad = useRef<HTMLDivElement>(null),
        liste = FANER[fane][2](s),
        vare = v === 'riv' ? null : b.vare(v);
    // Tallene og piltastene bytter kloss, så musa kan bli i verden.
    useEffect(() => {
        rad.current
            ?.querySelector('.valgt')
            ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }, [v]);
    return (
        <div className="taake-byggerad">
            {b.neste && (
                <p className="mangler">
                    <Tegn n="naal" /> {b.neste}
                </p>
            )}
            <div className="topp">
                {FANER.map(([navn, bilde], i) => (
                    <button
                        key={navn}
                        type="button"
                        data-navn={navn}
                        data-mus
                        aria-label={navn}
                        className={i === fane && v !== 'riv' ? 'paa' : ''}
                        onClick={() => {
                            settFane(i);
                            b.velg(FANER[i][2](s).find((k) => !b.laast(k)) ?? FANER[i][2](s)[0]);
                        }}
                    >
                        <img src={ikon[bilde]} alt="" />
                    </button>
                ))}
                <button
                    type="button"
                    data-navn="Ta bort"
                    data-mus
                    aria-label="Ta bort"
                    className={`riv ${v === 'riv' ? 'paa' : ''}`}
                    onClick={() => b.velg(v === 'riv' ? liste[0] : 'riv')}
                >
                    <Tegn n="riv" />
                </button>
                <strong>{vare?.navn ?? 'Ta bort'}</strong>
                {!beroring && (
                    <>
                        <button
                            type="button"
                            data-navn="Vri"
                            data-mus
                            onClick={() => s.trykk('vri')}
                        >
                            <kbd>R</kbd>
                            <Tegn n="vri" />
                        </button>
                        <button
                            type="button"
                            data-navn="Angre"
                            data-mus
                            onClick={() => s.trykk('angre')}
                        >
                            <kbd>Z</kbd>
                            <Tegn n="angre" />
                        </button>
                    </>
                )}
                <button
                    type="button"
                    className="ferdig"
                    aria-label="Ferdig"
                    onClick={() => b.slutt()}
                >
                    {!beroring && <kbd>B</kbd>}
                    <Tegn n="hake" />
                </button>
            </div>
            <div className="rad" ref={rad}>
                {liste.map((k) => {
                    const q = b.vare(k),
                        laast = b.laast(k);
                    return (
                        <button
                            key={k}
                            type="button"
                            data-navn={q.navn}
                            className={`${k === v ? 'valgt' : ''} ${laast ? 'laast' : ''}`}
                            onClick={() => b.velg(k)}
                        >
                            <img src={ikon[erKloss(k) ? `kloss:${k}` : `bygg:${k}`]} alt={q.navn} />
                            {laast ? (
                                <span className="laas">
                                    <Tegn n="laas" /> {laast}
                                </span>
                            ) : (
                                <span>
                                    {q.koster.map(([c, n]) => (
                                        <i key={c} className={b.har(c) >= n ? '' : 'nei'}>
                                            <img src={ikon[c]} alt="" />
                                            {n}
                                        </i>
                                    ))}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};
