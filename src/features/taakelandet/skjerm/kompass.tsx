// Kompasset er en primstav som glir forbi. Nede i hula viser det hvor langt ned du er.

import { useEffect, useRef } from 'react';
import { useVelg } from '../brukspill';
import { RUNDE } from '../drakt/stoff';
import type { Spill } from '../spill';

const GRAD = RUNDE / 360;
/** Tegnes rett på siden, uten React, for det endrer seg hele tida. */
export const Kompass = ({ s }: { s: Spill }) => {
    const boks = useRef<HTMLDivElement>(null),
        stav = useRef<HTMLDivElement>(null),
        sekk = useRef<HTMLDivElement>(null);
    useEffect(() => {
        let r = 0,
            sist = 1e9,
            bredde = boks.current!.clientWidth;
        const o = new ResizeObserver(() => (bredde = boks.current?.clientWidth ?? bredde));
        o.observe(boks.current!);
        const l = () => {
            r = requestAnimationFrame(l);
            // Nord er mot minus z. Kameraet ser mot (sin v, cos v).
            const v = Math.PI - s.kamera.vend,
                x = -((((v * 180) / Math.PI) % 360) + 360) % 360;
            if (Math.abs(x - sist) > 0.05 && stav.current) {
                sist = x;
                stav.current.style.transform = `translate3d(${(x * GRAD).toFixed(1)}px,0,0)`;
            }
            const h = s.sekkpunkt,
                el = sekk.current;
            if (!el) return;
            el.style.display = h ? '' : 'none';
            if (!h) return;
            const ut = bredde / 2 - 12,
                a =
                    ((((((Math.PI - Math.atan2(h.x - s.jeg.x, h.z - s.jeg.z) - v) * 180) /
                        Math.PI) %
                        360) +
                        540) %
                        360) -
                    180;
            el.style.transform = `translateX(${Math.max(-ut, Math.min(ut, a * GRAD)).toFixed(1)}px)`;
            el.style.opacity = Math.abs(a * GRAD) > ut ? '0.7' : '1';
        };
        l();
        return () => {
            cancelAnimationFrame(r);
            o.disconnect();
        };
    }, [s]);
    return (
        <div className="taake-kompass" ref={boks}>
            <div className="spor">
                <div ref={stav} />
            </div>
            <i className="naa" />
            <div ref={sekk} className="merke" style={{ display: 'none' }}>
                <i />
                <span>Sekken</span>
            </div>
        </div>
    );
};
export const Dybde = ({ s }: { s: Spill }) => {
    const rom = useVelg(s, (q) => q.tavle.s.rom),
        antall = useVelg(s, (q) => q.hule?.h.antall ?? 12),
        dypest = useVelg(s, (q) => q.hule?.dypest ?? 0),
        sekk = useVelg(s, (q) => q.sekkrom);
    return (
        <div className="taake-rom">
            <div>
                {Array.from({ length: antall }, (_, i) => (
                    <i
                        key={i}
                        className={`${i + 1 === rom ? 'her' : i + 1 <= dypest ? 'vaert' : ''} ${i + 1 === sekk ? 'sekk' : ''}`}
                    />
                ))}
            </div>
            <span>{sekk && sekk !== rom ? `Sekken: rom ${sekk}` : `Rom ${rom} av ${antall}`}</span>
        </div>
    );
};
