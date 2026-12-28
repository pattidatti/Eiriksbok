import { useEffect, useRef, type MouseEvent, type PointerEvent, type RefObject } from 'react';
import { drag } from './hooks';

/*
 * Fingre på skjermen. Et sveip skal rulle, et trykk skal velge, og å holde inne skal løfte.
 * Slipper eleven uten å flytte, kommer den samme menyen som ved høyreklikk.
 */

const HOLD_MS = 380;
const SLIP = 9;

let last = 'mouse';
let lifted = false;
let swallow = false;

export const isFinger = (event: { pointerType: string }) => event.pointerType !== 'mouse';
/** Om det siste som traff skjermen, var en finger. */
export const wasFinger = () => last !== 'mouse';

const buzz = () => navigator.vibrate?.(12);

/** Åpner høyreklikk-menyen til det som ligger under fingeren. Sier fra om det fantes en. */
function openMenu(target: Element, clientX: number, clientY: number): boolean {
    const event = { bubbles: true, cancelable: true, clientX, clientY };
    return !target.dispatchEvent(new window.MouseEvent('contextmenu', event));
}

interface Hold {
    x: number;
    y: number;
    id: number;
    onHold: () => void;
    onTap?: () => void;
    /** Kalles når fingeren slippes etter at den har holdt inne. */
    onRelease?: () => void;
}

