import type { PointerEvent } from 'react';
import { drag } from './hooks';

interface ResizerProps {
    title: string;
    /** Loddrett strek flytter bredden, vannrett flytter høyden. */
    upright?: boolean;
    /** Størrelsen nå, i punkter på skjermen. */
    size: () => number;
    onResize: (size: number) => void;
    onReset: () => void;
    /** -1 når feltet vokser mot venstre eller oppover. */
    sign?: 1 | -1;
    className?: string;
}

/** Kanten av et felt. Dra for å endre størrelsen, dobbeltklikk for den vanlige. */
export function Resizer(props: ResizerProps) {
    const { title, upright, size, onResize, onReset, sign = 1, className = '' } = props;
    const start = (event: PointerEvent) => {
        event.stopPropagation();
        const from = size();
        drag(event, (dx, dy) => onResize(from + sign * (upright ? dx : dy)));
    };
    return (
        <span
            role="separator"
            aria-orientation={upright ? 'vertical' : 'horizontal'}
            title={`${title}. Dobbeltklikk for vanlig størrelse.`}
            onPointerDown={start}
            onDoubleClick={(e) => {
                e.stopPropagation();
                onReset();
            }}
            className={`absolute z-30 touch-none transition-colors hover:bg-aksent/60 active:bg-aksent ${upright ? 'inset-y-0 w-1.5 cursor-ew-resize' : 'inset-x-0 h-1.5 cursor-ns-resize'} ${className}`}
        />
    );
}
