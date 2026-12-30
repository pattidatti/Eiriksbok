import {
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    type PointerEvent as ReactPointerEvent,
    type RefObject,
} from 'react';
import { heardBeat, liveTracks } from './engine';
import type { Clip } from './model';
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

/** Skriver tekst bare når den er ny. Ellers må nettleseren regne ut plasseringen på nytt hver gang. */
export function write(el: HTMLElement | null, text: string): void {
    if (el && el.textContent !== text) el.textContent = text;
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

/** Hvor i mønsteret et klipp er akkurat nå, i slag. null når klippet ikke spiller. */
export function placeIn(trackId: string, clip: Clip, beat: number): number | null {
    const live = liveTracks().get(trackId)?.now;
    if (live) {
        return live.clipId === clip.id && beat >= live.start
            ? (beat - live.start) % clip.src
            : null;
    }
    // Klippene i rutenettet spiller bare når de er startet der.
    const { project } = useStudio.getState();
    const placed = project?.tracks.some((t) => t.clips.some(({ id }) => id === clip.id));
    return placed && beat >= clip.at && beat < clip.at + clip.len
        ? (beat - clip.at) % clip.src
        : null;
}

/** Bredden på innsiden av et felt, uten rullefelt. 0 til det er målt. */
export function useRoom(box: RefObject<HTMLElement | null>): number {
    const [room, setRoom] = useState(0);
    useLayoutEffect(() => {
        const el = box.current;
        if (!el) return;
        const look = () => setRoom(el.clientWidth);
        look();
        const watch = new ResizeObserver(look);
        watch.observe(el);
        return () => watch.disconnect();
    }, [box]);
    return room;
}