/** Venter til fingeren har ligget stille. Ruller eller knipes det i stedet, skjer ingenting. */
function waitForHold({ x, y, id, onHold, onTap, onRelease }: Hold): void {
    let held = false;
    let over = false;
    const timer = window.setTimeout(() => {
        held = true;
        window.removeEventListener('pointermove', move);
        onHold();
    }, HOLD_MS);
    const done = () => {
        over = true;
        window.clearTimeout(timer);
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', cancel);
        window.removeEventListener('pointerdown', more, true);
    };
    const move = (e: globalThis.PointerEvent) => {
        if (e.pointerId === id && Math.hypot(e.clientX - x, e.clientY - y) > SLIP) done();
    };
    const up = (e: globalThis.PointerEvent) => {
        if (e.pointerId !== id) return;
        done();
        if (held) onRelease?.();
        else onTap?.();
    };
    const cancel = (e: globalThis.PointerEvent) => {
        if (e.pointerId !== id) return;
        done();
        if (held) onRelease?.();
    };
    // Finger nummer to betyr at eleven vil zoome.
    const more = (e: globalThis.PointerEvent) => {
        if (e.pointerId !== id && !held) done();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    // Etter dette trykket, så det ikke teller som finger nummer to.
    window.setTimeout(() => over || window.addEventListener('pointerdown', more, true));
}

interface Grab {
    /** Det som skjer med en gang noe tas i, som å velge klippet. */
    start?: () => void;
    move: (dx: number, dy: number, event: globalThis.PointerEvent) => void;
    end?: (moved: boolean) => void;
    /** Et kort trykk med fingeren, etter `start`. */
    tap?: () => void;
}

/**
 * Som `drag`, men lar fingeren rulle. Med mus starter draget med en gang, med finger først når
 * den har holdt inne. Elementet må ha `data-hold`, så menyen ikke kommer før fingeren slippes.
 */
export function grab(event: PointerEvent, { start, move, end, tap }: Grab): void {
    if (event.button !== 0) return;
    if (!isFinger(event)) {
        start?.();
        drag(event, move, end);
        return;
    }
    const { clientX, clientY, pointerId, button } = event;
    const target = event.target as Element;
    let moved = false;
    waitForHold({
        x: clientX,
        y: clientY,
        id: pointerId,
        onTap: () => {
            start?.();
            tap?.();
            end?.(false);
        },
        onHold: () => {
            lifted = true;
            buzz();
            start?.();
            drag(
                { clientX, clientY, pointerId, button } as PointerEvent,
                (dx, dy, e) => {
                    moved = true;
                    move(dx, dy, e);
                },
                end
            );
        },
        onRelease: () => {
            lifted = false;
            swallow = true;
            if (!moved) openMenu(target, clientX, clientY);
        },
    });
}

/** En knapp som svarer med en gang på mus, og først når fingeren slippes. Da kan en rulle over den. */
export const pressing = (run: () => void) => ({
    onPointerDown: (e: PointerEvent) => {
        if (!isFinger(e) && e.button === 0) run();
    },
    onClick: (e: MouseEvent) => {
        if (wasFinger() && e.detail > 0) run();
    },
});

/** Settes på hele Studio. Gir langt trykk alle steder som har en høyreklikk-meny. */
export function useFingers(root: RefObject<HTMLElement | null>): void {
    useEffect(() => {
        const box = root.current;
        if (!box) return;
        const down = (e: globalThis.PointerEvent) => {
            last = e.pointerType || 'mouse';
            swallow = false;
            const target = e.target as Element;
            if (!isFinger(e) || target.closest('[data-hold], input, select, dialog, [role=menu]'))
                return;
            waitForHold({
                x: e.clientX,
                y: e.clientY,
                id: e.pointerId,
                onHold: () => {
                    if (!openMenu(target, e.clientX, e.clientY)) return;
                    swallow = true;
                    buzz();
                },
            });
        };
        const click = (e: globalThis.MouseEvent) => {
            if (!swallow || e.detail === 0) return;
            swallow = false;
            e.stopPropagation();
            e.preventDefault();
        };
        // Android sender sin egen høyreklikk ved langt trykk. Vi har alt laget vår.
        const native = (e: globalThis.MouseEvent) => {
            if (!e.isTrusted || !wasFinger()) return;
            e.preventDefault();
            e.stopPropagation();
        };
        // Må ligge klar før fingeren tar i, ellers ruller siden når noe er løftet.
        const still = (e: TouchEvent) => {
            if (lifted && e.cancelable) e.preventDefault();
        };
        box.addEventListener('pointerdown', down, true);
        box.addEventListener('click', click, true);
        box.addEventListener('contextmenu', native, true);
        box.addEventListener('touchmove', still, { passive: false });
        const page = document.documentElement;
        page.style.overscrollBehavior = 'none';
        return () => {
            box.removeEventListener('pointerdown', down, true);
            box.removeEventListener('click', click, true);
            box.removeEventListener('contextmenu', native, true);
            box.removeEventListener('touchmove', still);
            page.style.overscrollBehavior = '';
            last = 'mouse';
            lifted = false;
        };
    }, [root]);
}

/**
 * Zoom med to fingre. `zoomTo` får forholdet til størrelsen da fingrene tok i, og stedet midt
 * mellom dem, målt fra venstre kant av feltet.
 */
export function usePinch(
    box: RefObject<HTMLElement | null>,
    begin: (x: number) => (ratio: number) => void
): void {
    const latest = useRef(begin);
    useEffect(() => {
        latest.current = begin;
    });
    useEffect(() => {
        const el = box.current;
        if (!el) return;
        let zoomTo: ((ratio: number) => void) | null = null;
        let from = 1;
        const spread = ({ touches: [a, b] }: TouchEvent) => Math.abs(a.clientX - b.clientX) + 40;
        const start = (e: TouchEvent) => {
            zoomTo = null;
            if (e.touches.length !== 2) return;
            const middle = (e.touches[0].clientX + e.touches[1].clientX) / 2;
            from = spread(e);
            zoomTo = latest.current(middle - el.getBoundingClientRect().left);
        };
        const move = (e: TouchEvent) => {
            if (!zoomTo || e.touches.length !== 2) return;
            if (e.cancelable) e.preventDefault();
            zoomTo(spread(e) / from);
        };
        el.addEventListener('touchstart', start, { passive: true });
        el.addEventListener('touchmove', move, { passive: false });
        return () => {
            el.removeEventListener('touchstart', start);
            el.removeEventListener('touchmove', move);
        };
    }, [box]);
}
