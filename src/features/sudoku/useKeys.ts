import { useEffect, useRef } from 'react';

interface Keys {
    onDigit?: (digit: number) => void;
    onErase?: () => void;
    onUndo?: () => void;
    onPencil?: () => void;
}

/** Tastaturet på en Chromebook: tall, visk, angre og blyant (N). Pilene styres av brettet. */
export function useKeys(keys: Keys) {
    const latest = useRef(keys);
    useEffect(() => {
        latest.current = keys;
    });
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            const { onDigit, onErase, onUndo, onPencil } = latest.current;
            const key = event.key.toLowerCase();
            if (key === 'z' && (event.ctrlKey || event.metaKey)) {
                event.preventDefault();
                onUndo?.();
                return;
            }
            if (event.ctrlKey || event.metaKey || event.altKey) return;
            if (/^[1-9]$/.test(key)) onDigit?.(Number(key));
            else if (key === 'backspace' || key === 'delete') onErase?.();
            else if (key === 'n') onPencil?.();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);
}
