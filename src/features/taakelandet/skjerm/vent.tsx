// Skiva som tømmer seg over en knapp mens du venter på å bruke den igjen.

import { useVelg } from '../brukspill';
import type { Aktiv } from '../regler/aktiv';
import type { Formel } from '../regler/trolldom';
import type { Spill } from '../spill';

export const Vent = ({ s, hva = 'vern' }: { s: Spill; hva?: 'vern' | Aktiv | Formel }) => {
    const v = useVelg(s, (q) => (hva === 'vern' ? q.tavle.s.vern : q.tavle.s.venter[hva])) as {
        nr: number;
        sek: number;
        til?: number;
    } | null;
    if (!v) return null;
    // Byttet du våpen imens, fortsetter skiva der den var.
    const fortsett = (e: HTMLElement | null) => {
        if (!e || !v.til || e.style.animationDelay) return;
        const gaatt = v.sek - (v.til - performance.now()) / 1000;
        e.style.animationDelay = `${-Math.max(0, gaatt)}s`;
    };
    // Nytt nummer gir en ny skive, så den begynner forfra.
    return (
        <i
            key={v.nr}
            ref={fortsett}
            className="taake-vent"
            style={{ animationDuration: `${v.sek}s` }}
        />
    );
};
