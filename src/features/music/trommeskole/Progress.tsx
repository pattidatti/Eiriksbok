import { useEffect, useRef } from 'react';
import type { Practice } from './practice';

/** Tynn strek over scenen som viser hvor langt runden er kommet. */
export function Progress({ practice }: { practice: Practice }) {
    const barRef = useRef<HTMLSpanElement>(null);
    useEffect(() => {
        let frame = 0;
        const draw = () => {
            if (barRef.current) barRef.current.style.transform = `scaleX(${practice.progress()})`;
            frame = requestAnimationFrame(draw);
        };
        frame = requestAnimationFrame(draw);
        return () => cancelAnimationFrame(frame);
    }, [practice]);
    return (
        <span className="block h-1 bg-white/12" aria-hidden="true">
            <span ref={barRef} className="block h-full origin-left scale-x-0 bg-gul" />
        </span>
    );
}
