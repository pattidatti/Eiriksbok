// Det første eleven ser: trollet som bøyer seg over den lille med fakkelen, mens landet bygges.

import { useState, type ReactNode } from 'react';
import { Tegning } from '../drakt/blekk';
import { trollplass, trollskogen } from '../drakt/troll';

export const Start = ({ ferdig, children }: { ferdig: boolean; children?: ReactNode }) => {
    const [borte, settBorte] = useState(false),
        [plass] = useState(() => {
            const { lx, bakke, lille } = trollplass(innerWidth, innerHeight);
            // Flammen står øverst på fakkelen, litt til venstre for den lille.
            return { left: lx - lille * 0.42, top: bakke - lille * 1.2 };
        });
    if (borte) return null;
    return (
        <div
            className={`taake-start ${ferdig ? 'ut' : ''}`}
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
            {children}
        </div>
    );
};
