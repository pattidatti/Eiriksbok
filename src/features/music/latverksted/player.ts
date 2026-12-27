import * as Tone from 'tone';
import { audibleTime, ensureAudioReady, stopRun } from '../audio/rhythmTransport';
import { preparePiano } from '../components/EarTrainer/logic/sounds';
import { BAR_STEPS, PART_STEPS, type Song, type StyleId } from './song';
import { bassMidi, chordMidi, findKey, stepToMidi, type Key } from './theory';

/** Hvor i låta vi er. `step` er åttedeler fra starten av delen. */
export interface Position {
    part: string;
    round: number;
    step: number;
}

interface Style {
    id: StyleId;
    name: string;
    kick: number[];
    snare: number[];
    hat: number[];
    /** [åttedel, halvtoner over grunntonen, lengde] */
    bass: [number, number, number][];
    /** [åttedel, lengde] for hele akkorden. */
    piano: [number, number][];
    /** Én akkordtone om gangen i stedet for hele akkorden. */
    broken?: boolean;
}

const ALL = [0, 1, 2, 3, 4, 5, 6, 7];

export const STYLES: Style[] = [
    {
        id: 'pop',
        name: 'Pop',
        kick: [0, 3, 4],
        snare: [2, 6],
        hat: ALL,
        bass: [
            [0, 0, 3],
            [3, 0, 1],
            [4, 0, 2],
            [6, 7, 2],
        ],
        piano: [
            [0, 3],
            [3, 3],
            [6, 2],
        ],
    },
    {
        id: 'rock',
        name: 'Rock',
        kick: [0, 4, 5],
        snare: [2, 6],
        hat: ALL,
        bass: ALL.map((step) => [step, 0, 1]),
        piano: [
            [0, 4],
            [4, 4],
        ],
    },
    {
        id: 'ballade',
        name: 'Ballade',
        kick: [0],
        snare: [4],
        hat: [0, 2, 4, 6],
        bass: [
            [0, 0, 4],
            [4, 7, 4],
        ],
        piano: ALL.map((step) => [step, 2]),
        broken: true,
    },
    {
        id: 'dans',
        name: 'Dans',
        kick: [0, 2, 4, 6],
        snare: [2, 6],
        hat: [1, 3, 5, 7],
        bass: [
            [1, 0, 1],
            [3, 0, 1],
            [5, 0, 1],
            [7, 12, 1],
        ],
        piano: [
            [0, 1],
            [3, 1],
            [6, 1],
        ],
    },
    {
        id: 'reggae',
        name: 'Reggae',
        kick: [4],
        snare: [4],
        hat: ALL,
        bass: [
            [0, 0, 2],
            [3, 0, 1],
            [4, 7, 2],
            [6, 0, 2],
        ],
        piano: [
            [2, 1],
            [6, 1],
        ],
    },
];

interface Band {
    kick: Tone.MembraneSynth;
    snare: Tone.NoiseSynth;
    hat: Tone.NoiseSynth;
    bass: Tone.Synth;
}

let band: Band | null = null;

function getBand(): Band {
    if (band) return band;
    const snareFilter = new Tone.Filter(1400, 'highpass').toDestination();
    const hatFilter = new Tone.Filter(8000, 'highpass').toDestination();
    const kick = new Tone.MembraneSynth({
        pitchDecay: 0.03,
        octaves: 5,
        envelope: { attack: 0.001, decay: 0.28, sustain: 0, release: 0.1 },
    }).toDestination();
    const snare = new Tone.NoiseSynth({
        envelope: { attack: 0.001, decay: 0.14, sustain: 0, release: 0.05 },
    }).connect(snareFilter);
    const hat = new Tone.NoiseSynth({
        envelope: { attack: 0.001, decay: 0.035, sustain: 0, release: 0.02 },
    }).connect(hatFilter);
    const bass = new Tone.Synth({
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.01, decay: 0.2, sustain: 0.6, release: 0.08 },
    }).toDestination();
    kick.volume.value = -6;
    snare.volume.value = -17;
    hat.volume.value = -24;
    bass.volume.value = -9;
    band = { kick, snare, hat, bass };
    return band;
}

const name = (midi: number) => Tone.Frequency(midi, 'midi').toNote();

