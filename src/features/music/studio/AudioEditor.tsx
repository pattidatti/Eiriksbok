import { useEffect, useRef, useState } from 'react';
import { getSound } from './audioBank';
import { clipToInstrument } from './actions';
import { placeIn, usePlayhead } from './hooks';
import {
    BEATS_PER_BAR,
    clamp,
    mapClip,
    percent,
    soundSeconds,
    type AudioPart,
    type Clip,
    type Track,
} from './model';
import { Knob, Picker, SmallButton } from './parts';
import { edit } from './store';
import { Waveform } from './Waveform';

const seconds = (v: number) => `${v.toFixed(1).replace('.', ',')} s`;
const NUDGE = 0.01;

interface AudioEditorProps {
    clip: Clip;
    track: Track;
    bpm: number;
}

const BARS = [1, 2, 4, 8, 16];

export function AudioEditor({ clip, track, bpm }: AudioEditorProps) {
    const box = useRef<HTMLDivElement>(null);
    const line = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState(800);
    const total = (clip.src * 60) / bpm;
    const audio = clip.audio!;
    const sound = getSound(audio.id);

    useEffect(() => {
        if (!box.current) return;
        const watch = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
        watch.observe(box.current);
        return () => watch.disconnect();
    }, []);
    usePlayhead((beat) => {
        if (!line.current) return;
        const at = placeIn(track.id, clip, beat);
        line.current.style.opacity = at === null ? '0' : '1';
        line.current.style.transform = `translateX(${((at ?? 0) / clip.src) * width}px)`;
    });

    const change = (part: Partial<Clip>, tag: string) =>
        edit((p) => mapClip(p, clip.id, (c) => ({ ...c, ...part })), `${tag}${clip.id}`);
    const sounds = (part: Partial<AudioPart>, tag: string) =>
        change({ audio: { ...audio, ...part } }, tag);
    const nudge = (by: number) => sounds({ offset: Math.max(0, audio.offset + by) }, 'flytt');
    /** Eleven sier hvor mange takter lyden er. Da vet Studio hvor mye den må strekkes. */
    const setBars = (bars: number) => {
        const beats = bars * BEATS_PER_BAR;
        const length = (sound?.buffer.duration ?? 0) - audio.offset;
        if (length <= 0) return;
        change(
            {
                src: beats,
                len: clip.len > clip.src + 1e-6 ? clip.len : beats,
                audio: { ...audio, warp: true, bpm: clamp((beats * 60) / length, 10, 1000) },
            },
            'takter'
        );
    };
    const bars = clip.src / BEATS_PER_BAR;
    const top = sound ? Math.max(0.01, ...topPeaks(sound.peaks)) : 1;

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-3 py-2">
            <div ref={box} className="relative min-h-16 flex-1 overflow-hidden rounded-lg bg-band">
                <div className="absolute inset-0 flex items-center">
                    <Waveform
                        soundId={audio.id}
                        offset={audio.offset}
                        seconds={soundSeconds(audio, clip.src, bpm)}
                        reverse={audio.reverse}
                        width={width}
                        height={90}
                        gain={clip.gain}
                    />
                </div>
                <svg
                    className="absolute inset-0 h-full w-full text-aksent"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-hidden
                >
                    <polyline
                        points={`0,100 ${(clip.fadeIn / total) * 100},4 ${100 - (clip.fadeOut / total) * 100},4 100,100`}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        vectorEffect="non-scaling-stroke"
                    />
                </svg>
                <div
                    ref={line}
                    className="absolute inset-y-0 left-0 w-0.5 bg-korall will-change-transform"
                />
                {!sound && (
                    <p className="absolute inset-0 grid place-items-center text-blekk">
                        Lyden finnes ikke på denne maskinen.
                    </p>
                )}
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-x-2 gap-y-1.5">
                <Knob
                    label="Styrke"
                    value={clip.gain}
                    min={0}
                    max={3}
                    rest={1}
                    show={percent}
                    onChange={(gain) => change({ gain }, 'styrke')}
                />
                <Knob
                    label="Tone"
                    value={audio.semi}
                    min={-12}
                    max={12}
                    rest={0}
                    show={(v) => `${v > 0 ? '+' : ''}${Math.round(v)}`}
                    onChange={(v) => sounds({ semi: Math.round(v) }, 'tone')}
                />
                <Knob
                    label="Ton inn"
                    value={clip.fadeIn}
                    min={0}
                    max={Math.min(10, total / 2)}
                    rest={0}
                    show={seconds}
                    onChange={(fadeIn) => change({ fadeIn }, 'inn')}
                />
                <Knob
                    label="Ton ut"
                    value={clip.fadeOut}
                    min={0}
                    max={Math.min(10, total / 2)}
                    rest={0}
                    show={seconds}
                    onChange={(fadeOut) => change({ fadeOut }, 'ut')}
                />
                <SmallButton
                    on={audio.warp}
                    onClick={() => sounds({ warp: !audio.warp, bpm }, 'strekk')}
                    title="Lyden strekkes når du endrer tempoet i låta"
                >
                    Følg tempoet
                </SmallButton>
                <Picker
                    label="Hvor mange takter lyden er"
                    value={BARS.includes(bars) ? String(bars) : ''}
                    onChange={(v) => v && setBars(Number(v))}
                    options={[
                        { id: '', label: 'Lengde: fri' },
                        ...BARS.map((n) => ({
                            id: String(n),
                            label: n === 1 ? 'Lengde: 1 takt' : `Lengde: ${n} takter`,
                        })),
                    ]}
                />
                <SmallButton
                    on={audio.reverse}
                    onClick={() => sounds({ reverse: !audio.reverse }, 'snu')}
                >
                    Baklengs
                </SmallButton>
                <SmallButton
                    onClick={() => change({ gain: clamp(0.9 / top, 0.1, 3) }, 'jevn')}
                    title="Gjør opptaket så sterkt som mulig uten at det sprekker"
                >
                    Passe styrke
                </SmallButton>
                <SmallButton onClick={() => nudge(NUDGE)} title="Hvis opptaket kommer etter takten">
                    Tidligere
                </SmallButton>
                <SmallButton
                    onClick={() => nudge(-NUDGE)}
                    disabled={audio.offset === 0}
                    title="Hvis opptaket kommer før takten"
                >
                    Senere
                </SmallButton>
                <SmallButton
                    onClick={() => clipToInstrument(clip)}
                    title="Spill lyden på tangentene, lysere og mørkere"
                >
                    Lag instrument
                </SmallButton>
            </div>
        </div>
    );
}

/** Høyeste verdi per bit, så lange opptak ikke gir for mange tall til Math.max. */
function topPeaks(peaks: Float32Array): number[] {
    const out: number[] = [];
    for (let i = 0; i < peaks.length; i += 1000) out.push(Math.max(...peaks.subarray(i, i + 1000)));
    return out;
}
