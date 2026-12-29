// Et lite bilde av en ting i samlingen. Det du ikke har funnet, er en skygge i blekk.

import { useLayoutEffect, useRef } from 'react';
import type { Skatteting } from '../regler/skatter';
import { skattbilde } from '../scene/skattebilder';
import { gjorKlar } from '../scene/stas';
import type { Spill } from '../spill';
import { etterTur, skarphet } from './lerret';

const ferdige = new Map<string, HTMLCanvasElement>();
export const Skattbilde = ({ s, q, har }: { s: Spill; q: Skatteting; har: boolean }) => {
    const el = useRef<HTMLCanvasElement>(null);
    useLayoutEffect(() => {
        const c = el.current!,
            S = Math.round(c.clientWidth * skarphet()),
            k = `${q.id} ${har} ${S}`;
        if (!S) return;
        let borte = false,
            igjen = 90;
        const vis = () => {
            if (borte) return;
            // Formen bygges i en egen tråd. Bildet venter på den, så boka blar lett.
            if (!ferdige.has(k) && !gjorKlar(q, [0]) && igjen-- > 0) return etterTur(vis);
            const t = ferdige.get(k) ?? skattbilde(s.tegner, q, S, har ? null : '#2a1c18');
            ferdige.set(k, t);
            c.width = c.height = S;
            c.getContext('2d')!.drawImage(t, 0, 0);
            c.classList.add('klar');
        };
        if (ferdige.has(k)) vis();
        else {
            gjorKlar(q, [0]);
            etterTur(vis);
        }
        return () => {
            borte = true;
        };
    }, [s, q, har]);
    return <canvas ref={el} />;
};
