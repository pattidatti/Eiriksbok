// Galleriet der eieren velger tegnestil. Bildene er tegnet av spillet selv. Fjernes når valget er tatt.

import { useEffect, useRef } from 'react';
import { nattbrett } from './netter';
import { Scene } from './scene';
import { lagNatt, steg } from './sim';
import { STILER, type Stil } from './stiler';
import { klikk } from './trykk';

/** Et øyeblikk fra byen: kureren står i skyggen rett bak en vakt. */
const oyeblikk = () => {
    const brett = nattbrett({ levert: [] });
    const n = lagNatt({ ...brett, steiner: 0 });
    while (n.tid < 3.4) steg(n, { dx: 0, dy: 0, lop: false });
    Object.assign(n.spiller, { x: 13.6, y: 8.5, vinkel: 0 });
    n.pakke = true;
    n.etappe = 9;
    return n;
};

function Bilde({ stil }: { stil: Stil }) {
    const ref = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const c = ref.current!;
        const n = oyeblikk();
        const tegn = () => new Scene(n.brett.by, stil).tegn(c, n, [], false, 0, 0);
        const vakt = new ResizeObserver(tegn);
        vakt.observe(c);
        return () => vakt.disconnect();
    }, [stil]);
    return <canvas ref={ref} className="block aspect-[4/3] w-full" aria-hidden />;
}

export function Stilgalleri({ naa, onVelg }: { naa: Stil | null; onVelg: (s: Stil) => void }) {
    return (
        <div className="mx-auto max-w-5xl p-4">
            <h1 className="text-3xl font-extrabold">Kureren</h1>
            <p className="mt-1 mb-4 text-lg text-white/80">
                Trykk på en stil for å spille i den. Du kan bytte når som helst.
            </p>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {STILER.map((s, i) => (
                    <button
                        key={s.id}
                        type="button"
                        onClick={klikk(() => onVelg(s))}
                        className={`overflow-hidden rounded-xl bg-white/10 text-left font-bold ${s === naa ? 'ring-4 ring-white' : ''}`}
                    >
                        <Bilde stil={s} />
                        <span className="block px-3 py-2">
                            {i + 1}. {s.navn}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
}
