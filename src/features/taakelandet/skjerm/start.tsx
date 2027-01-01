// Det første eleven ser: trollet som bøyer seg over den lille med fakkelen, mens landet bygges.

import { useState, type ReactNode } from 'react';
import { Tegning } from '../drakt/blekk';
import { trollplass, trollskogen } from '../drakt/troll';
import { useLasting } from '../lasting';

/** Streken som fylles mens landet bygges, med det som skjer akkurat nå skrevet over. */
export const Lasting = () => {
    const { del, hva, mot } = useLasting(),
        prosent = Math.round(del * 100);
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
                <b className={del >= 1 ? 'ferdig' : ''} style={{ transform: `scaleX(${mot})` }} />
            </i>
        </div>
    );
};

export const Start = ({
    ferdig,
    velkommen,
    children,
}: {
    ferdig: boolean;
    velkommen?: boolean;
    children?: ReactNode;
}) => {
    const [borte, settBorte] = useState(false),
        [plass] = useState(() => {
            const { lx, bakke, lille } = trollplass(innerWidth, innerHeight);
            // Flammen står øverst på fakkelen, litt til venstre for den lille.
            return { left: lx - lille * 0.42, top: bakke - lille * 1.2 };
        });
    if (borte) return null;
    return (
        <div
            className={`taake-start ${ferdig ? 'ut' : ''} ${velkommen ? 'velkommen' : ''}`}
            onTransitionEnd={(e) =>
                // Skyggen på sida har sin egen overgang. Den er ferdig først.
                ferdig && e.target === e.currentTarget && !e.pseudoElement && settBorte(true)
            }
        >
            <Tegning className="taake-skoger" tegn={trollskogen} />
            <div className="taake-fakkel" style={plass} />
            <div className="taake-dis to" />
            <div className="taake-dis" />
            <strong>Eventyrmarka</strong>
            {children || <Lasting />}
        </div>
    );
};
