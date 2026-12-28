import * as Tone from 'tone';
import { pitchClasses, type Chord } from '../akkordbank/chords';
import { playBass } from '../audio/bassSynth';
import { playHit } from '../audio/drumKit';
import { audibleTime, ensureAudioReady, stopRun } from '../audio/rhythmTransport';
import { preparePiano } from '../components/EarTrainer/logic/sounds';
import { STYLES, type Style } from '../latverksted/player';

export type Player = 'trommer' | 'bass' | 'piano';
type Feel = Omit<Style, 'id'> & {
    id: string;
    bpm: number;
    /** Annenhver åttedel kommer sent, så det gynger. */
    swing?: boolean;
    /** Bassen går gjennom akkorden, ett steg per slag. */
    walking?: boolean;
};

const TEMPO: Record<string, number> = { pop: 100, rock: 110, ballade: 72, dans: 118, reggae: 80 };

export const FEELS: Feel[] = [
    ...STYLES.filter(({ id }) => id === 'rock'),
    {
        id: 'blues',
        name: 'Blues',
        kick: [0, 4],
        snare: [2, 6],
        hat: [0, 1, 2, 3, 4, 5, 6, 7],
        bass: [],
        piano: [
            [0, 2],
            [3, 1],
            [7, 1],
        ] as [number, number][],
        bpm: 88,
        swing: true,
        walking: true,
    },
    ...STYLES.filter(({ id }) => id !== 'rock'),
].map((style) => ({ bpm: TEMPO[style.id] ?? 100, ...style }));

export const findFeel = (id: string) => FEELS.find((feel) => feel.id === id) ?? FEELS[0];

export const STEPS = 8;
/** Tellingen før bandet begynner, i åttedeler. */
const COUNT_IN = 8;

export interface Jam {
    chords: Chord[];
    feel: string;
    bpm: number;
    muted: Player[];
}

/** Hvor bandet er. Takten er negativ mens det telles inn. */
export interface Place {
    bar: number;
    step: number;
}

/** Pianoet holder seg rundt midten av tangentene, så akkordene glir i stedet for å hoppe. */
export const compNotes = (chord: Chord) =>
    pitchClasses(chord).map((pitch) => 55 + ((pitch + 5) % 12));
const bassRoot = (chord: Chord) => 28 + ((chord.root + 8) % 12);

function walk(chord: Chord, beat: number): number {
    const [root, third, fifth] = pitchClasses(chord).map((pitch) => (pitch - chord.root + 12) % 12);
    return bassRoot(chord) + [root, third, fifth, third][beat];
}

function playStep(
    { chords, feel: id, muted }: Jam,
    { bar, step }: Place,
    time: number,
    stepSec: number,
    piano: Awaited<ReturnType<typeof preparePiano>>
) {
    const feel = findFeel(id);
    const chord = chords[bar % chords.length];

    if (!muted.includes('trommer')) {
        if (feel.kick.includes(step)) playHit('kick', time);
        if (feel.snare.includes(step)) playHit('snare', time);
        if (feel.hat.includes(step)) playHit('hat', time, step % 2 ? 0.5 : 1);
    }
    if (!muted.includes('bass')) {
        if (feel.walking && step % 2 === 0) {
            playBass(walk(chord, step / 2), stepSec * 1.8, time);
        }
        feel.bass
            .filter(([at]) => at === step)
            .forEach(([, up, length]) => {
                // Kvinten er lavere i dim, så bassen følger akkorden i stedet for et fast sprang.
                const add = up === 7 ? walk(chord, 2) - bassRoot(chord) : up;
                playBass(bassRoot(chord) + add, length * stepSec * 0.85, time);
            });
    }
    if (!muted.includes('piano')) {
        const notes = compNotes(chord);
        feel.piano
            .filter(([at]) => at === step)
            .forEach(([, length]) =>
                piano.triggerAttackRelease(
                    (feel.broken ? [notes[[0, 1, 2, 1][step % 4]]] : notes).map((midi) =>
                        Tone.Frequency(midi, 'midi').toNote()
                    ),
                    length * stepSec * 0.9,
                    time,
                    feel.broken ? 0.4 : 0.26
                )
            );
    }
}

interface BandOptions {
    /** Leses for hver åttedel, så endringer høres mens bandet spiller. */
    getJam: () => Jam;
    onPlace: (place: Place) => void;
    /** Tidspunktet for første slag i første takt, på lydkortets klokke. */
    onStart?: (time: number) => void;
    /** Antall takter. Uten tall spiller bandet til noen stopper det. */
    bars?: number;
    onEnd?: () => void;
}

let session = 0;

/** Starter bandet etter en takt med telling. Returnerer en funksjon som stopper det. */
export function startBand({ getJam, onPlace, onStart, bars, onEnd }: BandOptions): () => void {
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
        const queue: { time: number; place: Place | null }[] = [];
        let count = -COUNT_IN;

        const tick = (time: number) => {
            const jam = getJam();
            if (jam.chords.length === 0) return;
            const bar = Math.floor(count / STEPS);
            const place = { bar, step: count - bar * STEPS };
            if (bars !== undefined && bar >= bars) {
                queue.push({ time, place: null });
                return;
            }
            const stepSec = 30 / jam.bpm;
            if (count === 0) onStart?.(time);
            if (count >= 0) playStep(jam, place, time, stepSec, piano);
            else if (place.step % 2 === 0) playHit('rim', time, place.step === 0 ? 1 : 0.7);
            queue.push({ time, place });
            const swing = findFeel(jam.feel).swing ? 1 / 3 : 0;
            const length = stepSec * (count % 2 === 0 ? 1 + swing : 1 - swing);
            count += 1;
            transport.schedule(tick, transport.getSecondsAtTime(time) + length);
        };
        transport.schedule(tick, 0);
        transport.start(Tone.now() + 0.1, 0);

        // Skjermen følger lyden eleven hører, ikke tidspunktet den ble bestilt.
        const draw = () => {
            const heard = audibleTime();
            let current: (typeof queue)[number] | undefined;
            while (queue.length && queue[0].time <= heard) current = queue.shift();
            if (current?.place) onPlace(current.place);
            if (current && !current.place) {
                stop();
                onEnd?.();
                return;
            }
            frame = requestAnimationFrame(draw);
        };
        frame = requestAnimationFrame(draw);
    })();

    return stop;
}
