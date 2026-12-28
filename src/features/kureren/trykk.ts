import type { MouseEvent, PointerEvent } from 'react';

let sist = 0;

/**
 * Knapper som svarer idet fingeren slippes. Nettleseren kan svelge klikket rett etter et drag.
 * Klikket som eventuelt kommer etterpå, hoppes over, så ingenting skjer to ganger.
 */
export const trykk = (gjor: () => void) => ({
    onPointerUp: (e: PointerEvent<HTMLButtonElement>) => {
        if (e.pointerType === 'mouse' || e.currentTarget.disabled) return;
        const r = e.currentTarget.getBoundingClientRect();
        const inne =
            e.clientX >= r.left &&
            e.clientX <= r.right &&
            e.clientY >= r.top &&
            e.clientY <= r.bottom;
        if (!inne) return;
        sist = performance.now();
        gjor();
    },
    onClick: (e: MouseEvent<HTMLButtonElement>) => {
        e.currentTarget.blur();
        if (performance.now() - sist > 600) gjor();
    },
});
