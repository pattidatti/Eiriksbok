// Overskrifta i boka.

import type { CSSProperties } from 'react';

/** Tittelen, med den første bokstaven i et rødt felt. Lange navn blir mindre, så de får plass på linja. */
export const Tittel = ({ children }: { children: string }) => (
    <h2 aria-label={children} style={{ '--n': children.length } as CSSProperties}>
        <span className="initial">{children[0]}</span>
        {children.slice(1)}
    </h2>
);
