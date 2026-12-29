import * as Tone from 'tone';
import { playDrum, playMetronomeAccent, playMetronomeClick } from './clickSynths';
import { heardTime } from './heardTime';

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
 * som sent.
 */
export function audibleTime(atMs: number = performance.now()): number {
    const wrapped = Tone.getContext().rawContext as unknown as AudioContext & {
        _nativeAudioContext?: AudioContext;
    };
    return heardTime(wrapped._nativeAudioContext ?? wrapped, atMs);
}
