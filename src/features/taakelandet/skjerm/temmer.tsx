// Balansen mens du temmer et dyr: en bue med en nål. Pila på den siden du må styre mot, lyser. Rundt buen ser du
// hvor lenge det er igjen. På skjerm uten tastatur er pilene knapper.

import { useEffect, useRef } from 'react';
import { useVelg } from '../brukspill';
import { Tegn } from '../drakt/tegn';
import type { Spill } from '../spill';

/** Buen: midten nede, og hvor langt ut til siden nålen går. */
const R = 78,
    VID = 62,
    punkt = (v: number, r = R) => {
        const a = (v * Math.PI) / 180;
        return `${(100 + Math.sin(a) * r).toFixed(1)} ${(100 - Math.cos(a) * r).toFixed(1)}`;
    },
    bue = (fra: number, til: number, r = R) => `M${punkt(fra, r)}A${r} ${r} 0 0 1 ${punkt(til, r)}`;
const Maaler = ({ s, beroring }: { s: Spill; beroring: boolean }) => {
    const naal = useRef<SVGGElement>(null),
        igjen = useRef<SVGPathElement>(null),
        v = useRef<HTMLButtonElement>(null),
        h = useRef<HTMLButtonElement>(null),
        alt = useRef<HTMLDivElement>(null);
    useEffect(() => {
        let r = 0;
        const l = () => {
            r = requestAnimationFrame(l);
            const q = s.temming.b;
            if (!q) return;
            naal.current?.setAttribute('transform', `rotate(${(q.b * VID).toFixed(1)} 100 100)`);
            igjen.current?.setAttribute('stroke-dashoffset', String(1 - s.temming.del));
            const ut = q.b + q.v * 0.12;
            v.current?.classList.toggle('naa', ut > 0.16);
            h.current?.classList.toggle('naa', ut < -0.16);
            alt.current?.classList.toggle('fare', Math.abs(q.b) > 0.6);
        };
        l();
        return () => cancelAnimationFrame(r);
    }, [s]);
    const pil = (side: -1 | 1) => ({
        type: 'button' as const,
        'aria-label': side < 0 ? 'Len deg til venstre' : 'Len deg til høyre',
        onPointerDown: (e: React.PointerEvent) => {
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            s.temming.pil = side;
        },
        onPointerUp: () => (s.temming.pil = 0),
        onPointerCancel: () => (s.temming.pil = 0),
    });
    return (
        <div className={`taake-temmer ${beroring ? 'finger' : ''}`} ref={alt}>
            <button ref={v} {...pil(-1)}>
                {beroring ? <Tegn n="venstre" /> : <kbd>A</kbd>}
            </button>
            <svg viewBox="0 0 200 112" aria-hidden="true">
                <path d={bue(-VID - 6, VID + 6)} className="bak" />
                <path d={bue(-VID, -VID * 0.6)} className="ute" />
                <path d={bue(VID * 0.6, VID)} className="ute" />
                <path d={bue(-VID * 0.3, VID * 0.3)} className="trygt" />
                <path d={bue(-VID, VID, 94)} className="tid" pathLength={1} />
                <path
                    ref={igjen}
                    d={bue(-VID, VID, 94)}
                    className="tid gaatt"
                    pathLength={1}
                    strokeDasharray="1 1"
                    strokeDashoffset={1}
                />
                <g ref={naal}>
                    <path d="M100 96L100 28" className="naal" />
                    <circle cx="100" cy="24" r="8" className="hode" />
                </g>
            </svg>
            <button ref={h} {...pil(1)}>
                {beroring ? <Tegn n="hoyre" /> : <kbd>D</kbd>}
            </button>
        </div>
    );
};
export const Temmer = ({ s, beroring }: { s: Spill; beroring: boolean }) =>
    useVelg(s, (q) => q.temming.paa) && <Maaler s={s} beroring={beroring} />;
