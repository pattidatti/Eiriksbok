import * as Tone from 'tone';
import { playDrum, playMetronomeAccent, playMetronomeClick } from './clickSynths';

/** En avspilling som er i gang. Alle tider er på lydkortets klokke, i sekunder. */
export interface RhythmRun {
    startTime: number;
    secondsPerBeat: number;
}

interface RunOptions {
    bpm: number;
    /** Antall slag med metronom. Uten tall går den til noen stopper den. */
    beats?: number;
    /** Slag der tromma spiller rytmen, talt fra start. */
    drumBeats?: number[];
}

const START_DELAY_SEC = 0.15;
const BEATS_PER_BAR = 4;

export async function ensureAudioReady(): Promise<void> {
    if (Tone.getContext().state !== 'running') await Tone.start();
}

export function startRun({ bpm, beats, drumBeats = [] }: RunOptions): RhythmRun {
    stopRun();
    const transport = Tone.getTransport();
    const secondsPerBeat = 60 / bpm;

    let beat = 0;
    transport.scheduleRepeat(
        (time) => {
            if (beats !== undefined && beat >= beats) return;
            if (beat % BEATS_PER_BAR === 0) playMetronomeAccent(time);
            else playMetronomeClick(time);
            beat += 1;
        },
        secondsPerBeat,
        0
    );
    drumBeats.forEach((at) => transport.schedule((time) => playDrum(time), at * secondsPerBeat));

    const startTime = Tone.now() + START_DELAY_SEC;
    transport.start(startTime, 0);
    return { startTime, secondsPerBeat };
}

export function stopRun(): void {
    const transport = Tone.getTransport();
    transport.stop();
    transport.cancel(0);
}

/**
 * Tidspunktet i lyden som eleven hører akkurat nå (eller hørte ved `atMs`).
 *
 * Tone.now() kan ikke brukes til dette: den ligger 0,1 sekund foran, så et perfekt trykk ble målt
 * som sent. Nettleseren vet også hvor lang tid lyden bruker ut til høyttaleren, og det trekkes fra.
 */
export function audibleTime(atMs: number = performance.now()): number {
    const wrapped = Tone.getContext().rawContext as unknown as AudioContext & {
        _nativeAudioContext?: AudioContext;
    };
    const context = wrapped._nativeAudioContext ?? wrapped;
    const fallback =
        context.currentTime - (context.outputLatency || 0) + (atMs - performance.now()) / 1000;

    const stamp = context.getOutputTimestamp?.();
    if (!stamp?.contextTime || !stamp.performanceTime) return fallback;
    const heard = stamp.contextTime + (atMs - stamp.performanceTime) / 1000;
    // Noen maskiner gir et tidsstempel som henger igjen. Da er reserven bedre.
    return Math.abs(heard - fallback) < 0.4 ? heard : fallback;
}
