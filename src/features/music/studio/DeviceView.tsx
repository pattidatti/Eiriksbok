import { useState, type DragEvent, type MouseEvent } from 'react';
import { ArrowLeft, ArrowRight, Plus, Power, X } from 'lucide-react';
import { findDevice, type Device, type Param } from './devices';
import { dropItem } from './dnd';
import { mapTrack, percent, TRACK_COLORS, type Project, type Track } from './model';
import { Knob } from './parts';
import { hotSwap } from './shortcuts';
import { findInstrument, findKit } from './sounds';
import { edit, set, useStudio } from './store';

const setDevices = (track: Track, change: (devices: Device[]) => Device[], key = '') =>
    edit((p) => mapTrack(p, track.id, (t) => ({ ...t, devices: change(t.devices) })), key);

const TONE = [
    { id: 'bright', name: 'Klang', text: 'Mørkere eller lysere' },
    { id: 'attack', name: 'Anslag', text: 'Hardt eller mykt anslag' },
    { id: 'release', name: 'Slipp', text: 'Hvor lenge tonen henger igjen' },
] as const;

/** Lyden og effektene på sporet, fra venstre mot høyre slik lyden går. */
export function DeviceView({ project }: { project: Project }) {
    const trackId = useStudio((s) => s.trackId);
    const [over, setOver] = useState(false);
    const track = project.tracks.find(({ id }) => id === trackId);
    if (!track) {
        return <p className="m-auto px-4 text-lg text-dempet">Velg et spor først.</p>;
    }
    const box = 'flex shrink-0 flex-col overflow-hidden rounded-rad border-2 border-linje bg-band';
    return (
        <div
            onDragOver={(e: DragEvent) => {
                e.preventDefault();
                setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
                setOver(false);
                dropItem(e, { trackId: track.id });
            }}
            className={`flex min-h-0 flex-1 items-start gap-2 overflow-auto p-3 ${over ? 'bg-valgt' : ''}`}
        >
            {track.kind !== 'audio' && (
                <section aria-label="Lyd" className={box}>
                    <h3
                        className={`flex h-8 items-center px-3 text-under font-bold text-blekk ${TRACK_COLORS[track.color]}`}
                    >
                        {track.kind === 'drums'
                            ? findKit(track.sound).name
                            : track.sample
                              ? 'Egen lyd'
                              : findInstrument(track.sound).name}
                    </h3>
                    <div className="flex flex-col items-center gap-2 p-2.5">
                        {track.kind === 'synth' && (
                            <div className="flex gap-1">
                                {TONE.map(({ id, name }) => (
                                    <Knob
                                        key={id}
                                        label={name}
                                        value={track.tone[id]}
                                        min={0}
                                        max={1}
                                        rest={0.5}
                                        show={percent}
                                        onChange={(v) =>
                                            edit(
                                                (p) =>
                                                    mapTrack(p, track.id, (t) => ({
                                                        ...t,
                                                        tone: { ...t.tone, [id]: v },
                                                    })),
                                                `tone${id}${track.id}`
                                            )
                                        }
                                    />
                                ))}
                            </div>
                        )}
                        <button
                            type="button"
                            onClick={hotSwap}
                            title="Q"
                            className="pressable focus-ring h-8 rounded-full bg-blekk px-4 text-under font-bold whitespace-nowrap text-white"
                        >
                            Bytt lyd
                        </button>
                    </div>
                </section>
            )}
            {track.devices.map((device, i) => (
                <DeviceBox
                    key={device.id}
                    track={track}
                    device={device}
                    index={i}
                    className={box}
                />
            ))}
            <button
                type="button"
                onClick={() => set({ browser: true, shelf: 'effekter' })}
                className="pressable focus-ring flex h-32 w-36 shrink-0 flex-col items-center justify-center gap-1 rounded-rad border-2 border-dashed border-linje px-2 text-under font-bold text-dempet hover:bg-band"
            >
                <Plus className="size-6" />
                Finn en effekt
            </button>
        </div>
    );
}

interface DeviceBoxProps {
    track: Track;
    device: Device;
    index: number;
    className: string;
}

