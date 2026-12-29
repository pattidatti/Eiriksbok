import { useEffect, useRef } from 'react';
import { heardBeat, isRunning } from './engine';
import { onPulse } from './pulse';

interface BlinkProps {
    /** Hvor stor del av slaget lyset er på. */
    share?: number;
    className: string;
}

/** Et lys som blinker i takt med låta. Slukket når ingenting spiller. */
export function Blink({ share = 0.5, className }: BlinkProps) {
    const light = useRef<HTMLSpanElement>(null);
    useEffect(() => {
        let was = false;
        return onPulse(() => {
            const beat = heardBeat();
            const on = isRunning() && beat >= 0 && beat % 1 < share;
            if (on === was || !light.current) return;
            was = on;
            light.current.style.opacity = on ? '1' : '0';
        });
    }, [share]);
    return (
        <span
            ref={light}
            data-blink
            aria-hidden
            style={{ opacity: 0 }}
            className={`pointer-events-none absolute transition-opacity duration-100 ${className}`}
        />
    );
}
