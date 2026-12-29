import { useEffect, useRef, type MouseEvent } from 'react';
import { Plus } from 'lucide-react';
import { flipTrack } from './actions';
import { findDevice, type Device } from './devices';
import { level } from './engine';
import { mapDevices, mapTrack, MASTER, percent, sideText, type Project, type Track } from './model';
import { Knob } from './parts';
import { onPulse } from './pulse';
import { edit, set, showPanel } from './store';

type EffectOwner = Pick<Track, 'id' | 'name' | 'devices'>;

const openPicker = (event: MouseEvent, owner: string, replace?: string) => {
    const { left, bottom } = event.currentTarget.getBoundingClientRect();
    set({ picker: { x: left, y: bottom + 4, owner, replace } });
};

/** Går til effekten i feltet nederst. */
function showDevice(owner: string, id?: string) {
    set({ trackId: owner });
    showPanel('enheter');
    if (!id) return;
    window.setTimeout(() =>
        document
            .querySelector(`[data-enhet="${CSS.escape(id)}"]`)
            ?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
    );
}

const nameOf = (device: Device) => findDevice(device.type)?.name ?? '';

/** Effektene på én linje, når det er lite plass. Pluss legger til en ny. */
export function EffectButton({ track, icon }: { track: EffectOwner; icon?: boolean }) {
    const on = track.devices.filter((d) => d.on);
    const names = on.map(nameOf).join(', ');
    return (
        <span className="flex min-w-0 gap-1">
            <button
                type="button"
                title={names ? `${names}. Trykk for å endre.` : 'Ingen effekter'}
                aria-label={`${on.length} effekter på ${track.name}`}
                onClick={() => showDevice(track.id)}
                className="pressable focus-ring h-6 min-w-0 flex-1 truncate rounded-md bg-pille px-1.5 text-left text-[max(var(--minst,13px),0.8125rem)] font-bold text-blekk hover:bg-valgt pointer-coarse:h-9"
            >
                {icon ? on.length : names || 'Ingen effekter'}
            </button>
            {!icon && (
                <button
                    type="button"
                    title="Legg til en effekt"
                    aria-label={`Legg til en effekt på ${track.name}`}
                    onClick={(e) => openPicker(e, track.id)}
                    className="pressable focus-ring grid size-6 shrink-0 place-items-center rounded-md bg-pille text-blekk hover:bg-valgt pointer-coarse:size-9"
                >
                    <Plus className="size-4" />
                </button>
            )}
        </span>
    );
}

/** Hver effekt på sin plass i mikseren. Prikken skrur den av og på. */
function EffectSlots({ track }: { track: EffectOwner }) {
    const change = (make: (all: Device[]) => Device[]) =>
        edit((p) => mapDevices(p, track.id, make));
    const flip = (id: string) =>
        change((all) => all.map((d) => (d.id === id ? { ...d, on: !d.on } : d)));
    const row = 'flex h-6 shrink-0 items-center rounded-md bg-pille';
    return (
        <ul
            aria-label={`Effekter på ${track.name}`}
            className="flex h-25 shrink-0 flex-col gap-0.5 overflow-y-auto overscroll-contain"
        >
            {track.devices.map((device) => (
                <li
                    key={device.id}
                    className={`${row} transition-opacity hover:bg-valgt ${device.on ? '' : 'opacity-50'}`}
                    onContextMenu={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        const { clientX: x, clientY: y } = e;
                        set({
                            menu: {
                                x,
                                y,
                                items: [
                                    {
                                        label: 'Bytt effekt',
                                        run: () =>
                                            set({
                                                picker: {
                                                    x,
                                                    y,
                                                    owner: track.id,
                                                    replace: device.id,
                                                },
                                            }),
                                    },
                                    {
                                        label: device.on ? 'Skru av' : 'Skru på',
                                        run: () => flip(device.id),
                                    },
                                    null,
                                    {
                                        label: 'Slett',
                                        run: () =>
                                            change((all) => all.filter((d) => d.id !== device.id)),
                                    },
                                ],
                            },
                        });
                    }}
                >
                    <button
                        type="button"
                        aria-pressed={device.on}
                        aria-label={`${nameOf(device)} på eller av`}
                        title="På eller av"
                        onClick={() => flip(device.id)}
                        className="focus-ring grid h-full w-6 shrink-0 place-items-center rounded-md"
                    >
                        <span
                            className={`size-2.5 rounded-full border-2 border-blekk ${device.on ? 'bg-gul' : ''}`}
                        />
                    </button>
                    <button
                        type="button"
                        title={`${nameOf(device)}: ${findDevice(device.type)?.text}`}
                        onClick={() => showDevice(track.id, device.id)}
                        className="focus-ring h-full min-w-0 flex-1 truncate rounded-md pr-1 text-left text-[max(var(--minst,13px),0.8125rem)] font-bold text-blekk"
                    >
                        {nameOf(device)}
                    </button>
                </li>
            ))}
            <li className="shrink-0">
                <button
                    type="button"
                    aria-label={`Legg til en effekt på ${track.name}`}
                    title="Legg til en effekt"
                    onClick={(e) => openPicker(e, track.id)}
                    className="pressable focus-ring flex h-6 w-full items-center justify-center rounded-md border-2 border-dashed border-linje text-dempet hover:bg-valgt hover:text-blekk"
                >
                    <Plus className="size-4" />
                </button>
            </li>
        </ul>
    );
}

