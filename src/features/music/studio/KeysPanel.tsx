import { useEffect, useRef } from 'react';
import { findKey } from '../latverksted/theory';
import { micLevel } from './actions';
import {
    connectMidi,
    HOME_ROW,
    keyDown,
    KEYS,
    keyUp,
    letterOf,
    PADS,
    pitchFor,
    shiftOctave,
    useKeys,
} from './keyboard';
import { inScale, pitchName, TRACK_COLORS, type Project, type Track } from './model';
import { SmallButton } from './parts';
import { onPulse } from './pulse';
import { toggleKeys } from './shortcuts';
import { padName } from './kits';
import { useLayoutKind } from './screen';
import { set, useStudio } from './store';
import { RecordHere, TouchKeys } from './TouchKeys';
import { CatchThis } from './Transport';

const BLACK = [1, 3, 6, 8, 10];

export function KeysPanel({ project }: { project: Project }) {
    const trackId = useStudio((s) => s.trackId);
    const layout = useLayoutKind();
    const track = project.tracks.find(({ id }) => id === trackId);
    if (!track) {
        return <p className="m-auto px-4 text-lg text-dempet">Velg et spor for å spille på det.</p>;
    }
    if (track.kind === 'audio')
        return <Microphone trackId={layout === 'bred' ? undefined : track.id} />;
    if (layout !== 'bred') return <TouchKeys track={track} keyId={project.key} layout={layout} />;
    return <Keys track={track} keyId={project.key} />;
}

/** På mobil kan eleven ta opp rett inn i ruta herfra. */
function Microphone({ trackId }: { trackId?: string }) {
    const mode = useStudio((s) => s.mode);
    const bar = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (mode === 'stopp') return;
        return onPulse(() => {
            const size = Math.min(1, micLevel() * 1.3).toFixed(2);
            if (bar.current) bar.current.style.transform = `scaleX(${size})`;
        });
    }, [mode]);
    return (
        <div className="m-auto flex w-full max-w-xl flex-col gap-3 px-4 text-center">
            <p className="text-lg font-bold text-blekk">
                {mode === 'opptak' ? 'Opptaket går' : 'Trykk på den røde knappen for å ta opp'}
            </p>
            {trackId && (
                <div className="flex justify-center">
                    <RecordHere trackId={trackId} />
                </div>
            )}
            <div className="h-4 overflow-hidden rounded-full bg-pille">
                <div ref={bar} className="h-full origin-left scale-x-0 bg-aksent" />
            </div>
            <p className="text-dempet">
                Bruk hodetelefoner, så blir ikke resten av låta med i opptaket. Lyden lagres bare på
                denne maskinen.
            </p>
        </div>
    );
}

