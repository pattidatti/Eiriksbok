import { useEffect, useRef, useState } from 'react';
import { getSound } from './audioBank';
import { usePlayhead } from './hooks';
import { clamp, mapClip, percent, type Clip } from './model';
import { Dial, SmallButton } from './parts';
import { edit } from './store';
import { Waveform } from './Waveform';

const seconds = (v: number) => `${v.toFixed(1).replace('.', ',')} s`;
const NUDGE = 0.01;

export function AudioEditor({ clip, bpm }: { clip: Clip; bpm: number }) {
    const box = useRef<HTMLDivElement>(null);
    const line = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState(800);
    const total = (clip.len * 60) / bpm;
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
        const part = (beat - clip.at) / clip.len;
        line.current.style.opacity = part >= 0 && part <= 1 ? '1' : '0';
        line.current.style.transform = `translateX(${part * width}px)`;
    });

    const change = (part: Partial<Clip>, tag: string) =>
        edit((p) => mapClip(p, clip.id, (c) => ({ ...c, ...part })), `${tag}${clip.id}`);
    const nudge = (by: number) =>
        change({ audio: { ...audio, offset: Math.max(0, audio.offset + by) } }, 'flytt');
    const top = sound ? Math.max(0.01, ...topPeaks(sound.peaks)) : 1;

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-3 px-3 py-2">
            <div ref={box} className="relative min-h-16 flex-1 overflow-hidden rounded-lg bg-band">
                <div className="absolute inset-0 flex items-center">
                    <Waveform
                        soundId={audio.id}
                        offset={audio.offset}
                        seconds={total}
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
                <div ref={line} className="absolute inset-y-0 left-0 w-0.5 bg-korall" />
                {!sound && (
                    <p className="absolute inset-0 grid place-items-center text-blekk">
                        Lyden finnes ikke på denne maskinen.
                    </p>
                )}
            </div>
            <div className="grid shrink-0 grid-cols-3 items-end gap-6 lg:grid-cols-[repeat(3,minmax(0,12rem))_1fr]">
                <Dial
                    label="Styrke"
                    value={clip.gain}
                    min={0}
                    max={3}
                    rest={1}
                    show={percent}
                    onChange={(gain) => change({ gain }, 'styrke')}
                />
                <Dial
                    label="Ton inn"
                    value={clip.fadeIn}
                    min={0}
                    max={Math.min(10, total / 2)}
                    step={0.1}
                    rest={0}
                    show={seconds}
                    onChange={(fadeIn) => change({ fadeIn }, 'inn')}
                />
                <Dial
                    label="Ton ut"
                    value={clip.fadeOut}
                    min={0}
                    max={Math.min(10, total / 2)}
                    step={0.1}
                    rest={0}
                    show={seconds}
                    onChange={(fadeOut) => change({ fadeOut }, 'ut')}
                />
                <div className="col-span-3 flex flex-wrap gap-2 lg:col-span-1">
                    <SmallButton
                        onClick={() => change({ gain: clamp(0.9 / top, 0.1, 3) }, 'jevn')}
                        title="Gjør opptaket så sterkt som mulig uten at det sprekker"
                    >
                        Passe styrke
                    </SmallButton>
                    <SmallButton
                        onClick={() => nudge(NUDGE)}
                        title="Hvis opptaket kommer etter takten"
                    >
                        Litt tidligere
                    </SmallButton>
                    <SmallButton
                        onClick={() => nudge(-NUDGE)}
                        disabled={audio.offset === 0}
                        title="Hvis opptaket kommer før takten"
                    >
                        Litt senere
                    </SmallButton>
                </div>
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
