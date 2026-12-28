// Toppen av menyen: en lekebru der stillaset forsvinner og oksen triller over, om og om igjen.

import { useEffect, useRef } from 'react';
import { PROVEN } from './brett';
import { lagSim, STEG, steg } from './sim';
import { tegnKjor } from './tegn';
import type { Del } from './typer';

const ELVA = PROVEN[0];
const BRUA: Del[] = [{ id: 1, a: { x: -4.5, y: 0 }, b: { x: 4.5, y: 0 }, bue: 2.4, t: 0.8 }];
const ny = () => lagSim({ ...ELVA, deler: BRUA });

export function Forside() {
    const lerret = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const el = lerret.current!;
        const c = el.getContext('2d')!;
        const rolig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let sim = ny();
        let b = 0;
        let h = 0;
        let forrige = performance.now();
        let rest = 0;
        let ferdig = 0;
        let id = 0;
        const tegn = () => {
            const skala = Math.min(b / 11.5, h / 6.4);
            const k = { skala, x: b / 2, y: h - 1.1 * skala };
            tegnKjor(c, k, b, h, { brett: ELVA, sim, stov: [], klart: false, merke: null, tid: 0 });
        };
        const vakt = new ResizeObserver(() => {
            const tetthet = Math.min(2, window.devicePixelRatio || 1);
            b = el.clientWidth;
            h = el.clientHeight;
            el.width = Math.round(b * tetthet);
            el.height = Math.round(h * tetthet);
            c.setTransform(tetthet, 0, 0, tetthet, 0, 0);
            if (b && h) tegn();
        });
        vakt.observe(el);
        // Den som vil ha lite bevegelse, får se oksen stå midt på brua.
        if (rolig)
            while (!sim.ferdig && !sim.laster.some((l) => l.slag === 'okse' && l.x > -0.5))
                steg(sim);
        const ramme = (naa: number) => {
            id = requestAnimationFrame(ramme);
            rest += Math.min(0.05, (naa - forrige) / 1000);
            forrige = naa;
            // Rulles den ut av syne, trenger den ikke å regne.
            if (!b || !h || el.getBoundingClientRect().bottom < 0) {
                rest = 0;
                return;
            }
            while (rest >= STEG && !sim.ferdig) {
                rest -= STEG;
                steg(sim);
            }
            if (sim.ferdig) {
                rest = 0;
                ferdig ||= naa;
                if (naa - ferdig > 1500) {
                    sim = ny();
                    ferdig = 0;
                }
            }
            tegn();
        };
        if (!rolig) id = requestAnimationFrame(ramme);
        return () => {
            cancelAnimationFrame(id);
            vakt.disconnect();
        };
    }, []);
    return <canvas ref={lerret} className="block h-44 w-full rounded-flate sm:h-60" aria-hidden />;
}