function Keys({ track, keyId }: { track: Track; keyId: string }) {
    const drums = track.kind === 'drums';
    const down = useKeys((s) => s.down);
    const midi = useKeys((s) => s.midi);
    const keys = useStudio((s) => s.keys);
    const onlyKey = useStudio((s) => s.onlyKey);
    const octave = useStudio((s) => s.octave);
    const key = findKey(keyId);
    const base = 12 * (octave + 1);

    const pointer = (code: string) => ({
        onPointerDown: () => keyDown(code),
        onPointerUp: () => keyUp(code),
        onPointerLeave: () => down.includes(code) && keyUp(code),
        onPointerCancel: () => keyUp(code),
    });

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-2 px-3 py-2">
            <div className="flex shrink-0 flex-wrap items-center gap-2">
                <SmallButton on={keys} onClick={toggleKeys} title="M">
                    Spill med tastaturet
                </SmallButton>
                {!drums && (
                    <>
                        <SmallButton
                            on={onlyKey}
                            onClick={() => set({ onlyKey: !onlyKey })}
                            title="Alle tangentene passer til låta, så det kan ikke bli feil"
                        >
                            Bare {key.name}
                        </SmallButton>
                        <SmallButton
                            disabled={octave <= 1}
                            onClick={() => shiftOctave(-1)}
                            title="Z"
                        >
                            Dypere
                        </SmallButton>
                        <SmallButton
                            disabled={octave >= 6}
                            onClick={() => shiftOctave(1)}
                            title="X"
                        >
                            Lysere
                        </SmallButton>
                    </>
                )}
                <CatchThis />
                {'requestMIDIAccess' in navigator && (
                    <SmallButton on={midi} onClick={() => void connectMidi()}>
                        MIDI-keyboard
                    </SmallButton>
                )}
                <span className="text-under text-dempet">
                    {drums
                        ? 'Trykk på putene, eller bruk bokstavene.'
                        : onlyKey
                          ? 'Alle tonene passer til låta.'
                          : `Prikkene viser tonene i ${key.name}.`}
                </span>
            </div>
            {drums ? (
                <div className="grid min-h-0 flex-1 grid-cols-8 gap-2">
                    {PADS.map((code, i) => (
                        <button
                            key={code}
                            type="button"
                            {...pointer(code)}
                            className={`focus-ring touch-none rounded-rad px-1 text-blekk transition-transform duration-75 select-none ${
                                down.includes(code)
                                    ? 'scale-95 bg-blekk text-white'
                                    : TRACK_COLORS[track.color]
                            }`}
                        >
                            <span className="block text-under leading-tight font-bold">
                                {padName(track, i)}
                            </span>
                            <span className="text-[max(var(--minst,13px),0.8125rem)]">
                                {letterOf(code)}
                            </span>
                        </button>
                    ))}
                </div>
            ) : onlyKey ? (
                <div className="mx-auto flex min-h-24 w-full max-w-4xl flex-1 touch-none gap-1.5 select-none">
                    {HOME_ROW.map(([code, letter], i) => (
                        <button
                            key={code}
                            type="button"
                            {...pointer(code)}
                            className={`focus-ring flex flex-1 flex-col items-center justify-end rounded-rad pb-2 text-blekk transition-transform duration-75 ${
                                down.includes(code)
                                    ? 'scale-95 bg-blekk text-white'
                                    : i % 7 === 0
                                      ? 'bg-gul'
                                      : 'bg-himmel'
                            }`}
                        >
                            <span className="text-lg font-bold">
                                {pitchName(key, pitchFor(code) ?? 0)}
                            </span>
                            <span className="text-under">{letter}</span>
                        </button>
                    ))}
                </div>
            ) : (
                <div className="studio-tangenter relative mx-auto flex min-h-24 w-full max-w-4xl flex-1 touch-none select-none">
                    {KEYS.map(([code, letter], i) => {
                        if (BLACK.includes(i % 12)) return null;
                        const pitch = base + i;
                        const next = KEYS[i + 1];
                        const black = next && BLACK.includes((i + 1) % 12) ? next : null;
                        return (
                            <div key={code} className="relative flex-1">
                                <button
                                    type="button"
                                    {...pointer(code)}
                                    className={`focus-ring flex h-full w-full flex-col items-center justify-end rounded-b-lg border border-blekk pb-1.5 text-blekk ${down.includes(code) ? 'bg-himmel' : 'bg-side'}`}
                                >
                                    <Dot on={inScale(key, pitch)} />
                                    <span className="text-lg leading-6 font-bold">
                                        {pitchName(key, pitch)}
                                    </span>
                                    <span className="text-under leading-5 text-dempet">
                                        {letter}
                                    </span>
                                </button>
                                {black && (
                                    <button
                                        type="button"
                                        {...pointer(black[0])}
                                        className={`focus-ring absolute top-0 right-0 z-10 flex h-3/5 w-3/5 translate-x-1/2 flex-col items-center justify-end rounded-b-lg pb-1 text-white ${down.includes(black[0]) ? 'bg-aksent' : 'bg-blekk'}`}
                                    >
                                        <Dot on={inScale(key, pitch + 1)} />
                                        <span className="text-under leading-5 font-bold">
                                            {pitchName(key, pitch + 1)}
                                        </span>
                                        <span className="text-[max(var(--minst,13px),0.8125rem)] leading-4 text-himmel">
                                            {black[1]}
                                        </span>
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

const Dot = ({ on }: { on: boolean }) => (
    <span className={`mb-0.5 size-2.5 rounded-full ${on ? 'bg-gul ring-1 ring-blekk' : ''}`} />
);
