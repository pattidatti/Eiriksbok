import { useRef, useState } from 'react';
import { Play, Square } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { audibleTime } from '../audio/rhythmTransport';
import { useSpaceKey } from '../rytmebank/useSpaceKey';
import { ChordRow } from './ChordRow';
import { EARLY, landStars, LATE, type LandLevel } from './levels';
import { Neck } from './Neck';
import { RoundResult } from './RoundResult';
import {
    absolute,
    findScale,
    GUITAR,
    handPosition,
    jamChordName,
    KEY_COUNT,
    ladder,
    STRING_NAMES,
    toneName,
    tonesNow,
} from './theory';
import { ToneKeys } from './ToneKeys';
import { useBand } from './useBand';
import { useSolo } from './useSolo';

interface LandingProps {
    level: LandLevel;
    left: boolean;
    onRoundDone: (correct: number) => void;
    onNextLevel?: () => void;
}

const INTRO: Record<LandLevel['help'], string> = {
    farger: 'Spill den oransje tonen hver gang akkorden skifter. Ellers spiller du hva du vil.',
    navn: 'Grunntonen har samme navn som akkorden. Spill den hver gang akkorden skifter.',
    ingen: 'Nå må du huske hvor grunntonene ligger. Spill dem når akkorden skifter.',
};

/** Bandet spiller, og eleven skal treffe grunntonen idet akkorden skifter. */
export function Landing({ level, left, onRoundDone, onNextLevel }: LandingProps) {
    const [key, setKey] = useState(level.key);
    /** Første tone eleven spilte rundt hvert skifte: riktig eller ikke. */
    const [hits, setHits] = useState<(boolean | null)[]>([]);
    const [done, setDone] = useState(false);
    const hitsRef = useRef<(boolean | null)[]>([]);
    const startRef = useRef<number | null>(null);

    const { chords, bpm, help } = level;
    const absolutes = chords.map((chord) => absolute(key, chord));
    const band = useBand({ chords: absolutes, feel: 'rock', bpm, muted: [] });
    const position = handPosition(key);
    const solo = useSolo(position);

    const record = (next: (boolean | null)[]) => {
        hitsRef.current = next;
        setHits(next);
    };

    const toggle = () => {
        if (band.playing) return band.stop();
        record(chords.map(() => null));
        startRef.current = null;
        setDone(false);
        band.play({
            bars: chords.length,
            onStart: (time) => {
                startRef.current = time;
            },
            onEnd: () => {
                setDone(true);
                onRoundDone(hitsRef.current.filter(Boolean).length);
            },
        });
    };
    useSpaceKey(toggle);

    const judge = (midi: number, at: number) => {
        if (!band.playing || startRef.current === null) return;
        const beats = ((audibleTime(at) - startRef.current) * bpm) / 60;
        const bar = Math.floor((beats + EARLY) / 4);
        if (bar < 0 || bar >= chords.length || hitsRef.current[bar] !== null) return;
        if (beats - bar * 4 > LATE) return;
        const right = midi % 12 === absolutes[bar].root;
        record(hitsRef.current.map((hit, i) => (i === bar ? right : hit)));
    };

    const correct = hits.filter(Boolean).length;
    if (done) {
        return (
            <RoundResult
                stars={landStars(correct)}
                text={`Du traff ${correct} av ${chords.length} grunntoner`}
                onNextLevel={onNextLevel}
                onAgain={() => {
                    setKey(level.key());
                    setDone(false);
                    record([]);
                }}
            />
        );
    }

    const bar = band.place ? Math.max(0, band.place.bar) : 0;
    const beat = band.place ? band.place.step / 2 : 0;
    // Skiftet som er over uten at eleven spilte noe, er en bom.
    const shown = hits.map((hit, i) =>
        hit === null && band.playing && (i < bar || (i === bar && beat > LATE)) ? false : hit
    );
    // Fargene viser neste akkord litt før skiftet, så hånda rekker fram.
    const ahead =
        band.playing && beat >= 3 && (band.place?.bar ?? 0) >= 0
            ? Math.min(bar + 1, chords.length - 1)
            : bar;
    const tones = tonesNow(key, findScale(key.mood, 'hel'), chords[ahead]);
    const visible = new Map(
        [...tones].map(([pitch, tone]) => [
            pitch,
            {
                ...tone,
                role: help === 'farger' && tone.role === 'grunn' ? tone.role : ('skala' as const),
            },
        ])
    );
    const scalePitches = findScale(key.mood, 'hel').steps.map((up) => (key.root + up) % 12);

    return (
        <div className="flex flex-col gap-4 rounded-flate bg-band p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                <Button
                    variant="aksent"
                    className="min-w-32"
                    onClick={toggle}
                    icon={
                        band.playing ? (
                            <Square className="size-5 fill-current" />
                        ) : (
                            <Play className="size-5 fill-current" />
                        )
                    }
                >
                    {band.playing ? 'Stopp' : 'Start runden'}
                </Button>
                <p className="min-w-0 flex-1 basis-72 text-lg text-blekk" aria-live="polite">
                    {band.playing && help !== 'ingen' && band.place
                        ? `Neste tone å treffe: ${toneName(key, chords[ahead].up)}`
                        : INTRO[help]}
                </p>
            </div>
            <ChordRow
                names={chords.map((chord) => jamChordName(key, chord))}
                place={band.place}
                results={shown.length ? shown : undefined}
            />
            <Neck
                label="Gitarhalsen"
                tuning={GUITAR}
                names={STRING_NAMES.gitar}
                frets={15}
                left={left}
                focusFret={position[0]}
                sounding={solo.sounding}
                toneAt={(midi) => {
                    const tone = visible.get(midi % 12);
                    return tone && help !== 'ingen' ? { label: tone.name, role: tone.role } : null;
                }}
                onPlay={(midi, spot, at) => {
                    solo.playSpot(spot);
                    judge(midi, at);
                }}
            />
            {help !== 'ingen' && (
                <ToneKeys
                    notes={ladder(key, scalePitches, KEY_COUNT)}
                    tones={visible}
                    sounding={solo.sounding?.midi ?? null}
                    onPlay={(midi, at) => {
                        solo.playMidi(midi);
                        judge(midi, at);
                    }}
                />
            )}
        </div>
    );
}
