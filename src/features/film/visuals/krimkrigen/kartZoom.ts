import { useEffect, useMemo, useRef, useState } from 'react';
import { animate } from 'framer-motion';
import { geoMercator, geoPath } from 'd3-geo';
import type { LngLat } from '../../kart/grenser';

/** Kartet i Krimkrigen-filmen: ett fast grunnkart som glir mot et utsnitt per beat. */

export const B = 1600;
export const H = 900;
export type Ramme = [LngLat, LngLat];

export function useKartutsnitt(grunn: Ramme, utsnitt: Ramme, playing: boolean) {
    const nokkel = grunn.flat().join(',');
    const proj = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [0, 0],
                    [B, H],
                ],
                { type: 'MultiPoint', coordinates: grunn } as never
            ),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [nokkel]
    );
    const sti = useMemo(() => geoPath(proj), [proj]);
    const p = (ll: LngLat) => proj(ll) as [number, number];
    const a = p(utsnitt[0]);
    const b = p(utsnitt[1]);
    const mx = (a[0] + b[0]) / 2;
    const my = (a[1] + b[1]) / 2;
    const mw = Math.max(Math.abs(b[0] - a[0]), (Math.abs(b[1] - a[1]) * B) / H);
    const [vindu, setVindu] = useState({ x: mx, y: my, w: mw });
    const naa = useRef(vindu);
    useEffect(() => {
        const fra = naa.current;
        if (fra.x === mx && fra.y === my && fra.w === mw) return;
        const c = animate(0, 1, {
            duration: playing ? 2.2 : 0.01,
            ease: 'easeInOut',
            onUpdate: (k) => {
                const ny = {
                    x: fra.x + (mx - fra.x) * k,
                    y: fra.y + (my - fra.y) * k,
                    w: fra.w * (mw / fra.w) ** k,
                };
                naa.current = ny;
                setVindu(ny);
            },
        });
        return () => c.stop();
    }, [mx, my, mw, playing]);
    const kk = B / vindu.w;
    return {
        sti,
        kk,
        transform: `translate(${B / 2} ${H / 2}) scale(${kk}) translate(${-vindu.x} ${-vindu.y})`,
        skjerm: (ll: LngLat): [number, number] => {
            const [x, y] = p(ll);
            return [B / 2 + (x - vindu.x) * kk, H / 2 + (y - vindu.y) * kk];
        },
        omriss: (pts: LngLat[]) => `M ${pts.map((ll) => p(ll).join(' ')).join(' L ')} Z`,
    };
}
