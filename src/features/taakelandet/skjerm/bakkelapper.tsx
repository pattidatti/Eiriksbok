// Lappen over det som ligger på bakken: bildet av hver ting og hvor mange det er. Sekken under sier bare at
// det ligger noe der.

import { useEffect, useRef } from 'react';
import * as T from 'three';
import { useVelg } from '../brukspill';
import { TING, type Sekk, type Tingen } from '../regler/ting';
import type { Spill } from '../spill';

/** Så nær må du være for å se hva som ligger der, og så mange forskjellige ting får plass på lappen. */
const NAER = 16,
    PLASS = 3;
const V = new T.Vector3();

type Bunke = { nokkel: string; x: number; z: number; ting: [Tingen, number][] };

const telt = (innhold: Sekk) => {
    const n = new Map<Tingen, number>();
    for (const p of innhold) if (p) n.set(p.t, (n.get(p.t) ?? 0) + p.n);
    return [...n];
};

/** Bunkene du kan se herfra, både dine egne og de andre har mistet. */
const bunkene = (s: Spill): Bunke[] => {
    const naer = (q: { x: number; z: number }) => Math.hypot(q.x - s.jeg.x, q.z - s.jeg.z) < NAER,
        fro = s.hule?.h.fro ?? 0;
    return [
        ...s.haugene
            .filter((h) => h.hule === fro && naer(h))
            .map((h) => ({
                nokkel: `${h.x},${h.z}`,
                x: h.x,
                z: h.z,
                ting: telt(h.innhold),
            })),
        ...(s.hule ? [] : [...(s.nett?.hauger.values() ?? [])])
            .filter(naer)
            .map((h) => ({ nokkel: `n${h.id}`, x: h.x, z: h.z, ting: telt(h.innhold ?? []) })),
    ].filter((b) => b.ting.length);
};

export const Bakkelapper = ({ s, ikon }: { s: Spill; ikon: Record<string, string> }) => {
    // Lappene tegnes på nytt bare når innholdet endrer seg. Plassen flyttes hvert bilde.
    useVelg(s, (q) => JSON.stringify(bunkene(q).map((b) => [b.nokkel, b.ting])));
    const boks = useRef<HTMLDivElement>(null);
    useEffect(() => {
        let ramme = 0;
        const flytt = () => {
            ramme = requestAnimationFrame(flytt);
            const el = boks.current;
            if (!el) return;
            const alle = bunkene(s),
                kam = s.kamera.c;
            for (const lapp of el.children as HTMLCollectionOf<HTMLElement>) {
                const b = alle.find((q) => q.nokkel === lapp.dataset.bunke);
                if (b) V.set(b.x, s.gulv(b.x, b.z) + 1.3, b.z).project(kam);
                const synes = !!b && V.z < 1 && Math.abs(V.x) < 1 && Math.abs(V.y) < 1;
                lapp.style.opacity = synes ? '1' : '0';
                if (synes)
                    lapp.style.transform = `translate(${((V.x + 1) / 2) * el.clientWidth}px, ${((1 - V.y) / 2) * el.clientHeight}px) translate(-50%, -100%)`;
            }
            // Noen har kommet nær nok, eller gått for langt unna.
            if (alle.length !== el.children.length) s.tavle.endret();
        };
        ramme = requestAnimationFrame(flytt);
        return () => cancelAnimationFrame(ramme);
    }, [s]);
    return (
        <div ref={boks} className="taake-bakkelapper">
            {bunkene(s).map((b) => (
                <div key={b.nokkel} data-bunke={b.nokkel}>
                    {b.ting.slice(0, PLASS).map(([t, n]) => (
                        <span key={t}>
                            <img src={ikon[t]} alt={TING[t].navn} />
                            {n > 1 && <b>{n}</b>}
                        </span>
                    ))}
                    {b.ting.length === 1 && <em>{TING[b.ting[0][0]].navn}</em>}
                    {b.ting.length > PLASS && <em>+{b.ting.length - PLASS}</em>}
                </div>
            ))}
        </div>
    );
};
