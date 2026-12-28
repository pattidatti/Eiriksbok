import { useEffect, useRef, type PointerEvent, type RefObject } from 'react';
import { drag } from './hooks';

/* Zoom og blaing i alt som har en takt-linje øverst: tidslinja og tonene. */

/** Lager en funksjon som zoomer rundt stedet `x` punkter fra venstre kant. */
export type ZoomAround = (x: number) => (ratio: number) => void;

/** Så mange punkter må pekeren dras for å doble størrelsen. */
const DOUBLE = 90;
const ratioOf = (dy: number) => 2 ** (dy / DOUBLE);

interface RulerDrag {
    box: HTMLElement;
    zoomAround: ZoomAround;
    /** Et klikk uten å dra. */
    onClick: () => void;
}

/** Dra ned for å zoome inn, opp for å zoome ut, og til siden for å bla. Som i Ableton. */
export function dragRuler(event: PointerEvent, { box, zoomAround, onClick }: RulerDrag): void {
    const x = event.clientX - box.getBoundingClientRect().left;
    let lastX = 0;
    let lastY = 0;
    // Den første bevegelsen bestemmer. Da blir det ikke zoom når eleven bare vil bla.
    let way: 'zoom' | 'bla' | null = null;
    drag(
        event,
        (dx, dy) => {
            way ??= Math.abs(dy) > Math.abs(dx) ? 'zoom' : 'bla';
            if (way === 'zoom') zoomAround(x + dx)(ratioOf(dy - lastY));
            // Etter at zoomen er i gang, kan eleven også dra til siden.
            box.scrollLeft -= dx - lastX;
            lastX = dx;
            lastY = dy;
        },
        (moved) => {
            if (!moved) onClick();
        }
    );
}

/** Midterste museknapp, eller Ctrl + Alt og dra, flytter hele flaten. */
export function dragSurface(event: PointerEvent, box: HTMLElement): boolean {
    if (event.button !== 1 && !(event.button === 0 && event.altKey && event.ctrlKey)) return false;
    event.preventDefault();
    event.stopPropagation();
    const { scrollLeft, scrollTop } = box;
    const { clientX, clientY, pointerId } = event;
    drag({ clientX, clientY, pointerId, button: 0 } as PointerEvent, (dx, dy) => {
        box.scrollLeft = scrollLeft - dx;
        box.scrollTop = scrollTop - dy;
    });
    return true;
}

interface WheelOptions {
    zoomAround: ZoomAround;
    /** Alt og hjulet: høyere eller lavere spor. */
    onHeight?: (ratio: number) => void;
    /** Bla til siden over takt-linja, og når det ikke er noe å bla nedover til. */
    sideways: (target: Element) => boolean;
}

/** Hjulet på musa. Ctrl zoomer, Shift blar til siden. */
export function useWheel(box: RefObject<HTMLElement | null>, options: WheelOptions): void {
    const latest = useRef(options);
    useEffect(() => {
        latest.current = options;
    });
    useEffect(() => {
        const el = box.current;
        if (!el) return;
        const wheel = (e: WheelEvent) => {
            const { zoomAround, onHeight, sideways } = latest.current;
            const step = e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY;
            if (e.ctrlKey || e.metaKey) {
                e.preventDefault();
                // Klyping på pekeplata kommer som mange små steg, hjulet som få store.
                const by = Math.max(-60, Math.min(60, step));
                zoomAround(e.clientX - el.getBoundingClientRect().left)(2 ** (-by / 150));
            } else if (e.altKey && onHeight) {
                e.preventDefault();
                onHeight(step < 0 ? 1.12 : 1 / 1.12);
            } else if (e.shiftKey || (sideways(e.target as Element) && !e.deltaX)) {
                e.preventDefault();
                el.scrollLeft += step || e.deltaX;
            }
        };
        el.addEventListener('wheel', wheel, { passive: false });
        return () => el.removeEventListener('wheel', wheel);
    }, [box]);
}
