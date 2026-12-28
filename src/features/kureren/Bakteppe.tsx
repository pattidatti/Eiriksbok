// Byen bak menyen: vaktene går rundene sine i natta, akkurat som i spillet.

import { useEffect, useRef } from 'react';
import { nattbrett } from './netter';
import { Scene } from './scene';
import { lagNatt, STEG, stegVakt } from './sim';

export function Bakteppe() {
    const lerret = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const c = lerret.current!;
        const rolig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        // Uten mål og steiner er det bare byen og folkene igjen.
        const n = lagNatt({ ...nattbrett({ levert: [] }), etapper: [], steiner: 0 });
        // Kureren venter i et portrom, der ingen vakt går.
        Object.assign(n.spiller, { x: 15.5, y: 4.5, vinkel: 0 });
        n.pakke = true;
        const scene = new Scene(n.brett.by);
        let forrige = performance.now();
        let rest = 0;
        let id = 0;
        const ramme = (naa: number) => {
            id = requestAnimationFrame(ramme);
            rest += Math.min(0.1, (naa - forrige) / 1000);
            forrige = naa;
            while (!rolig && rest >= STEG) {
                rest -= STEG;
                n.tid += STEG;
                for (const v of n.vakter) stegVakt(n, v, STEG, true);
            }
            // Menyen ligger nederst, så byen midtstilles i det som er over.
            const [b, h] = [c.clientWidth, c.clientHeight];
            scene.tegn(c, n, [], false, 0, h < 500 ? 0 : h * (h > b ? 0.55 : 0.4));
        };
        id = requestAnimationFrame(ramme);
        return () => cancelAnimationFrame(id);
    }, []);
    return <canvas ref={lerret} className="absolute inset-0 h-full w-full" aria-hidden />;
}