function DeviceBox({ track, device, index, className }: DeviceBoxProps) {
    const spec = findDevice(device.type);
    if (!spec) return null;
    const change = (part: Partial<Device>, key = '') =>
        setDevices(
            track,
            (all) => all.map((d) => (d.id === device.id ? { ...d, ...part } : d)),
            key && key + device.id
        );
    const move = (by: number) =>
        setDevices(track, (all) => {
            const next = all.filter(({ id }) => id !== device.id);
            next.splice(Math.max(0, index + by), 0, device);
            return next;
        });
    const small =
        'focus-ring grid size-6 place-items-center rounded text-dempet hover:bg-pille disabled:opacity-30';

    /** Høyreklikk på en knott: la en kurve styre den. */
    const curveMenu = (event: MouseEvent, param: Param) => {
        event.preventDefault();
        const id = `${device.id}.${param.id}`;
        set({
            menu: {
                x: event.clientX,
                y: event.clientY,
                items: [
                    {
                        label: 'Styr med en kurve',
                        disabled: spec.group === 'Toner',
                        run: () =>
                            set((s) => ({
                                view: 'tid',
                                showCurves: true,
                                curveOf: { ...s.curveOf, [track.id]: id },
                            })),
                    },
                    {
                        label: 'Slett kurven',
                        disabled: !track.curves[id],
                        run: () =>
                            edit((p) =>
                                mapTrack(p, track.id, (t) => {
                                    const curves = { ...t.curves };
                                    delete curves[id];
                                    return { ...t, curves };
                                })
                            ),
                    },
                    {
                        label: 'Nullstill',
                        keys: 'dobbeltklikk',
                        run: () => change({ values: { ...device.values, [param.id]: param.rest } }),
                    },
                ],
            },
        });
    };

    return (
        <section aria-label={spec.name} title={spec.text} className={className}>
            <h3 className="flex h-8 items-center gap-1 bg-pille pr-1 pl-1.5">
                <button
                    type="button"
                    aria-pressed={device.on}
                    aria-label={`${spec.name} på eller av`}
                    title="På eller av"
                    onClick={() => change({ on: !device.on })}
                    className={`focus-ring grid size-6 place-items-center rounded-full ${device.on ? 'bg-gul text-blekk' : 'bg-side text-dempet'}`}
                >
                    <Power className="size-3.5" />
                </button>
                <span className="min-w-0 flex-1 truncate px-1 text-under font-bold text-blekk">
                    {spec.name}
                </span>
                <button
                    type="button"
                    aria-label="Flytt til venstre"
                    title="Flytt til venstre"
                    disabled={index === 0}
                    onClick={() => move(-1)}
                    className={small}
                >
                    <ArrowLeft className="size-4" />
                </button>
                <button
                    type="button"
                    aria-label="Flytt til høyre"
                    title="Flytt til høyre"
                    disabled={index === track.devices.length - 1}
                    onClick={() => move(1)}
                    className={small}
                >
                    <ArrowRight className="size-4" />
                </button>
                <button
                    type="button"
                    aria-label={`Slett ${spec.name}`}
                    title="Slett"
                    onClick={() =>
                        setDevices(track, (all) => all.filter(({ id }) => id !== device.id))
                    }
                    className={small}
                >
                    <X className="size-4" />
                </button>
            </h3>
            <div className={`flex items-start gap-1 p-2.5 ${device.on ? '' : 'opacity-45'}`}>
                {spec.params.map((param) => {
                    const put = (v: number) =>
                        change({ values: { ...device.values, [param.id]: v } }, param.id);
                    const value = device.values[param.id];
                    if (param.choices) {
                        return (
                            <label
                                key={param.id}
                                onContextMenu={(e) => curveMenu(e, param)}
                                className="flex flex-col gap-1.5 px-1 text-[13px] leading-4 font-bold text-blekk"
                            >
                                {param.name}
                                <select
                                    value={Math.round(value)}
                                    onChange={(e) => put(Number(e.target.value))}
                                    className="focus-ring h-8 rounded-lg border-2 border-linje bg-side px-1 text-under"
                                >
                                    {param.choices.map((name, i) => (
                                        <option key={name} value={i}>
                                            {name}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        );
                    }
                    return (
                        <Knob
                            key={param.id}
                            label={param.name}
                            value={value}
                            min={param.min}
                            max={param.max}
                            rest={param.rest}
                            show={param.show}
                            onChange={put}
                            onContextMenu={(e) => curveMenu(e, param)}
                            curved={Boolean(track.curves[`${device.id}.${param.id}`])}
                        />
                    );
                })}
            </div>
        </section>
    );
}
