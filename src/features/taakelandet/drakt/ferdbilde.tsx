// Tegningen til en ferdighet, slik den ser ut på nivået ditt. Når du går opp, tegner den seg selv.

import { useLayoutEffect, useRef } from 'react';
import type { Ferdighet } from '../regler/ting';
import { FELT, I_LUFTA, PAA_PAPIR, tegnNivaa } from './ferdtegn';
import { etterTur, lerret, skarphet, type G } from './lerret';
import { medBlekk } from './penn';

/** Ferdige bilder. Boka åpner med en gang neste gang du blar opp. */
const spart = new Map<string, HTMLCanvasElement>();
const merket = (f: Ferdighet, n: number, b: number, luft: boolean) =>
    `${f} ${n} ${b} ${skarphet()} ${luft}`;
const bildet = (f: Ferdighet, n: number, b: number, luft: boolean) => {
    const k = merket(f, n, b, luft);
    let c = spart.get(k);
    if (!c) {
        c = lerret(b, (b * FELT[1]) / FELT[0], (g) => {
            g.scale(b / FELT[0], b / FELT[0]);
            for (let i = 1; i <= n; i++) tegnNivaa(g, f, i, luft ? I_LUFTA : PAA_PAPIR);
        });
        if (spart.size > 60) spart.clear();
        spart.set(k, c);
    }
    return c;
};
const TID = 1500;
export const Ferdbilde = ({
    f,
    n,
    luft = false,
    tegnes = false,
}: {
    f: Ferdighet;
    n: number;
    /** Krem strek på mørk vask, i stedet for blekk på papir. */
    luft?: boolean;
    /** Det siste nivået tegnes mens du ser på. */
    tegnes?: boolean;
}) => {
    const el = useRef<HTMLCanvasElement>(null);
    useLayoutEffect(() => {
        const c = el.current!,
            b = c.clientWidth,
            g = c.getContext('2d')! as G;
        if (!b) return;
        let borte = false,
            ramme = 0;
        const vis = (q: HTMLCanvasElement) => {
            c.width = q.width;
            c.height = q.height;
            g.drawImage(q, 0, 0);
            c.classList.add('klar');
        };
        if (!tegnes || matchMedia('(prefers-reduced-motion: reduce)').matches) {
            const ferdig = spart.get(merket(f, n, b, luft));
            if (ferdig) vis(ferdig);
            else etterTur(() => !borte && vis(bildet(f, n, b, luft)));
        } else {
            const for_ = bildet(f, n - 1, b, luft),
                s = (b / FELT[0]) * skarphet(),
                farge = luft ? I_LUFTA : PAA_PAPIR,
                mye = medBlekk(0, () => tegnNivaa(g, f, n, farge));
            let start = 0;
            const steg = (naa: number) => {
                start ||= naa + 450;
                const t = Math.max(0, Math.min(1, (naa - start) / TID));
                vis(for_);
                g.scale(s, s);
                medBlekk(mye * t + 1, () => tegnNivaa(g, f, n, farge));
                if (t < 1) ramme = requestAnimationFrame(steg);
            };
            ramme = requestAnimationFrame(steg);
        }
        return () => {
            borte = true;
            cancelAnimationFrame(ramme);
        };
    }, [f, n, luft, tegnes]);
    return <canvas ref={el} className="taake-ferdbilde" />;
};
