import { useEffect, useRef } from 'react';

/** Mellomrom starter og stopper, bortsett fra når eleven skriver eller står på en knapp. */
export function useSpaceKey(action: () => void) {
    const latest = useRef(action);
    useEffect(() => {
        latest.current = action;
    });
    useEffect(() => {
        const listen = (e: KeyboardEvent) => {
            if (e.code !== 'Space' || e.repeat) return;
            const target = e.target instanceof HTMLElement ? e.target : null;
            if (target?.closest('input, textarea, select, button, a, [role="button"]')) return;
            e.preventDefault();
            latest.current();
        };
        window.addEventListener('keydown', listen);
        return () => window.removeEventListener('keydown', listen);
    }, []);
}
