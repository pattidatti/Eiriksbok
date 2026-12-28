// Byggmesteren (`/test/byggmesteren`): gråboks av fysikkspillet. Se README.md i mappa.

import { useCallback, useEffect, useState } from 'react';
import { useLayout } from '../../context/LayoutContext';
import { BRETT } from './brett';
import { Byggeplass } from './Byggeplass';
import type { Del } from './typer';

export function ByggmesterenPage() {
    const { setHideHeader } = useLayout();
    const [nr, setNr] = useState(0);
    // Det eleven har bygd på hvert brett blir liggende når eleven bytter.
    const [bygd, setBygd] = useState<Del[][]>(() => BRETT.map((b) => b.vegger));
    const [rekord, setRekord] = useState<(number | null)[]>(() => BRETT.map(() => null));

    useEffect(() => {
        setHideHeader(true);
        return () => setHideHeader(false);
    }, [setHideHeader]);

    const onDeler = useCallback(
        (deler: Del[]) => setBygd((alle) => alle.map((d, i) => (i === nr ? deler : d))),
        [nr]
    );
    const onKlart = useCallback(
        (stein: number) =>
            setRekord((alle) =>
                alle.map((r, i) => (i === nr ? Math.min(stein, r ?? Infinity) : r))
            ),
        [nr]
    );

    return (
        <main className="fixed inset-0 z-40 overflow-hidden bg-side">
            <h1 className="sr-only">Byggmesteren</h1>
            <Byggeplass
                key={nr}
                brett={BRETT[nr]}
                nr={nr}
                deler={bygd[nr]}
                onDeler={onDeler}
                rekord={rekord[nr]}
                onKlart={onKlart}
                onNeste={nr < BRETT.length - 1 ? () => setNr(nr + 1) : undefined}
            />
            <nav
                aria-label="Brett"
                className="absolute top-3 left-4 flex gap-1 rounded-full bg-side p-1"
            >
                {BRETT.map((b, i) => (
                    <button
                        key={b.navn}
                        type="button"
                        aria-current={i === nr ? 'step' : undefined}
                        onClick={() => setNr(i)}
                        className={`focus-ring min-h-10 rounded-full px-4 text-sm font-bold ${i === nr ? 'bg-blekk text-white' : 'text-blekk hover:bg-pille'}`}
                    >
                        {rekord[i] !== null ? '✓ ' : ''}
                        {b.navn}
                    </button>
                ))}
            </nav>
        </main>
    );
}
