// Et ridedyr på sida i boka. Det du har, trasker på stedet. Det du ikke har, er en skygge i blekk.

import { useLayoutEffect, useRef } from 'react';
import type { Ridedyrid } from '../regler/ridedyr';
import type { Trinn } from '../regler/ting';
import { RUTER, dyrebilde, dyreklar, steget } from '../scene/dyrebilder';
import type { Spill } from '../spill';
import { etterTur, skarphet } from './lerret';

const SKYGGE = '#2a1c18',
    /** De små bildene i hylla. De er like hver gang. */
    ferdige = new Map<string, HTMLCanvasElement>();
export const Dyrebilde = ({
    s,
    id,
    sal,
    har,
    stor,
}: {
    s: Spill;
    id: Ridedyrid;
    sal: Trinn | null;
    har: boolean;
    /** Det store bildet, der dyret går. */
    stor?: boolean;
}) => {
    const el = useRef<HTMLCanvasElement>(null),
        farge = s.jeg.f.kjole,
        merke = `${id} ${har ? sal : 'nei'} ${farge.getHexString()}`;
    useLayoutEffect(() => {
        const c = el.current!,
            q = Math.min(stor ? 1.5 : 2, skarphet()),
            b = Math.round(c.clientWidth * q),
            h = Math.round(c.clientHeight * q),
            k = `${merke} ${b}`;
        if (!b || !h) return;
        let borte = false,
            bilde = 0;
        const lag = (fase: number | null) =>
                dyrebilde(s.tegner, {
                    id,
                    sal: har ? sal : null,
                    farge,
                    b,
                    h,
                    fase,
                    skygge: har ? null : SKYGGE,
                    fyll: !stor,
                }),
            vis = (t: HTMLCanvasElement) => {
                c.width = b;
                c.height = h;
                c.getContext('2d')!.drawImage(t, 0, 0);
                c.classList.add('klar');
            },
            tegn = () => {
                if (borte) return;
                // Formen bygges i en egen tråd. Bildet venter på den, så boka blar lett.
                if (!dyreklar(s.tegner, s.funn.hjelp, id, har ? sal : null))
                    return void setTimeout(tegn, 40);
                const t = (!stor && ferdige.get(k)) || lag(null);
                if (!stor) ferdige.set(k, t);
                vis(t);
                if (stor && har) gaa([]);
            },
            /** Ett nytt bilde om gangen, og når hele steget er tegnet, går dyret. */
            gaa = (l: HTMLCanvasElement[]) => {
                if (borte) return;
                if (l.length < RUTER) {
                    l.push(lag(l.length / RUTER));
                    return etterTur(() => gaa(l));
                }
                const fra = performance.now(),
                    tid = steget(id) * 1000;
                let sist = -1;
                const steg = () => {
                    if (borte) return;
                    const n = Math.floor((((performance.now() - fra) / tid) % 1) * RUTER);
                    if (n !== sist) vis(l[(sist = n)]);
                    bilde = requestAnimationFrame(steg);
                };
                steg();
            };
        const t = ferdige.get(k);
        if (!stor && t) vis(t);
        else etterTur(tegn, stor);
        return () => {
            borte = true;
            cancelAnimationFrame(bilde);
        };
        // Merket sier når noe er nytt. Fargen er det samme objektet hele tida.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [s, merke, stor]);
    return <canvas ref={el} />;
};
