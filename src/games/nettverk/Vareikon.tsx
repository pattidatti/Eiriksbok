import { useEffect, useRef } from 'react';
import type { Byggslag, SildVare } from './sild';
import { tegnBygg, tegnSildvare } from './sildTegn';

/** En vare eller et bygg, tegnet med de samme strekene som på kartet. */
export function Vareikon({ vare, bygg, str }: { vare?: SildVare; bygg?: Byggslag; str: number }) {
    const ref = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const l = ref.current;
        const c = l?.getContext('2d');
        if (!l || !c) return;
        const k = Math.min(2, window.devicePixelRatio || 1);
        l.width = l.height = str * k;
        c.setTransform(k, 0, 0, k, (str * k) / 2, (str * k) / 2);
        if (vare) tegnSildvare(c, vare, str * 0.4);
        if (bygg) {
            const s = str / 76;
            c.scale(s, s);
            c.translate(0, 4);
            tegnBygg(c, bygg, k * s, 1);
        }
    }, [vare, bygg, str]);
    return (
        <canvas ref={ref} style={{ width: str, height: str }} className="shrink-0" aria-hidden />
    );
}
