import { useCallback, useEffect, useRef, useState } from 'react';
import * as Tone from 'tone';
import { playHit } from '../audio/drumKit';
import { audibleTime, ensureAudioReady, stopRun } from '../audio/rhythmTransport';
import { DRUMS, stepCount, type Rhythm } from './rhythms';

/** Stopper den som spiller nå. Bare ett rutenett på siden låter om gangen. */
let stopCurrent: (() => void) | null = null;

/**
 * Spiller en takt i ring på lydkortets klokke. Rytmen leses på nytt for hver rute, så endringer
 * høres med en gang.
 */
export function useDrumLoop(rhythm: Rhythm) {
    const [playing, setPlaying] = useState(false);
    /** Ruta eleven hører nå. */
    const [step, setStep] = useState<number | null>(null);
    const rhythmRef = useRef(rhythm);
    const stopRef = useRef<(() => void) | null>(null);

    useEffect(() => {
        rhythmRef.current = rhythm;
    }, [rhythm]);

    const stop = useCallback(() => stopRef.current?.(), []);
    useEffect(() => stop, [stop]);

    const play = useCallback(async () => {
        stopCurrent?.();
        let frame = 0;
        let active = true;
        const end = () => {
            if (!active) return;
            active = false;
            cancelAnimationFrame(frame);
            stopRun();
            stopCurrent = null;
            stopRef.current = null;
            setPlaying(false);
            setStep(null);
        };
        stopCurrent = end;
        stopRef.current = end;
        setPlaying(true);

        await ensureAudioReady();
        if (!active) return;
        stopRun();

        const transport = Tone.getTransport();
        const queue: { time: number; step: number }[] = [];
        let next = 0;
        const tick = (time: number) => {
            const now = rhythmRef.current;
            const at = next % stepCount(now);
            DRUMS.forEach(({ id }) => {
                // Hi-hat mellom slagene er svakere, slik en trommeslager spiller den.
                if (now.hits[id].includes(at)) {
                    playHit(id, time, id === 'hat' && at % now.perBeat ? 0.55 : 1);
                }
            });
            queue.push({ time, step: at });
            next = at + 1;
            transport.schedule(tick, transport.getSecondsAtTime(time) + 60 / now.bpm / now.perBeat);
        };
        transport.schedule(tick, 0);
        transport.start(Tone.now() + 0.05, 0);

        const draw = () => {
            const heard = audibleTime();
            let current: number | null = null;
            while (queue.length && queue[0].time <= heard) current = queue.shift()!.step;
            if (current !== null) setStep(current);
            frame = requestAnimationFrame(draw);
        };
        frame = requestAnimationFrame(draw);
    }, []);

    return { playing, step, play, stop };
}
