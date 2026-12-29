// Speilet: eleven ser figuren sin forfra og velger hår, klær og farger. Endringene vises med en gang.

import { useEffect, useState } from 'react';
import { Check, Dices, Lock, X } from 'lucide-react';
import {
    DELER,
    FARGER,
    FRISYRER,
    KAPPER,
    harKappe,
    lesUtseende,
    pakkUtseende,
    type Del,
    type Valg,
} from './regler/utseende';
import { elevUtseende } from './scene/figur';
import type { Spill } from './spill';

const FRISYRENAVN = ['Kort', 'Hestehale', 'Fletter', 'Krøller', 'Skjegg'],
    RADER: [Exclude<Del, 'hode' | 'kappe'>, string][] = [
        ['haar', 'Hårfarge'],
        ['kjole', 'Klær'],
        ['bukse', 'Bukse'],
        ['hud', 'Hud'],
    ];
/** Valgene som gir figuren eleven har nå, også når den var tilfeldig. */
const naavaerende = (n: number): Valg => {
    const v = lesUtseende(n);
    if (v) return v;
    const u = elevUtseende(n),
        nr = (l: readonly string[], x: string) => Math.max(0, l.indexOf(x));
    return {
        hode: nr(FRISYRER, u.hode),
        haar: nr(FARGER.haar, u.haar),
        hud: nr(FARGER.hud, u.hud),
        kjole: nr(FARGER.kjole, u.kjole),
        bukse: nr(FARGER.bukse, u.bukse),
        kappe: 0,
    };
};
export const Speil = ({ s }: { s: Spill }) => {
    const [v, settV] = useState(() => naavaerende(s.sp.utseende)),
        bytt = (d: Partial<Valg>) => {
            const ny = { ...naavaerende(s.sp.utseende), ...d };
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
        <div className="taake-speil" role="dialog" aria-label="Hår og klær">
            <header>
                <h2>Hår og klær</h2>
                <button
                    type="button"
                    className="lukk"
                    aria-label="Lukk"
                    onClick={() => s.vindu(null)}
                >
                    <X />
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
                                    className={v[d] === i ? 'paa' : ''}
                                    style={{ background: f }}
                                    onClick={() => bytt({ [d]: i })}
                                >
                                    {v[d] === i && <Check />}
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
                                {!har && <Lock />}
                            </button>
                        );
                    })}
                </div>
            </div>
            <footer>
                <button type="button" onClick={tilfeldig}>
                    <Dices /> Overrask meg
                </button>
                <button type="button" className="hoved" onClick={() => s.vindu(null)}>
                    Ferdig
                </button>
            </footer>
        </div>
    );
};