/** Er skjermen lav, trenger klippene plassen selv. Da holder det med én linje. */
const TALL = {
    box: 'h-47 [@media(min-height:700px)]:h-66',
    slots: 'hidden [@media(min-height:700px)]:contents',
    line: '[@media(min-height:700px)]:hidden',
};
const Effects = ({ track }: { track: EffectOwner }) => (
    <>
        <span className={TALL.slots}>
            <EffectSlots track={track} />
        </span>
        <span className={TALL.line}>
            <EffectButton track={track} />
        </span>
    </>
);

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

/** Klippet som spiller, lyser i takt med lyden. Synes bare på mørk bunn. */
export function Glow({ trackId, color }: { trackId: string; color: string }) {
    const light = useRef<HTMLSpanElement>(null);
    useEffect(() => {
        let shown = 0;
        let lit = 0;
        return onPulse(() => {
            shown = Math.max(level(trackId), shown * 0.8);
            // Ti trinn er nok for øyet, og sparer maskinen for å tegne det samme på nytt.
            const next = Math.round(Math.min(1, shown * 1.6) * 10) / 10;
            if (next === lit || !light.current) return;
            lit = next;
            light.current.style.opacity = String(next);
        });
    }, [trackId]);
    return (
        <span
            ref={light}
            aria-hidden
            className={`pointer-events-none absolute -inset-0.5 rounded-lg opacity-0 blur-[7px] will-change-[opacity] motion-reduce:hidden ${color}`}
        />
    );
}

export function MuteSolo({ track }: { track: Track }) {
    const style =
        'pressable focus-ring h-6 rounded-md px-1.5 pointer-coarse:h-9 text-[max(var(--minst,13px),0.8125rem)] font-bold';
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
        <div className={`flex flex-col gap-1.5 px-1.5 py-2 ${TALL.box}`}>
            <Effects track={track} />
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
                <span className="flex h-6 items-center justify-center text-[max(var(--minst,13px),0.8125rem)] font-bold pointer-coarse:h-9">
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
        <div className={`flex flex-col gap-1.5 px-1.5 py-2 ${TALL.box}`}>
            <Effects track={whole} />
            <div className="flex min-h-0 flex-1 items-stretch justify-center gap-2">
                {swing}
                <Fader label="Volum på hele låta" value={project.volume} onChange={volume} />
                <Meter />
            </div>
            <span className="flex h-6 items-center justify-center text-[max(var(--minst,13px),0.8125rem)] font-bold">
                Hele låta
            </span>
        </div>
    );
}
