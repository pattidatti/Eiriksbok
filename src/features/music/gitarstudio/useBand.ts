import { useEffect, useRef, useState } from 'react';
import { startBand, type Jam, type Place } from './band';

/** Bandet i React. Endringer i `jam` høres fra neste åttedel. */
export function useBand(jam: Jam) {
    const [playing, setPlaying] = useState(false);
    const [place, setPlace] = useState<Place | null>(null);
    const jamRef = useRef(jam);
    const stopRef = useRef<(() => void) | null>(null);

    useEffect(() => {
        jamRef.current = jam;
    }, [jam]);
    useEffect(() => () => stopRef.current?.(), []);

    const stop = () => {
        stopRef.current?.();
        stopRef.current = null;
        setPlaying(false);
        setPlace(null);
    };

    const play = (
        options: { bars?: number; onStart?: (time: number) => void; onEnd?: () => void } = {}
    ) => {
        stopRef.current?.();
        setPlaying(true);
        stopRef.current = startBand({
            ...options,
            getJam: () => jamRef.current,
            onPlace: setPlace,
            onEnd: () => {
                stop();
                options.onEnd?.();
            },
        });
    };

    return { playing, place, play, stop };
}
