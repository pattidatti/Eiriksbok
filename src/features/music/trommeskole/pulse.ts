import { click, getContext, heardNow, lookAhead, openBus } from './sound';

/* Metronomen: teller på lydklokka, kan bli stille i noen takter, og kan øke farten av seg selv. */

export interface PulseOptions {
    bpm: number;
    beats: number;
    /** Klikk per slag. */
    perBeat: number;
    /** Så mange av hver fjerde takt er uten lyd. */
    silent: 0 | 1 | 2 | 3;
    /** Slag i minuttet som legges til etter hver fjerde takt. */
    faster: number;
}

export interface Tick {
    time: number;
    beat: number;
    sub: number;
    silent: boolean;
    bpm: number;
}

export interface Pulse {
    /** Klikket eleven hører nå. */
    current: () => Tick | null;
    /** Hvor langt fra nærmeste klikk et slag var, i millisekunder. */
    offset: (atMs: number, delayMs: number) => { ms: number; silent: boolean } | null;
    stop: () => void;
}

const CYCLE = 4;
const MAX_BPM = 240;
const KEEP_SEC = 4;

export function startPulse(getOptions: () => PulseOptions): Pulse {
    const bus = openBus();
    let ticks: Tick[] = [];
    let time = getContext().currentTime + 0.12;
    let [bar, beat, sub, added] = [0, 0, 0, 0];

    const stopLooking = lookAhead((until) => {
        while (time < until) {
            const options = getOptions();
            const bpm = Math.min(MAX_BPM, options.bpm + added);
            const silent = bar % CYCLE >= CYCLE - options.silent;
            if (!silent) {
                click(beat === 0 && sub === 0, time, bus.out, sub === 0 ? 2 : 0.8);
            }
            ticks.push({ time, beat, sub, silent, bpm });
            time += 60 / bpm / options.perBeat;
            sub += 1;
            if (sub < options.perBeat) continue;
            sub = 0;
            beat += 1;
            if (beat < options.beats) continue;
            beat = 0;
            bar += 1;
            if (bar % CYCLE === 0) added += options.faster;
        }
        ticks = ticks.filter((tick) => tick.time > until - KEEP_SEC);
    });

    return {
        current: () => {
            const heard = heardNow();
            return ticks.filter((tick) => tick.time <= heard).at(-1) ?? null;
        },
        offset: (atMs, delayMs) => {
            const heard = heardNow(atMs) - delayMs / 1000;
            let near: Tick | null = null;
            for (const tick of ticks) {
                if (!near || Math.abs(tick.time - heard) < Math.abs(near.time - heard)) near = tick;
            }
            return near && { ms: (heard - near.time) * 1000, silent: near.silent };
        },
        stop: () => {
            stopLooking();
            bus.close();
        },
    };
}
