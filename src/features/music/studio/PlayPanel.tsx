import { useEffect, useRef, useState } from 'react';
import { findKey } from '../latverksted/theory';
import { micLevel, press, release, releaseAll } from './actions';
import { DRUMS, findInstrument } from './instruments';
import { clamp, inScale, pitchName, TRACK_COLORS, type Project, type Track } from './model';
import { SmallButton } from './parts';
import { say, useStudio } from './store';

/** Tastene på maskinen, i samme rekkefølge som tangentene fra C og oppover. */
const KEYS = [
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
const PADS = ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK'];
const BLACK = [1, 3, 6, 8, 10];

export function PlayPanel({ project }: { project: Project }) {
    const trackId = useStudio((s) => s.trackId);
    const track = project.tracks.find(({ id }) => id === trackId);
    if (!track) {
        return <p className="m-auto px-4 text-lg text-dempet">Velg et spor for å spille på det.</p>;
    }
    if (track.kind === 'audio') return <Microphone />;
    return <Keys key={track.id + track.sound} track={track} keyId={project.key} />;
}

function Microphone() {
    const mode = useStudio((s) => s.mode);
    const bar = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (mode === 'stopp') return;
        const timer = window.setInterval(() => {
            if (bar.current) bar.current.style.width = `${Math.min(100, micLevel() * 130)}%`;
        }, 60);
        return () => window.clearInterval(timer);
    }, [mode]);
    return (
        <div className="m-auto flex w-full max-w-xl flex-col gap-3 px-4 text-center">
            <p className="text-lg font-bold text-blekk">
                {mode === 'opptak' ? 'Opptaket går' : 'Trykk på den røde knappen for å ta opp'}
            </p>
            <div className="h-4 overflow-hidden rounded-full bg-pille">
                <div ref={bar} className="h-full w-0 bg-aksent" />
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
    const [octave, setOctave] = useState(() => findInstrument(track.sound).octave);
    const [down, setDown] = useState<string[]>([]);
    const [midi, setMidi] = useState(false);
    const key = findKey(keyId);
    const base = 12 * (octave + 1);
    const pitchOf = (code: string) =>
        drums ? PADS.indexOf(code) : KEYS.findIndex(([c]) => c === code);

    const on = (code: string, vel?: number) => {
        const index = pitchOf(code);
        if (index === -1) return;
        press(code, drums ? index : base + index, vel);
        setDown((all) => [...all, code]);
    };
    const off = (code: string) => {
        release(code);
        setDown((all) => all.filter((c) => c !== code));
    };

    useEffect(() => {
        const free = (e: KeyboardEvent) =>
            !e.ctrlKey &&
            !e.metaKey &&
            !e.altKey &&
            !(e.target instanceof HTMLInputElement && e.target.type !== 'range') &&
            !(e.target instanceof HTMLSelectElement);
        const keyDown = (e: KeyboardEvent) => {
            if (!free(e) || pitchOf(e.code) === -1) return;
            e.preventDefault();
            if (!e.repeat) on(e.code);
        };
        const keyUp = (e: KeyboardEvent) => pitchOf(e.code) !== -1 && off(e.code);
        const leave = () => {
            releaseAll();
            setDown([]);
        };
        window.addEventListener('keydown', keyDown);
        window.addEventListener('keyup', keyUp);
        window.addEventListener('blur', leave);
        return () => {
            window.removeEventListener('keydown', keyDown);
            window.removeEventListener('keyup', keyUp);
            window.removeEventListener('blur', leave);
        };
    });
    useEffect(() => releaseAll, []);

    useEffect(() => {
        if (!midi) return;
        let access: MIDIAccess | null = null;
        let open = true;
        const hear = (e: MIDIMessageEvent) => {
            const [status, pitch, strength] = e.data ?? [];
            const kind = status & 0xf0;
            const code = `midi${pitch}`;
            if (kind === 0x90 && strength > 0)
                press(code, drums ? pitch % 8 : pitch, strength / 127);
            else if (kind === 0x80 || kind === 0x90) release(code);
        };
        const connect = () => access?.inputs.forEach((input) => (input.onmidimessage = hear));
        navigator
            .requestMIDIAccess?.()
            .then((found) => {
                if (!open) return;
                access = found;
                connect();
                found.onstatechange = connect;
                say(
                    found.inputs.size > 0
                        ? 'Keyboardet er koblet til. Spill i vei!'
                        : 'Fant ikke noe keyboard. Koble det til med USB.'
                );
            })
            .catch(() => {
                setMidi(false);
                say('Nettleseren får ikke bruke MIDI-keyboard.');
            });
        return () => {
            open = false;
            access?.inputs.forEach((input) => (input.onmidimessage = null));
        };
    }, [midi, drums]);

    const pointer = (code: string) => ({
        onPointerDown: () => on(code),
        onPointerUp: () => off(code),
        onPointerLeave: () => down.includes(code) && off(code),
        onPointerCancel: () => off(code),
    });

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-2 px-3 py-2">
            <div className="flex shrink-0 flex-wrap items-center gap-2">
                {!drums && (
                    <>
                        <SmallButton
                            disabled={octave <= 1}
                            onClick={() => setOctave(clamp(octave - 1, 1, 6))}
                        >
                            Dypere
                        </SmallButton>
                        <SmallButton
                            disabled={octave >= 6}
                            onClick={() => setOctave(clamp(octave + 1, 1, 6))}
                        >
                            Lysere
                        </SmallButton>
                    </>
                )}
                {'requestMIDIAccess' in navigator && (
                    <SmallButton on={midi} onClick={() => setMidi(!midi)}>
                        MIDI-keyboard
                    </SmallButton>
                )}
                <span className="text-under text-dempet">
                    {drums
                        ? 'Trykk på putene eller tastene A til K.'
                        : `Bruk tastene på maskinen. Prikkene viser tonene i ${key.name}.`}{' '}
                    Ta opp med den røde knappen.
                </span>
            </div>
            {drums ? (
                <div className="grid min-h-0 flex-1 grid-cols-4 gap-2">
                    {DRUMS.map(({ name }, i) => (
                        <button
                            key={name}
                            type="button"
                            {...pointer(PADS[i])}
                            className={`focus-ring touch-none rounded-rad text-blekk select-none ${
                                down.includes(PADS[i])
                                    ? 'bg-blekk text-white'
                                    : TRACK_COLORS[track.color]
                            }`}
                        >
                            <span className="block text-lg font-bold">{name}</span>
                            <span className="text-under">{'ASDFGHJK'[i]}</span>
                        </button>
                    ))}
                </div>
            ) : (
                <div className="relative mx-auto flex min-h-28 w-full max-w-4xl flex-1 touch-none select-none">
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
                                    className={`focus-ring flex h-full w-full flex-col items-center justify-end rounded-b-lg border border-blekk pb-2 text-blekk ${down.includes(code) ? 'bg-himmel' : 'bg-side'}`}
                                >
                                    <Dot on={inScale(key, pitch)} />
                                    <span className="text-lg font-bold">
                                        {pitchName(key, pitch)}
                                    </span>
                                    <span className="text-under text-dempet">{letter}</span>
                                </button>
                                {black && (
                                    <button
                                        type="button"
                                        {...pointer(black[0])}
                                        className={`focus-ring absolute top-0 right-0 z-10 flex h-3/5 w-3/5 translate-x-1/2 flex-col items-center justify-end rounded-b-lg pb-1.5 text-white ${down.includes(black[0]) ? 'bg-aksent' : 'bg-blekk'}`}
                                    >
                                        <Dot on={inScale(key, pitch + 1)} />
                                        <span className="text-under font-bold">
                                            {pitchName(key, pitch + 1)}
                                        </span>
                                        <span className="text-under text-himmel">{black[1]}</span>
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
