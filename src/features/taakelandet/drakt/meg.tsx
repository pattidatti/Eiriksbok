// Eleven selv, stor på sida i boka, med klærne og våpenet hen har nå.

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { elevUtseende } from '../scene/figur';
import { plaggbilde, selvbilde, type Selv, type Vis } from '../scene/selvbilde';
import type { Spill } from '../spill';
import { medBue } from '../regler/spiller';
import { etterTur, skarphet } from './lerret';

/**
 * `vis` er det du ser på akkurat nå. Sitter det på ryggen, snur figuren seg. `den` er en annen enn deg selv.
 */
export const Meg = ({
    s,
    vis,
    den,
    navn = s.sp.navn,
}: {
    s: Spill;
    vis?: Vis;
    den?: Selv;
    navn?: string;
}) => {
    const el = useRef<HTMLCanvasElement>(null),
        { utseende, utstyr, paa } = den ?? s.sp,
        bue = den ? den.bue : medBue(s.sp),
        merke = `${JSON.stringify(utseende)} ${Object.values(utstyr).join()} ${paa} ${vis} ${bue}`;
    useLayoutEffect(() => {
        const c = el.current!,
            q = Math.min(2, skarphet()),
            b = Math.round(c.clientWidth * q),
            h = Math.round(c.clientHeight * q);
        if (!b || !h) return;
        let borte = false;
        const tegn = () => {
            if (borte) return;
            // Boka ligger klar bak startskjermen. Bildet av deg venter, så det ikke låser «Spill».
            if (s.bakSkjerm) return void setTimeout(tegn, 150);
            const t = selvbilde(s.tegner, { utseende, utstyr, paa, bue }, b, h, vis);
            if (!t) return void setTimeout(tegn, 60);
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

/** Bildet av det som sitter på en plass. Klærne har fargen til den som har dem på, og `ikon` vises til de er tegnet. */
export const Utstyrsbilde = ({
    s,
    k,
    n,
    utseende,
    ikon,
}: {
    s: Spill;
    k: string;
    n: number;
    utseende: Selv['utseende'];
    ikon: Record<string, string>;
}) => {
    const [tegnet, sett] = useState<{ hva: string; src: string } | null>(null),
        kjole =
            k !== 'klaer'
                ? ''
                : (typeof utseende === 'number' ? elevUtseende(utseende) : utseende).kjole,
        hva = kjole + n;
    useEffect(() => {
        if (!kjole) return;
        let borte = false;
        const tegn = () => {
            if (borte) return;
            const src = plaggbilde(s.tegner, kjole, n);
            if (src) sett({ hva, src });
            else setTimeout(tegn, 60);
        };
        etterTur(tegn, true);
        return () => {
            borte = true;
        };
    }, [s, kjole, n, hva]);
    return <img src={tegnet?.hva === hva ? tegnet.src : ikon[`${k}${n}`]} alt="" />;
};
