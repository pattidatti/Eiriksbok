// Hele spillet: menyen og byggeplassen. Uten ruter, layout og lager, så det kan stå på egen side.

import { useCallback, useState } from 'react';
import { ALLE } from './alle';
import { Byggeplass } from './Byggeplass';
import { STILER, type Stil } from './stiler';
import { Stilgalleri } from './Stilgalleri';
import { lagreKlart, lagreStil, lesKlart, lesStil } from './lagring';
import { Meny } from './Meny';
import type { Del } from './typer';

export function Byggmester({ onUt }: { onUt?: () => void }) {
    const [stil, setStil] = useState(() => STILER.find((s) => s.id === lesStil()) ?? null);
    const [galleri, setGalleri] = useState(!stil);
    const byttStil = (ny: Stil) => {
        setStil(ny);
        lagreStil(ny.id);
        setGalleri(false);
    };
    const [nr, setNr] = useState<number | null>(null);
    const [klart, setKlart] = useState(lesKlart);
    // Det eleven har bygd på hvert brett blir liggende når eleven bytter.
    const [bygd, setBygd] = useState<Record<string, Del[]>>({});
    const id = nr === null ? '' : ALLE[nr].id;

    const onDeler = useCallback(
        (deler: Del[]) => setBygd((alle) => ({ ...alle, [id]: deler })),
        [id]
    );
    const onKlart = useCallback(
        (stein: number) =>
            setKlart((alle) => {
                const nye = { ...alle, [id]: Math.min(stein, alle[id] ?? Infinity) };
                lagreKlart(nye);
                return nye;
            }),
        [id]
    );

    return (
        <div className="relative h-dvh max-h-full w-full overflow-hidden bg-side">
            {!stil || galleri ? (
                <Stilgalleri naa={stil} onVelg={byttStil} />
            ) : nr === null ? (
                <Meny
                    klart={klart}
                    onSpill={setNr}
                    onUt={onUt}
                    stil={stil}
                    onStil={() => setGalleri(true)}
                />
            ) : (
                <Byggeplass
                    key={id}
                    brett={ALLE[nr]}
                    deler={bygd[id] ?? ALLE[nr].start}
                    onDeler={onDeler}
                    rekord={klart[id] ?? null}
                    onKlart={onKlart}
                    stil={stil}
                    onStil={() => byttStil(STILER[(STILER.indexOf(stil) + 1) % STILER.length])}
                    onMeny={() => setNr(null)}
                    onNeste={nr < ALLE.length - 1 ? () => setNr(nr + 1) : undefined}
                />
            )}
        </div>
    );
}
