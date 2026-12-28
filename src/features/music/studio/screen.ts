import { useEffect, useSyncExternalStore } from 'react';
import { useSizes } from './size';

/* Hvilket oppsett skjermen har plass til. Leses på nytt når en Fold åpnes eller telefonen snus. */

/** `bred` er pc. `fold` har to flater over hverandre. De to siste viser én flate om gangen. */
export type Layout = 'bred' | 'fold' | 'mobil' | 'liggende';

const finger = window.matchMedia('(pointer: coarse)');

export function layoutNow(): Layout {
    // Med store knapper er det plass til like lite som på en liten skjerm.
    const { scale } = useSizes.getState();
    const [width, height] = [window.innerWidth / scale, window.innerHeight / scale];
    if (width >= (finger.matches ? 1200 : 1024)) return 'bred';
    if (height < 500) return 'liggende';
    return width >= 600 ? 'fold' : 'mobil';
}

function watch(changed: () => void) {
    window.addEventListener('resize', changed);
    finger.addEventListener('change', changed);
    const stop = useSizes.subscribe(changed);
    return () => {
        stop();
        window.removeEventListener('resize', changed);
        finger.removeEventListener('change', changed);
    };
}

export const useLayoutKind = (): Layout => useSyncExternalStore(watch, layoutNow);
export const useCompact = (): boolean => useLayoutKind() !== 'bred';

interface CloseWatcherLike {
    onclose: (() => void) | null;
    destroy: () => void;
}

/** Tilbakeknappen på telefonen lukker flaten som er åpen, i stedet for hele prosjektet. */
export function useBackCloses(open: boolean, close: () => void): void {
    useEffect(() => {
        const Watcher = (window as unknown as { CloseWatcher?: new () => CloseWatcherLike })
            .CloseWatcher;
        if (!open || !Watcher) return;
        const watcher = new Watcher();
        watcher.onclose = close;
        return () => watcher.destroy();
        // `close` lager vi på nytt hver gang, men den gjør alltid det samme.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);
}
