// Galleriet der eieren velger tegnestil. Bildene er tegnet av spillet selv. Fjernes når valget er tatt.

import { useEffect, useRef } from 'react';
import { PROVEN } from './brett';
import { lagSim, steg } from './sim';
import { STILER, type Stil } from './stiler';
import { lagKamera, tegnBygg, tegnKjor } from './tegn';
import type { Del } from './typer';

const ELVA = PROVEN[0];
const BRUA: Del[] = [{ id: 1, a: { x: -4.5, y: 0 }, b: { x: 4.5, y: 0 }, bue: 2, t: 0.6 }];

/** Brua med oksen midt på. */
const oyeblikk = () => {
    const s = lagSim({ ...ELVA, deler: BRUA });
    while (!s.ferdig && !s.laster.some((l) => l.slag === 'okse' && l.x > 1.4)) steg(s);
    return s;
};

function Bilde({ stil }: { stil: Stil }) {
    const ref = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const el = ref.current!;
        const c = el.getContext('2d')!;
        const sim = oyeblikk();
        const tegn = () => {
            const [b, h] = [el.clientWidth, el.clientHeight];
            const t = Math.min(2, window.devicePixelRatio || 1);
            el.width = Math.round(b * t);
            el.height = Math.round(h * t);
            c.setTransform(t, 0, 0, t, 0, 0);
            const skala = b / 11;
            const k = { ...lagKamera(ELVA, b, h, 'vid', false), skala, x: b / 2, y: h * 0.72 };
            tegnBygg(c, k, b, h, {
                stil,
                brett: ELVA,
                deler: BRUA,
                valgt: null,
                ender: false,
                utkast: null,
                feste: null,
                ulovlig: new Set(),
                merke: null,
                hint: null,
                halv: false,
                tid: 0,
            });
            // Høyre halvdel viser hvordan det ser ut når stillaset er borte.
            c.save();
            c.beginPath();
            c.rect(b / 2, 0, b / 2, h);
            c.clip();
            tegnKjor(c, k, b, h, {
                stil,
                brett: ELVA,
                sim,
                stov: [],
                klart: false,
                merke: null,
                tid: 0,
            });
            c.restore();
        };
        const vakt = new ResizeObserver(tegn);
        vakt.observe(el);
        return () => vakt.disconnect();
    }, [stil]);
    return <canvas ref={ref} className="block aspect-[4/3] w-full" aria-hidden />;
}

export function Stilgalleri({ naa, onVelg }: { naa: Stil | null; onVelg: (s: Stil) => void }) {
    return (
        <div className="h-full overflow-y-auto bg-pille p-4 text-blekk">
            <div className="mx-auto max-w-5xl">
                <h1 className="m-0 text-3xl font-bold">Byggmesteren</h1>
                <p className="mt-1 mb-4 text-lg">
                    Trykk på en stil for å spille i den. Du kan bytte når som helst.
                </p>
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {STILER.map((s, i) => (
                        <button
                            key={s.id}
                            type="button"
                            onClick={() => onVelg(s)}
                            className={`focus-ring overflow-hidden rounded-flate bg-side text-left font-bold ${s === naa ? 'ring-4 ring-aksent' : ''}`}
                        >
                            <Bilde stil={s} />
                            <span className="block px-3 py-2">
                                {i + 1}. {s.navn}
                            </span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
