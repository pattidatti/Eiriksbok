import { useEffect, useRef } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { flipTrack } from './actions';
import { findDevice } from './devices';
import { level } from './engine';
import { mapTrack, MASTER, percent, sideText, type Project, type Track } from './model';
import { Knob } from './parts';
import { onPulse } from './pulse';
import { edit, set, showPanel } from './store';

type Effects = Pick<Track, 'id' | 'name' | 'devices'>;

/** Hvor mange effekter sporet har. Ett trykk viser dem. */
export function EffectButton({ track, icon }: { track: Effects; icon?: boolean }) {
    const count = track.devices.filter(({ on }) => on).length;
    return (
        <button
            type="button"
            title={
                track.devices.map((d) => findDevice(d.type)?.name).join(', ') || 'Ingen effekter'
            }
            aria-label={`${count} effekter på ${track.name}`}
            onClick={() => {
                set({ trackId: track.id });
                showPanel('enheter');
            }}
            className="pressable focus-ring flex h-6 items-center justify-center gap-1 rounded-md bg-pille px-1.5 text-[max(13px,0.8125rem)] font-bold whitespace-nowrap text-blekk hover:bg-valgt pointer-coarse:h-9"
        >
            <SlidersHorizontal className="size-3.5" />
            {icon ? count : count === 1 ? '1 effekt' : `${count} effekter`}
        </button>
    );
}

const FALL = 0.886;
/** Rødt når lyden er på vei til å sprekke. */
const TOO_LOUD = 0.93;

/** Viser hvor sterk lyden er. Tegnes utenom React, så den ikke koster noe på en treg maskin. */
export function Meter({ trackId, flat }: { trackId?: string; flat?: boolean }) {
    const bar = useRef<HTMLDivElement>(null);
    useEffect(() => {
        let shown = 0;
        return onPulse(() => {
            const loud = Math.max(level(trackId), shown * FALL);
            shown = loud < 0.0004 ? 0 : loud;
            if (!bar.current) return;
            const size = Math.min(1, Math.sqrt(shown)).toFixed(2);
            bar.current.style.transform = flat ? `scaleX(${size})` : `scaleY(${size})`;
            bar.current.style.backgroundColor =
                shown > TOO_LOUD ? 'var(--color-korall)' : 'var(--color-aksent)';
        });
    }, [trackId, flat]);
    return (
        <div
            className={`overflow-hidden rounded-full bg-linje ${flat ? 'h-1.5 w-full' : 'h-full w-2.5'}`}
        >
            <div
                ref={bar}
                className={`h-full ${flat ? 'origin-left' : 'origin-bottom'}`}
                style={{ transform: flat ? 'scaleX(0)' : 'scaleY(0)' }}
            />
        </div>
    );
}

export function MuteSolo({ track }: { track: Track }) {
    const style =
        'pressable focus-ring h-6 rounded-md px-1.5 pointer-coarse:h-9 text-[max(13px,0.8125rem)] font-bold';
    return (
        <>
            <button
                type="button"
                aria-pressed={track.mute}
                title="Skru av lyden på sporet (0)"
                onClick={() => flipTrack(track.id, 'mute')}
                className={`${style} ${track.mute ? 'bg-korall text-blekk' : 'bg-pille text-blekk hover:bg-valgt'}`}
            >
                Demp
            </button>
            <button
                type="button"
                aria-pressed={track.solo}
                title="Hør bare dette sporet (S)"
                onClick={() => flipTrack(track.id, 'solo')}
                className={`${style} ${track.solo ? 'bg-gul text-blekk' : 'bg-pille text-blekk hover:bg-valgt'}`}
            >
                Solo
            </button>
        </>
    );
}

interface FaderProps {
    label: string;
    value: number;
    onChange: (value: number) => void;
}

