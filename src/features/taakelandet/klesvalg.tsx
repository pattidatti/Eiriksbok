// Radene der eleven velger hår, klær og farger. De er like i den første boka og i «Hår og klær».

import { hodet } from './drakt/hoder';
import { Tegning } from './drakt/blekk';
import { Tegn } from './drakt/tegn';
import { FARGER, type Del, type Valg } from './regler/utseende';

const FRISYRENAVN = ['Kort', 'Hestehale', 'Fletter', 'Krøller', 'Skjegg'],
    RADER: [Exclude<Del, 'hode' | 'kappe'>, string][] = [
        ['haar', 'Hårfarge'],
        ['kjole', 'Klær'],
        ['bukse', 'Bukse'],
        ['hud', 'Hud'],
    ];
export const Klesvalg = ({ v, bytt }: { v: Valg; bytt: (d: Partial<Valg>) => void }) => (
    <>
        <h3 id="taake-haar">Hår</h3>
        <div className="taake-hoder" role="group" aria-labelledby="taake-haar">
            {FRISYRENAVN.map((n, i) => (
                <button
                    key={n}
                    type="button"
                    aria-label={n}
                    aria-pressed={v.hode === i}
                    className={v.hode === i ? 'paa' : ''}
                    onClick={() => bytt({ hode: i })}
                >
                    <Tegning
                        key={`${v.haar} ${v.hud}`}
                        className=""
                        tegn={(g, b, h) =>
                            hodet(g, b, h, i, FARGER.haar[v.haar], FARGER.hud[v.hud])
                        }
                    />
                </button>
            ))}
        </div>
        {RADER.map(([d, navn]) => (
            <div key={d} className={`taake-farger ${d}`} role="group" aria-label={navn}>
                <h3>{navn}</h3>
                <div>
                    {FARGER[d].map((f, i) => (
                        <button
                            key={f}
                            type="button"
                            aria-label={`${navn} ${i + 1}`}
                            aria-pressed={v[d] === i}
                            style={{ '--farge': f } as React.CSSProperties}
                            onClick={() => bytt({ [d]: i })}
                        >
                            {v[d] === i && <Tegn n="hake" />}
                        </button>
                    ))}
                </div>
            </div>
        ))}
    </>
);
