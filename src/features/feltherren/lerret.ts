import { useEffect, type RefObject } from 'react';

/** Lerretet følger størrelsen på skjermen. */
export const useLerret = (ref: RefObject<HTMLCanvasElement | null>) =>
    useEffect(() => {
        const lerret = ref.current!;
        const vakt = new ResizeObserver(() => {
            const tetthet = Math.min(2, window.devicePixelRatio || 1);
            lerret.width = Math.max(1, Math.round(lerret.clientWidth * tetthet));
            lerret.height = Math.max(1, Math.round(lerret.clientHeight * tetthet));
        });
        vakt.observe(lerret);
        return () => vakt.disconnect();
    }, [ref]);