function playStep(
    song: Song,
    key: Key,
    { part: partId, step }: Position,
    time: number,
    stepSec: number,
    piano: Awaited<ReturnType<typeof preparePiano>>
) {
    const part = song.parts.find(({ id }) => id === partId);
    if (!part) return;
    const { kick, snare, hat, bass } = getBand();
    const style = STYLES.find(({ id }) => id === song.style) ?? STYLES[0];
    const inBar = step % BAR_STEPS;
    const chord = part.chords[Math.floor(step / BAR_STEPS)];

    if (part.band.drums) {
        if (style.kick.includes(inBar)) kick.triggerAttackRelease('C1', 0.1, time);
        if (style.snare.includes(inBar)) snare.triggerAttackRelease(0.1, time);
        if (style.hat.includes(inBar)) hat.triggerAttackRelease(0.03, time, inBar % 2 ? 0.5 : 1);
    }
    if (chord !== null && part.band.bass) {
        style.bass
            .filter(([at]) => at === inBar)
            .forEach(([, up, length]) =>
                bass.triggerAttackRelease(
                    name(bassMidi(key, chord) + up),
                    length * stepSec * 0.85,
                    time
                )
            );
    }
    if (chord !== null && part.band.piano) {
        const tones = chordMidi(key, chord);
        style.piano
            .filter(([at]) => at === inBar)
            .forEach(([, length]) => {
                const keys = style.broken ? [tones[[0, 1, 2, 1][inBar % 4]]] : tones;
                piano.triggerAttackRelease(
                    keys.map(name),
                    length * stepSec * 0.9,
                    time,
                    style.broken ? 0.45 : 0.32
                );
            });
    }
    part.melody
        .filter((note) => note.at === step)
        .forEach((note) =>
            piano.triggerAttackRelease(
                name(stepToMidi(key, note.row)),
                note.length * stepSec * 0.95,
                time,
                0.95
            )
        );
}

/** Neste åttedel. null når låta er slutt. */
function advance(song: Song, at: Position, loopPart: boolean): Position | null {
    const index = song.parts.findIndex(({ id }) => id === at.part);
    const start = (part: string): Position => ({ part, round: 0, step: 0 });
    if (index === -1) return song.parts[0] ? start(song.parts[0].id) : null;
    if (at.step + 1 < PART_STEPS) return { ...at, step: at.step + 1 };
    if (loopPart) return start(at.part);
    if (at.round + 1 < song.parts[index].times) return { ...at, round: at.round + 1, step: 0 };
    const next = song.parts[index + 1];
    return next ? start(next.id) : null;
}

interface PlayOptions {
    /** Leses for hver åttedel, så endringer høres mens låta går. */
    getSong: () => Song | null;
    from: string;
    loopPart: boolean;
    onPosition: (position: Position) => void;
    /** Låta ble spilt til siste slutt. */
    onEnd: () => void;
}

let session = 0;

/** Starter avspillingen. Returnerer en funksjon som stopper den. */
export function playSong({ getSong, from, loopPart, onPosition, onEnd }: PlayOptions): () => void {
    session += 1;
    const mine = session;
    let frame = 0;

    const stop = () => {
        cancelAnimationFrame(frame);
        if (mine !== session) return;
        session += 1;
        stopRun();
        void preparePiano().then((piano) => piano.releaseAll());
    };

    void (async () => {
        await ensureAudioReady();
        const piano = await preparePiano();
        if (mine !== session) return;
        stopRun();

        const transport = Tone.getTransport();
        const queue: { time: number; position: Position | null }[] = [];
        let next: Position | null = { part: from, round: 0, step: 0 };
        let ended = false;

        const tick = (time: number) => {
            const song = getSong();
            if (!song || ended) return;
            const stepSec = 30 / song.bpm;
            if (next) playStep(song, findKey(song.key), next, time, stepSec, piano);
            else ended = true;
            queue.push({ time, position: next });
            if (next) next = advance(song, next, loopPart);
            transport.schedule(tick, transport.getSecondsAtTime(time) + stepSec);
        };
        transport.schedule(tick, 0);
        transport.start(Tone.now() + 0.1, 0);

        // Skjermen følger lyden eleven hører, ikke tidspunktet den ble bestilt.
        const draw = () => {
            const heard = audibleTime();
            let current: (typeof queue)[number] | undefined;
            while (queue.length && queue[0].time <= heard) current = queue.shift();
            if (current?.position) onPosition(current.position);
            if (current && !current.position) {
                stop();
                onEnd();
                return;
            }
            frame = requestAnimationFrame(draw);
        };
        frame = requestAnimationFrame(draw);
    })();

    return stop;
}

/** Kort smakebit når eleven trykker på en akkord eller en rute. */
export async function preview(notes: number[], volume = 0.6): Promise<void> {
    await ensureAudioReady();
    const piano = await preparePiano();
    piano.triggerAttackRelease(notes.map(name), 0.6, Tone.immediate() + 0.01, volume);
}
