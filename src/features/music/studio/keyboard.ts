import { create } from 'zustand';
import { findKey } from '../latverksted/theory';
import { press, release, releaseAll, trackOf } from './actions';
import { clamp, scaleOf } from './model';
import { get, say, set } from './store';

/* Bokstavtastene og MIDI-keyboardet som instrument. */

/** Tastene i samme rekkefølge som tangentene fra C og oppover. */
export const KEYS = [
    ['KeyA', 'A'],
    ['KeyW', 'W'],
    ['KeyS', 'S'],
    ['KeyE', 'E'],
    ['KeyD', 'D'],
    ['KeyF', 'F'],
    ['KeyT', 'T'],
    ['KeyG', 'G'],
    ['KeyY', 'Y'],
    ['KeyH', 'H'],
    ['KeyU', 'U'],
    ['KeyJ', 'J'],
    ['KeyK', 'K'],
    ['KeyO', 'O'],
    ['KeyL', 'L'],
    ['KeyP', 'P'],
    ['Semicolon', 'Ø'],
    ['Quote', 'Æ'],
] as const;
/** Bare raden i midten, når tastene følger tonearten. */
export const HOME_ROW = KEYS.filter((_, i) => ![1, 3, 6, 8, 10, 13, 15].includes(i));
/** Trommene ligger på raden i midten først, så på raden over. */
export const PADS = [
    ...['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK'],
    ...['KeyW', 'KeyE', 'KeyT', 'KeyY', 'KeyU', 'KeyO', 'KeyP', 'KeyL'],
];
export const letterOf = (code: string) => KEYS.find(([c]) => c === code)?.[1] ?? '';

export const useKeys = create<{ down: string[]; midi: boolean }>(() => ({ down: [], midi: false }));

/** Tonen på et trinn i skalaen, talt fra grunntonen i den valgte oktaven. */
function scalePitch(step: number): number {
    const { octave, project } = get();
    const key = findKey(project!.key);
    const root = 12 * (octave + 1) + (((key.tonic % 12) + 12) % 12);
    return root + scaleOf(key)[step % 7] + 12 * Math.floor(step / 7);
}

/** Tonen (eller tromma) en tast spiller på det valgte sporet. */
export function pitchFor(code: string): number | null {
    const { octave, onlyKey, project, trackId } = get();
    const track = trackOf(trackId);
    if (!track || !project || track.kind === 'audio') return null;
    // Skjermtangentene: et trinn i skalaen, en halvtone fra C, eller en trommepute.
    const [, kind, count] = code.match(/^(trinn|tone|pute)(\d+)$/) ?? [];
    if (kind === 'pute') return Number(count);
    if (kind === 'tone') return 12 * (octave + 1) + Number(count);
    if (kind === 'trinn') return scalePitch(Number(count));
    if (track.kind === 'drums') return PADS.includes(code) ? PADS.indexOf(code) : null;
    if (onlyKey) {
        const step = HOME_ROW.findIndex(([c]) => c === code);
        if (step === -1) return null;
        return scalePitch(step);
    }
    const index = KEYS.findIndex(([c]) => c === code);
    return index === -1 ? null : 12 * (octave + 1) + index;
}

export function keyDown(code: string): boolean {
    const pitch = pitchFor(code);
    if (pitch === null) return false;
    press(code, pitch);
    useKeys.setState(({ down }) => ({ down: [...down.filter((c) => c !== code), code] }));
    return true;
}

export function keyUp(code: string): void {
    release(code);
    if (useKeys.getState().down.includes(code)) {
        useKeys.setState(({ down }) => ({ down: down.filter((c) => c !== code) }));
    }
}

export function allUp(): void {
    releaseAll();
    useKeys.setState({ down: [] });
}

export function shiftOctave(by: number): void {
    allUp();
    set({ octave: clamp(get().octave + by, 1, 6) });
}

export function shiftVelocity(by: number): void {
    const velocity = clamp(Math.round((get().velocity + by) * 10) / 10, 0.2, 1);
    set({ velocity });
    say(`Anslag ${Math.round(velocity * 100)} %`);
}

let access: MIDIAccess | null = null;

function hear(e: MIDIMessageEvent) {
    const [status, pitch, strength] = e.data ?? [];
    const kind = status & 0xf0;
    const code = `midi${pitch}`;
    if (kind === 0x90 && strength > 0) {
        const drums = trackOf(get().trackId)?.kind === 'drums';
        press(code, drums ? pitch % 16 : pitch, strength / 127);
    } else if (kind === 0x80 || kind === 0x90) release(code);
}

export function disconnectMidi(): void {
    access?.inputs.forEach((input) => (input.onmidimessage = null));
    access = null;
    useKeys.setState({ midi: false });
}

export async function connectMidi(): Promise<void> {
    if (useKeys.getState().midi) return disconnectMidi();
    try {
        const found = await navigator.requestMIDIAccess();
        const connect = () => found.inputs.forEach((input) => (input.onmidimessage = hear));
        access = found;
        connect();
        found.onstatechange = connect;
        useKeys.setState({ midi: true });
        say(
            found.inputs.size > 0
                ? 'Keyboardet er koblet til. Spill i vei!'
                : 'Fant ikke noe keyboard. Koble det til med USB.'
        );
    } catch {
        say('Nettleseren får ikke bruke MIDI-keyboard.');
    }
}
