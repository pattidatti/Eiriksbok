// Rammen rundt alle vinduer.

import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Spill } from './spill';

export const Ramme = ({
    s,
    tittel,
    under,
    bred,
    children,
}: {
    s: Spill;
    tittel: string;
    under?: string;
    bred?: boolean;
    children: ReactNode;
}) => (
    <div className="taake-bak" onPointerDown={(e) => e.target === e.currentTarget && s.vindu(null)}>
        <div className={`taake-vindu ${bred ? 'bred' : ''}`} role="dialog" aria-label={tittel}>
            <header>
                <h2>{tittel}</h2>
                {under && <p>{under}</p>}
                <button
                    type="button"
                    className="lukk"
                    aria-label="Lukk"
                    onClick={() => s.vindu(null)}
                >
                    <X />
                </button>
            </header>
            {children}
        </div>
    </div>
);
