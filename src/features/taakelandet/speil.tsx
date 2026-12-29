// Speilet: eleven ser figuren sin forfra og velger hår, klær og farger. Endringene vises med en gang.

import { useEffect, useState } from 'react';
import { dempet } from './brukspill';
import { Tegn } from './drakt/tegn';
import { Tittel } from './drakt/tittel';
import {
    DELER,
    FARGER,
    FRISYRER,
    KAPPER,
    harKappe,
    pakkUtseende,
    type Del,
    type Valg,
} from './regler/utseende';
import { valgNaa } from './scene/figur';
import type { Spill } from './spill';

const FRISYRENAVN = ['Kort', 'Hestehale', 'Fletter', 'Krøller', 'Skjegg'],
    RADER: [Exclude<Del, 'hode' | 'kappe'>, string][] = [
        ['haar', 'Hårfarge'],
        ['kjole', 'Klær'],
        ['bukse', 'Bukse'],
        ['hud', 'Hud'],
    ];
export const Speil = ({ s }: { s: Spill }) => {
    const [v, settV] = useState(() => valgNaa(s.sp.utseende)),
        [demp] = useState(() => dempet(s)),
        bytt = (d: Partial<Valg>) => {
            const ny = { ...valgNaa(s.sp.utseende), ...d };
            settV(ny);
            s.kle(pakkUtseende(ny));
        },
        tilfeldig = () => {
            const t = (n: number) => Math.floor(Math.random() * n),
                ny: Partial<Valg> = {};
            for (const d of DELER)
                if (d === 'hode') ny.hode = t(FRISYRER.length);
                else if (d !== 'kappe') ny[d] = t(FARGER[d].length);
            bytt(ny);
        };
    useEffect(() => {
        s.speil(true);
        return () => s.speil(false);
    }, [s]);
    return (
        <div
            className="taake-speil"
            style={{ '--demp': demp } as React.CSSProperties}
            role="dialog"
            aria-label="Hår og klær"
        >
            <header>
                <Tittel>Hår og klær</Tittel>
                <button
                    type="button"
                    className="lukk"
                    aria-label="Lukk"
                    onClick={() => s.vindu(null)}
                >
                    <Tegn n="lukk" />
                </button>
            </header>
            <div className="taake-speilvalg">
                <h3>Frisyre</h3>
                <div className="ord">
                    {FRISYRENAVN.map((n, i) => (
                        <button
                            key={n}
                            type="button"
                            className={v.hode === i ? 'paa' : ''}
                            onClick={() => bytt({ hode: i })}
                        >
                            {n}
                        </button>
                    ))}
                </div>
                {RADER.map(([d, navn]) => (
                    <div key={d}>
                        <h3>{navn}</h3>
                        <div className="farger">
                            {FARGER[d].map((f, i) => (
                                <button
                                    key={f}
                                    type="button"
                                    aria-label={`${navn} ${i + 1}`}
                                    aria-pressed={v[d] === i}
                                    className={`farger-klatt ${v[d] === i ? 'paa' : ''}`}
                                    style={{ '--farge': f } as React.CSSProperties}
                                    onClick={() => bytt({ [d]: i })}
                                >
                                    {v[d] === i && <Tegn n="hake" />}
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
                <h3>Kappe</h3>
                <div className="ord">
                    <button
                        type="button"
                        className={v.kappe === 0 ? 'paa' : ''}
                        onClick={() => bytt({ kappe: 0 })}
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
                                onClick={() => bytt({ kappe: i + 1 })}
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
                <button type="button" onClick={tilfeldig}>
                    <Tegn n="terning" /> Overrask meg
                </button>
                <button type="button" className="hoved" onClick={() => s.vindu(null)}>
                    Ferdig
                </button>
            </footer>
        </div>
    );
};
