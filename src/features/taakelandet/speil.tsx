// Speilet: eleven ser figuren sin forfra og velger hår, klær og farger. Endringene vises med en gang.

import { useEffect, useState } from 'react';
import { dempet } from './brukspill';
import { Tegn } from './drakt/tegn';
import { tilfeldigeKlaer } from './klaer';
import { Klesvalg } from './klesvalg';
import { KAPPER, harKappe, klespris, nyeKlaer, pakkUtseende, type Valg } from './regler/utseende';
import { valgNaa } from './scene/figur';
import type { Spill } from './spill';

export const Speil = ({ s }: { s: Spill }) => {
    // `paa` er det du har på deg og har betalt for, `v` er det du prøver.
    const [paa, settPaa] = useState(() => valgNaa(s.sp.utseende)),
        [v, settV] = useState(paa),
        pris = klespris(s.sp.gjort),
        endret = nyeKlaer(paa, v),
        bytt = (d: Partial<Valg>) => {
            const ny = { ...v, ...d };
            settV(ny);
            s.provKlaer(pakkUtseende(ny));
        },
        // Kappa har du tjent, så den får du på med en gang.
        kappe = (nr: number) => {
            const q = { ...paa, kappe: nr };
            settPaa(q);
            s.kle(pakkUtseende(q));
            bytt({ kappe: nr });
        },
        [demp] = useState(() => dempet(s)),
        [gjemt, settGjemt] = useState(s.skatter.hjelmGjemt);
    useEffect(() => {
        s.speil(true);
        // Går du uten å betale, har du på deg det samme som før.
        return () => {
            s.provKlaer(s.sp.utseende);
            s.speil(false);
        };
    }, [s]);
    return (
        <div
            className="taake-speil"
            style={{ '--demp': demp } as React.CSSProperties}
            role="dialog"
            aria-label="Hår og klær"
        >
            <header>
                <span className="taake-portrett">
                    <Tegn n="deg" />
                </span>
                <h2>Hår og klær</h2>
                <button
                    type="button"
                    className="lukk"
                    aria-label="Lukk"
                    onClick={() => s.vindu(null)}
                >
                    <Tegn n="lukk" />
                </button>
            </header>
            <div className="taake-speilvalg taake-klaer">
                {/* Øverst, for hjelmen skjuler håret du velger under. */}
                {s.sp.utstyr.hjelm > 0 && (
                    <>
                        <h3>Hjelm</h3>
                        <div className="ord">
                            {[false, true].map((g) => (
                                <button
                                    key={String(g)}
                                    type="button"
                                    className={gjemt === g ? 'paa' : ''}
                                    onClick={() => {
                                        if (g !== s.skatter.hjelmGjemt) s.skatter.gjemHjelm();
                                        settGjemt(g);
                                    }}
                                >
                                    {g ? 'Gjem den' : 'Vis den'}
                                </button>
                            ))}
                        </div>
                    </>
                )}
                <Klesvalg v={v} bytt={bytt} />
                <h3>Kappe</h3>
                <div className="ord">
                    <button
                        type="button"
                        className={v.kappe === 0 ? 'paa' : ''}
                        onClick={() => kappe(0)}
                    >
                        Ingen
                    </button>
                    {KAPPER.map((k, i) => {
                        const har = harKappe(s.sp.gjort, i + 1);
                        return (
                            <button
                                key={k.navn}
                                type="button"
                                className={v.kappe === i + 1 ? 'paa' : ''}
                                disabled={!har}
                                onClick={() => kappe(i + 1)}
                            >
                                <i style={{ background: k.farge }} />
                                {har ? k.navn : k.av}
                                {!har && <Tegn n="laas" />}
                            </button>
                        );
                    })}
                </div>
            </div>
            <footer>
                <button type="button" onClick={() => bytt(tilfeldigeKlaer())}>
                    <Tegn n="terning" /> Overrask meg
                </button>
                <span className="pung">
                    Du har {s.sp.penger} <Tegn n="mynt" />
                </span>
                {endret ? (
                    <button
                        type="button"
                        className="hoved"
                        disabled={s.sp.penger < pris}
                        onClick={() => s.kjopKlaer(pakkUtseende(v))}
                    >
                        Bytt for {pris} <Tegn n="mynt" />
                    </button>
                ) : (
                    <button type="button" className="hoved" onClick={() => s.vindu(null)}>
                        Ferdig
                    </button>
                )}
            </footer>
        </div>
    );
};
