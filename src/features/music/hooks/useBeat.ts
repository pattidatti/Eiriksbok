import { useEffect, useRef, useState } from 'react';
import { audibleTime, type RhythmRun } from '../audio/rhythmTransport';

/** Hvilket slag eleven hører ved `atMs`. 2,5 er midt mellom det tredje og fjerde slaget. */
export function beatAt(run: RhythmRun, delayMs: number, atMs?: number): number {
    return (audibleTime(atMs) - delayMs / 1000 - run.startTime) / run.secondsPerBeat;
}

/**
 * Følger avspillingen. `onFrame` får det nøyaktige slaget for hvert bilde (til animasjon),
 * mens returverdien er hele slag og bare tegner på nytt når slaget skifter.
 */
export function useBeat(
    run: RhythmRun | null,
    delayMs: number,
    onFrame: (beat: number) => void
): number {
    const [beat, setBeat] = useState(-1);
    const latest = useRef(onFrame);
    useEffect(() => {
        latest.current = onFrame;
    });

    useEffect(() => {
        if (!run) return;
        let frame = 0;
        const tick = () => {
            const now = beatAt(run, delayMs);
            setBeat(Math.floor(now));
            frame = requestAnimationFrame(tick);
            latest.current(now);
        };
        frame = requestAnimationFrame(tick);
        return () => {
            cancelAnimationFrame(frame);
            setBeat(-1);
        };
    }, [run, delayMs]);

    return beat;
}
