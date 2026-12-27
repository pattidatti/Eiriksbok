/** En toneart eleven kan velge. Bare de som er vanlige og lette å lese. */
export interface Key {
    id: string;
    name: string;
    minor: boolean;
    /** MIDI-tonen melodien starter på (nederste rad i rutenettet). */
    tonic: number;
    /** Fortegn, slik notetegneren vil ha dem. */
    signature: string;
    /** De sju tonene i skalaen, med norske navn (H, og Bb for den svarte under). */
    notes: string[];
}

const key = (
    name: string,
    minor: boolean,
    tonic: number,
    signature: string,
    notes: string
): Key => ({
    id: `${name}${minor ? 'm' : ''}`,
    name: `${name}-${minor ? 'moll' : 'dur'}`,
    minor,
    tonic,
    signature,
    notes: notes.split(' '),
});

export const KEYS: Key[] = [
    key('C', false, 60, 'C', 'C D E F G A H'),
    key('D', false, 62, 'D', 'D E F# G A H C#'),
    key('F', false, 65, 'F', 'F G A Bb C D E'),
    key('G', false, 67, 'G', 'G A H C D E F#'),
    key('A', false, 69, 'A', 'A H C# D E F# G#'),
    key('A', true, 69, 'Am', 'A H C D E F G'),
    key('C', true, 60, 'Cm', 'C D Eb F G Ab Bb'),
    key('D', true, 62, 'Dm', 'D E F G A Bb C'),
    key('E', true, 64, 'Em', 'E F# G A H C D'),
    key('G', true, 67, 'Gm', 'G A Bb C D Eb F'),
];

const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const MINOR = [0, 2, 3, 5, 7, 8, 10];

/** Rutenettet har én oktav: åtte toner fra grunntonen og opp. */
export const ROWS = 8;

export function findKey(id: string): Key {
    return KEYS.find((k) => k.id === id) ?? KEYS[0];
}

/** MIDI-tonen til et trinn i skalaen. 0 er grunntonen, 7 er oktaven over. */
export function stepToMidi(k: Key, step: number): number {
    const scale = k.minor ? MINOR : MAJOR;
    return k.tonic + 12 * Math.floor(step / 7) + scale[((step % 7) + 7) % 7];
}

export const stepName = (k: Key, step: number) => k.notes[step % 7];

/** Trinnene det går an å bygge akkord på. Den forminskede er utelatt; den låter surt alene. */
export const chordSteps = (k: Key) => (k.minor ? [0, 2, 3, 4, 5, 6] : [0, 1, 2, 3, 4, 5]);

/** De tre trinnene i akkorden, som 0-6. */
export const chordTones = (step: number) => [0, 2, 4].map((add) => (step + add) % 7);

export function chordMidi(k: Key, step: number): number[] {
    // Kompet ligger under melodien, så de to ikke blir en grøt.
    const down = 12 * Math.floor((stepToMidi(k, step) - 48) / 12);
    return [0, 2, 4].map((add) => stepToMidi(k, step + add) - down);
}

export function bassMidi(k: Key, step: number): number {
    const root = stepToMidi(k, step) % 12;
    return root + (root < 4 ? 48 : 36);
}

export function chordName(k: Key, step: number): string {
    const [root, third] = [stepToMidi(k, step), stepToMidi(k, step + 2)];
    return stepName(k, step) + (third - root === 3 ? 'm' : '');
}
