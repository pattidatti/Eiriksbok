// Eleven selv, stor på sida i boka, med klærne og våpenet hen har nå.

import { useLayoutEffect, useRef } from 'react';
import type { PaaSpor } from '../regler/skatter';
import { selvbilde } from '../scene/selvbilde';
import type { Spill } from '../spill';
import { etterTur, skarphet } from './lerret';

/** `vis` er det du ser på akkurat nå. Sitter det på ryggen, snur figuren seg. */
export const Meg = ({ s, vis }: { s: Spill; vis?: PaaSpor }) => {
    const el = useRef<HTMLCanvasElement>(null),
        { utseende, utstyr, paa, navn } = s.sp,
        merke = `${utseende} ${Object.values(utstyr).join()} ${paa} ${vis}`;
    useLayoutEffect(() => {
        const c = el.current!,
            q = Math.min(2, skarphet()),
            b = Math.round(c.clientWidth * q),
            h = Math.round(c.clientHeight * q);
        if (!b || !h) return;
        let borte = false;
        const tegn = () => {
            if (borte) return;
            const t = selvbilde(s.tegner, { utseende, utstyr, paa }, b, h, vis);
            if (!t) return void setTimeout(tegn, 200);
            c.width = b;
            c.height = h;
            c.getContext('2d')!.drawImage(t, 0, 0);
            c.classList.add('klar');
        };
        etterTur(tegn, true);
        return () => {
            borte = true;
        };
        // Utstyret er det samme objektet hele tida. Merket sier når noe i det er nytt.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [s, merke]);
    return (
        <figure role="img" aria-label={navn}>
            <canvas ref={el} />
        </figure>
    );
};