const Fader = ({ label, value, onChange }: FaderProps) => (
    <input
        type="range"
        aria-label={label}
        title={`${label}: ${percent(value)}`}
        min={0}
        max={1}
        step={0.01}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        onDoubleClick={() => onChange(0.8)}
        className="h-full w-5 cursor-pointer accent-blekk"
        style={{ writingMode: 'vertical-lr', direction: 'rtl' }}
    />
);

const setTrack = (track: Track, part: Partial<Track>, key: string) =>
    edit((p) => mapTrack(p, track.id, (t) => ({ ...t, ...part })), key + track.id);

/** Volum, side, demp og solo for ett spor. `small` brukes når det er lite plass i høyden. */
export function Channel({ track, small }: { track: Track; small: boolean }) {
    const volume = (v: number) => setTrack(track, { volume: v }, 'vol');
    if (small) {
        return (
            <div className="flex flex-col gap-1 px-1.5 py-1.5">
                <div className="flex justify-center gap-1">
                    <MuteSolo track={track} />
                </div>
                <span className="contents pointer-coarse:hidden">
                    <EffectButton track={track} />
                </span>
                <input
                    type="range"
                    aria-label={`Volum på ${track.name}`}
                    title={`Volum: ${percent(track.volume)}`}
                    min={0}
                    max={1}
                    step={0.01}
                    value={track.volume}
                    onChange={(e) => volume(Number(e.target.value))}
                    onDoubleClick={() => volume(0.8)}
                    className="h-4 w-full cursor-pointer accent-blekk pointer-coarse:h-9"
                />
                <Meter trackId={track.id} flat />
            </div>
        );
    }
    return (
        <div className="flex h-47 flex-col gap-1.5 px-1.5 py-2">
            <EffectButton track={track} />
            <div className="flex min-h-0 flex-1 items-stretch justify-center gap-2">
                <Knob
                    label="Side"
                    value={track.pan}
                    min={-1}
                    max={1}
                    rest={0}
                    show={sideText}
                    onChange={(pan) => setTrack(track, { pan }, 'pan')}
                />
                <Fader label={`Volum på ${track.name}`} value={track.volume} onChange={volume} />
                <Meter trackId={track.id} />
            </div>
            <div className="flex justify-center gap-1">
                <MuteSolo track={track} />
            </div>
        </div>
    );
}

export function MainChannel({ project, small }: { project: Project; small: boolean }) {
    const volume = (v: number) => edit((p) => ({ ...p, volume: v }), 'hoved');
    const whole = { id: MASTER, name: 'hele låta', devices: project.master };
    const swing = (
        <Knob
            label="Swing"
            value={project.swing}
            min={0}
            max={1}
            rest={0}
            show={percent}
            hideText={small}
            size={small ? 34 : 44}
            onChange={(v) => edit((p) => ({ ...p, swing: v }), 'swing')}
        />
    );
    if (small) {
        return (
            <div className="flex flex-col gap-1 px-1.5 py-1.5">
                <span className="flex h-6 items-center justify-center text-[max(13px,0.8125rem)] font-bold pointer-coarse:h-9">
                    Hele låta
                </span>
                <EffectButton track={whole} />
                <input
                    type="range"
                    aria-label="Volum på hele låta"
                    min={0}
                    max={1}
                    step={0.01}
                    value={project.volume}
                    onChange={(e) => volume(Number(e.target.value))}
                    className="h-4 w-full cursor-pointer accent-blekk pointer-coarse:h-9"
                />
                <Meter flat />
            </div>
        );
    }
    return (
        <div className="flex h-47 flex-col gap-1.5 px-1.5 py-2">
            <EffectButton track={whole} />
            <div className="flex min-h-0 flex-1 items-stretch justify-center gap-2">
                {swing}
                <Fader label="Volum på hele låta" value={project.volume} onChange={volume} />
                <Meter />
            </div>
            <span className="flex h-6 items-center justify-center text-[max(13px,0.8125rem)] font-bold">
                Hele låta
            </span>
        </div>
    );
}
