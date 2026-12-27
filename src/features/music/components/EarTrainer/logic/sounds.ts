import * as Tone from 'tone';
import { ensureAudioReady } from '../../../audio/rhythmTransport';

/** Én tone i et lydeksempel. Tider er i sekunder fra start. */
export interface Note {
    midi: number;
    at: number;
    length: number;
    /** 0-1, der 1 er sterkest. */
    volume?: number;
}

const LOAD_LIMIT_MS = 8000;
const START_DELAY = 0.06;

type Instrument = Tone.Sampler | Tone.PolySynth;

let instrument: Promise<Instrument> | null = null;

/** Enkel lyd til øvelsen likevel virker når pianolydene ikke kan lastes. */
function backup(): Instrument {
    const synth = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.005, decay: 0.6, sustain: 0.15, release: 0.8 },
    }).toDestination();
    synth.volume.value = -8;
    return synth;
}

/** Pianolyd: Salamander Grand Piano av Alexander Holm (CC BY 3.0). */
function loadPiano(): Promise<Instrument> {
    return new Promise((resolve) => {
        const limit = window.setTimeout(() => resolve(backup()), LOAD_LIMIT_MS);
        const done = (result: () => Instrument) => {
            window.clearTimeout(limit);
            resolve(result());
        };
        const sampler = new Tone.Sampler({
            urls: { A2: 'A2.mp3', 'D#3': 'Ds3.mp3', A3: 'A3.mp3', 'D#4': 'Ds4.mp3', A4: 'A4.mp3' },
            baseUrl: '/audio/piano/',
            release: 0.8,
            onload: () => done(() => sampler),
            onerror: () => done(backup),
        }).toDestination();
    });
}

export function preparePiano(): Promise<Instrument> {
    instrument ??= loadPiano();
    return instrument;
}

let timers: number[] = [];
let playId = 0;

export function stopSound(): void {
    playId += 1;
    timers.forEach((timer) => window.clearTimeout(timer));
    timers = [];
    void instrument?.then((piano) => piano.releaseAll());
}

/**
 * Spiller tonene og melder fra om hvilke som klinger, så tangentene kan lyse i takt.
 * `onEnd` kalles når alt er spilt, men ikke hvis en ny lyd tar over.
 */
export async function playNotes(
    notes: Note[],
    onSounding: (index: number | null) => void,
    onEnd?: () => void
): Promise<void> {
    stopSound();
    const id = playId;
    await ensureAudioReady();
    const piano = await preparePiano();
    // Eleven kan ha trykket på noe annet mens lyden lastet.
    if (id !== playId) return;

    const start = Tone.now() + START_DELAY;
    const lead = (start - Tone.immediate()) * 1000;
    notes.forEach(({ midi, at, length, volume = 0.8 }, i) => {
        const name = Tone.Frequency(midi, 'midi').toNote();
        piano.triggerAttackRelease(name, length, start + at, volume);
        timers.push(window.setTimeout(() => onSounding(i), lead + at * 1000));
    });
    const end = Math.max(...notes.map((note) => note.at + note.length));
    timers.push(
        window.setTimeout(
            () => {
                onSounding(null);
                onEnd?.();
            },
            lead + end * 1000
        )
    );
}
