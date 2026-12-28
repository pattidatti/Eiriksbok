import type { MouseEvent, PointerEvent } from 'react';

let sist = { tid: -9999, x: 0, y: 0 };

/** Er dette klikket bare en rest av trykket som nettopp ble brukt? */
const rest = (e: MouseEvent) =>
    performance.now() - sist.tid < 600 && Math.hypot(e.clientX - sist.x, e.clientY - sist.y) < 24;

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
        sist = { tid: performance.now(), x: e.clientX, y: e.clientY };
        gjor();
    },
    onClick: (e: MouseEvent<HTMLButtonElement>) => {
        e.currentTarget.blur();
        if (!rest(e)) gjor();
    },
});

/** Vanlig klikk, for lister som kan rulles. Hopper over klikket som henger igjen etter `trykk`. */
export const klikk = (gjor: () => void) => (e: MouseEvent) => {
    if (!rest(e)) gjor();
};
