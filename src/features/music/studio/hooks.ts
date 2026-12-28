import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import { heardBeat } from './engine';
import { useStudio } from './store';

/** Kaller `draw` med stedet i låta for hvert bilde, uten å tegne hele siden på nytt. */
export function usePlayhead(draw: (beat: number, moving: boolean) => void): void {
    const moving = useStudio((s) => s.mode !== 'stopp');
    const cursor = useStudio((s) => s.cursor);
    const latest = useRef(draw);
    useEffect(() => {
        latest.current = draw;
        if (!moving) draw(cursor, false);
    });
    useEffect(() => {
        if (!moving) return;
        let frame = 0;
        const loop = () => {
            latest.current(heardBeat(), true);
            frame = requestAnimationFrame(loop);
        };
        frame = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(frame);
    }, [moving]);
}

/** Følger pekeren fra den trykkes ned til den slippes. */
export function drag(
    event: ReactPointerEvent,
    onMove: (dx: number, dy: number, event: PointerEvent) => void,
    onEnd?: (moved: boolean) => void
): void {
    if (event.button !== 0) return;
    const { clientX, clientY, pointerId } = event;
    let moved = false;
    const move = (e: PointerEvent) => {
        if (e.pointerId !== pointerId) return;
        const [dx, dy] = [e.clientX - clientX, e.clientY - clientY];
        // Et lite rykk i pekeplata skal ikke flytte noe.
        if (!moved && Math.hypot(dx, dy) < 4) return;
        moved = true;
        onMove(dx, dy, e);
    };
    const end = (e: PointerEvent) => {
        if (e.pointerId !== pointerId) return;
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', end);
        window.removeEventListener('pointercancel', end);
        onEnd?.(moved);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
}
