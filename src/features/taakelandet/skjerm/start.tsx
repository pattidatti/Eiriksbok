// Det første eleven ser: trollet i måneskinn, mens landet bygges bak.

import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { Tegning } from '../drakt/blekk';
import { nattbilde, nattplass } from '../drakt/nattbilde';
import { terning } from '../drakt/lerret';
import { useLasting } from '../lasting';

/** Streken som fylles mens landet bygges, med det som skjer akkurat nå skrevet over. */
export const Lasting = () => {
    const { del, hva, mot } = useLasting(),
        prosent = Math.round(del * 100),
        /** Streken begynner der lastingen er, og kryper videre derfra. */
        [i_gang, settIGang] = useState(false);
    useEffect(() => {
        const id = requestAnimationFrame(() => settIGang(true));
        return () => cancelAnimationFrame(id);
    }, []);
    return (
        <div
            className="taake-lasting"
            role="progressbar"
            aria-label="Landet bygges"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={prosent}
            aria-valuetext={`${hva}, ${prosent} prosent`}
        >
            <span>{hva}</span>
            <i>
                {/* Streken kryper mot enden av biten også mens maskinen er opptatt. Den siste biten går fort. */}
                <b
                    className={del >= 1 ? 'ferdig' : ''}
                    style={{ transform: `scaleX(${i_gang ? mot : del})` }}
                />
            </i>
        </div>
    );
};

/** Så mange ildfluer svever over bakken. */
const FLUER = 22;

/** Bildet av trollet, og det som rører seg oppå det. */
const Natt = () => {
    const [maal, settMaal] = useState(() => [innerWidth, innerHeight]),
        [b, h] = maal,
        { oye, flamme, bakke, t, k } = nattplass(b, h),
        fluer = useMemo(() => {
            const r = terning(41);
            return Array.from({ length: FLUER }, (): CSSProperties => ({
                left: `${r() * 100}%`,
                top: `${48 + r() * 42}%`,
                animationDuration: `${5 + r() * 7}s`,
                animationDelay: `${-r() * 12}s`,
            }));
        }, []);
    useEffect(() => {
        let vent = 0;
        // Når en Fold åpnes eller snus, tegnes bildet på nytt.
        const passe = () => {
            clearTimeout(vent);
            vent = window.setTimeout(() => settMaal([innerWidth, innerHeight]), 150);
        };
        window.addEventListener('resize', passe);
        return () => {
            clearTimeout(vent);
            window.removeEventListener('resize', passe);
        };
    }, []);
    return (
        <>
            <Tegning key={maal.join()} className="taake-skoger" tegn={nattbilde} />
            <i
                className="taake-oyelokk"
                style={{
                    left: oye.x,
                    top: oye.y,
                    width: oye.r * 2.5,
                    height: 15 * k,
                }}
            />
            <i className="taake-fakkel" style={{ left: flamme.x, top: flamme.y, width: t * 0.5 }} />
            <i className="taake-dis to" style={{ top: bakke - t * 0.22 }} />
            <i className="taake-dis" style={{ top: bakke - t * 0.06 }} />
            {fluer.map((stil, i) => (
                <i key={i} className="taake-flue" style={stil} />
            ))}
        </>
    );
};

export const Start = ({ ferdig, children }: { ferdig: boolean; children?: ReactNode }) => {
    const [borte, settBorte] = useState(false);
    if (borte) return null;
    return (
        <div
            className={`taake-start ${ferdig ? 'ut' : ''}`}
            onTransitionEnd={(e) =>
                // Skyggen på sida har sin egen overgang. Den er ferdig først.
                ferdig && e.target === e.currentTarget && !e.pseudoElement && settBorte(true)
            }
        >
            <Natt />
            <strong>Eventyrmarka</strong>
            {children || <Lasting />}
        </div>
    );
};
