import { useEffect, useRef, useState, type DragEvent, type MouseEvent } from 'react';
import { ArrowLeft, ArrowRight, Ear, Plus, Power, X } from 'lucide-react';
import { findDevice, type Device, type Param } from './devices';
import { dropItem } from './dnd';
import { write } from './hooks';
import { hearWithout, patchOf, prismeOf, reductionOf, stopAudition } from './engine';
import { LISTEN } from './listen';
import { EqView } from './EqView';
import { KitView } from './KitView';
import { paramMenu } from './menus';
import { PrismeBox } from './prisme/PrismeBox';
import { MASTERS } from './loops';
import {
    allClips,
    mapDevices,
    mapTrack,
    MASTER,
    percent,
    TRACK_COLORS,
    type Project,
    type Track,
} from './model';
import { Knob } from './parts';
import { onPulse } from './pulse';
import { hotSwap } from './shortcuts';
import { findInstrument } from './sounds';
import { useLayoutKind } from './screen';
import { edit, get, say, set, useStudio } from './store';
import { SynthView } from './SynthView';

/** Det effektene ligger på: et spor, eller hele låta. */
interface Owner {
    id: string;
    devices: Device[];
    /** Bare spor kan styres av kurver. */
    track?: Track;
}

const setDevices = (owner: Owner, change: (devices: Device[]) => Device[], key = '') =>
    edit((p) => mapDevices(p, owner.id, change), key);

/** Hvor mye en kompressor demper akkurat nå. */
function Reduction({ owner, device }: { owner: string; device: string }) {
    const bar = useRef<HTMLSpanElement>(null);
    const text = useRef<HTMLSpanElement>(null);
    useEffect(() => {
        return onPulse(() => {
            const db = Math.max(0, reductionOf(owner, device));
            if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, db / 18)})`;
            write(text.current, `-${db.toFixed(1).replace('.', ',')} dB`);
        });
    }, [owner, device]);
    return (
        <div
            title="Så mye demper enheten akkurat nå"
            className="flex w-full items-center gap-2 px-1 text-[max(var(--minst,13px),0.8125rem)] text-dempet"
        >
            Demper
            <span className="relative h-2 min-w-10 flex-1 overflow-hidden rounded-full bg-linje">
                <span
                    ref={bar}
                    className="absolute inset-0 origin-right bg-korall"
                    style={{ transform: 'scaleX(0)' }}
                />
            </span>
            <span ref={text} className="w-14 text-right tabular-nums" />
        </div>
    );
}
const SQUEEZERS = ['komp', 'ott', 'lim', 'maks'];

const TONE = [
    { id: 'bright', name: 'Klang', text: 'Mørkere eller lysere' },
    { id: 'attack', name: 'Anslag', text: 'Hardt eller mykt anslag' },
    { id: 'release', name: 'Slipp', text: 'Hvor lenge tonen henger igjen' },
] as const;

/** Lyden og effektene på sporet, fra venstre mot høyre slik lyden går. */
export function DeviceView({ project }: { project: Project }) {
    const trackId = useStudio((s) => s.trackId);
    const layout = useLayoutKind();
    const wrap = layout === 'mobil' || layout === 'fold';
    const [over, setOver] = useState(false);
    const track = project.tracks.find(({ id }) => id === trackId);
    if (!track && trackId !== MASTER) {
        return <p className="m-auto px-4 text-lg text-dempet">Velg et spor først.</p>;
    }
    const owner: Owner = track
        ? { id: track.id, devices: track.devices, track }
        : { id: MASTER, devices: project.master };
    const box = `flex shrink-0 flex-col overflow-hidden rounded-rad border-2 border-linje bg-band ${wrap ? 'max-w-full' : ''} ${layout === 'mobil' ? 'w-full' : ''}`;
    return (
        <div
            onDragOver={(e: DragEvent) => {
                e.preventDefault();
                setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
                setOver(false);
                dropItem(e, { trackId: owner.id });
            }}
            className={`flex min-h-0 flex-1 items-start gap-2 overflow-auto overscroll-contain ${wrap ? 'flex-wrap content-start p-2' : 'p-3'} ${over ? 'bg-valgt' : ''}`}
        >
            {!track && <MasterBox project={project} className={box} />}
            {track && patchOf(track) && <SynthView track={track} />}
            {track && prismeOf(track) && <PrismeBox key={track.id} track={track} />}
            {track?.kind === 'drums' && <KitView project={project} track={track} box={box} />}
            {track?.kind === 'synth' && !patchOf(track) && !prismeOf(track) && (
                <section aria-label="Lyd" className={box}>
                    <h3
                        className={`flex h-8 items-center px-3 text-under font-bold text-blekk ${TRACK_COLORS[track.color]}`}
                    >
                        {track.sample ? 'Egen lyd' : findInstrument(track.sound).name}
                    </h3>
                    <div className="flex flex-col items-center gap-2 p-2.5">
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
                        <button
                            type="button"
                            onClick={hotSwap}
                            title="Q"
                            className="pressable focus-ring h-8 rounded-full bg-blekk px-4 pointer-coarse:h-11 pointer-coarse:px-6 text-under font-bold whitespace-nowrap text-white"
                        >
                            Bytt lyd
                        </button>
                    </div>
                </section>
            )}
            {owner.devices.map((device, i) => (
                <DeviceBox
                    key={device.id}
                    owner={owner}
                    device={device}
                    index={i}
                    className={box}
                    full={layout === 'mobil'}
                />
            ))}
            <button
                type="button"
                onClick={(e) => {
                    const { left, top } = e.currentTarget.getBoundingClientRect();
                    set({ picker: { x: left, y: top - 260, owner: owner.id } });
                }}
                className={`pressable focus-ring flex shrink-0 flex-col items-center justify-center gap-1 rounded-rad border-2 border-dashed border-linje px-2 text-under font-bold text-dempet hover:bg-band ${layout === 'mobil' ? 'h-16 w-full' : 'h-32 w-36'}`}
            >
                <Plus className="size-6" />
                Legg til effekt
            </button>
        </div>
    );
}

interface DeviceBoxProps {
    owner: Owner;
    device: Device;
    index: number;
    className: string;
    full: boolean;
}

/** Hør låta uten effekten, like høyt. Trykk igjen for å høre den med. */
function Without({ owner, device, name }: { owner: Owner; device: Device; name: string }) {
    const [on, setOn] = useState(false);
    // Endres noe på sporet, gjelder ikke sammenligningen lenger.
    useEffect(() => (on ? stopAudition : undefined), [on, owner.devices]);
    const listen = () => {
        if (on) return stopAudition();
        if (get().mode === 'stopp') return say('Start låta først, så hører du forskjellen.');
        setOn(true);
        void hearWithout(owner.id, owner.devices, device.id, () => setOn(false));
        say(
            `Nå hører du uten ${name}. Trykk på øret igjen, og legg merke til ${LISTEN[device.type]}.`
        );
    };
    return (
        <button
            type="button"
            aria-pressed={on}
            aria-label={on ? `Hør med ${name}` : `Hør uten ${name}`}
            title={on ? 'Hør med effekten igjen' : 'Hør uten effekten, like høyt'}
            onClick={listen}
            className={`focus-ring grid size-6 shrink-0 place-items-center rounded-full pointer-coarse:size-10 ${on ? 'animate-pulse bg-aksent text-white' : 'text-dempet hover:bg-valgt'}`}
        >
            <Ear className="size-4" />
        </button>
    );
}

function DeviceBox({ owner, device, index, className, full }: DeviceBoxProps) {
    const { track } = owner;
    const spec = findDevice(device.type);
    if (!spec) return null;
    const change = (part: Partial<Device>, key = '') =>
        setDevices(
            owner,
            (all) => all.map((d) => (d.id === device.id ? { ...d, ...part } : d)),
            key && key + device.id
        );
    const move = (by: number) =>
        setDevices(owner, (all) => {
            const next = all.filter(({ id }) => id !== device.id);
            next.splice(Math.max(0, index + by), 0, device);
            return next;
        });
    const small =
        'focus-ring grid size-6 place-items-center rounded text-dempet hover:bg-pille disabled:opacity-30 pointer-coarse:size-10';

    const curveMenu = (event: MouseEvent, param: Param) => {
        if (!track) return event.preventDefault();
        paramMenu(
            event,
            track,
            device.id,
            param,
            () => change({ values: { ...device.values, [param.id]: param.rest } }),
            { canCurve: spec.group === 'Lyd' }
        );
    };

    return (
        <section
            aria-label={spec.name}
            title={spec.text}
            data-enhet={device.id}
            className={className}
        >
            <h3 className="flex h-8 items-center gap-1 bg-pille pointer-coarse:h-11 pr-1 pl-1.5">
                <button
                    type="button"
                    aria-pressed={device.on}
                    aria-label={`${spec.name} på eller av`}
                    title="På eller av"
                    onClick={() => change({ on: !device.on })}
                    className={`focus-ring grid size-6 place-items-center rounded-full pointer-coarse:size-9 ${device.on ? 'bg-gul text-blekk' : 'bg-side text-dempet'}`}
                >
                    <Power className="size-3.5" />
                </button>
                <button
                    type="button"
                    title={`${spec.text}. Trykk for å bytte.`}
                    aria-label={`Bytt ${spec.name}`}
                    onClick={(e) => {
                        const { left, top } = e.currentTarget.getBoundingClientRect();
                        const spot = { x: left, y: top - 200 };
                        set({ picker: { ...spot, owner: owner.id, replace: device.id } });
                    }}
                    className="focus-ring min-w-0 flex-1 truncate rounded px-1 text-left text-under font-bold text-blekk hover:bg-valgt pointer-coarse:h-9"
                >
                    {spec.name}
                </button>
                {device.on && LISTEN[device.type] && (
                    <Without owner={owner} device={device} name={spec.name} />
                )}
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
                    disabled={index === owner.devices.length - 1}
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
                        setDevices(owner, (all) => all.filter(({ id }) => id !== device.id))
                    }
                    className={small}
                >
                    <X className="size-4" />
                </button>
            </h3>
            {device.type === 'eq8' ? (
                <div className={device.on ? '' : 'opacity-45'}>
                    <EqView
                        trackId={owner.id}
                        device={device}
                        onChange={(values, key) => change({ values }, key)}
                        full={full}
                    />
                </div>
            ) : (
                <div
                    className={`flex flex-wrap items-start gap-1 p-2.5 ${device.on ? '' : 'opacity-45'}`}
                >
                    {spec.params.map((param) => {
                        const put = (v: number) =>
                            change({ values: { ...device.values, [param.id]: v } }, param.id);
                        const value = device.values[param.id];
                        if (param.choices) {
                            return (
                                <label
                                    key={param.id}
                                    onContextMenu={(e) => curveMenu(e, param)}
                                    className="flex flex-col gap-1.5 px-1 text-[max(var(--minst,13px),0.8125rem)] leading-4 font-bold text-blekk"
                                >
                                    {param.name}
                                    <select
                                        value={Math.round(value)}
                                        onChange={(e) => put(Number(e.target.value))}
                                        className="focus-ring h-8 rounded-lg border-2 pointer-coarse:h-10 border-linje bg-side px-1 text-under"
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
                                curved={Boolean(
                                    track &&
                                    [track, ...allClips(track)].some(
                                        (c) => c.curves?.[`${device.id}.${param.id}`]
                                    )
                                )}
                            />
                        );
                    })}
                    {SQUEEZERS.includes(device.type) && (
                        <Reduction owner={owner.id} device={device.id} />
                    )}
                </div>
            )}
        </section>
    );
}

/** Forrest på masteren: ferdige utgaver å starte fra. */
function MasterBox({ project, className }: { project: Project; className: string }) {
    return (
        <section aria-label="Hele låta" className={className}>
            <h3 className="flex h-8 items-center studio-topp px-3 text-under font-bold pointer-coarse:h-11">
                Hele låta
            </h3>
            <div className="grid grid-cols-2 gap-1.5 p-2.5">
                {MASTERS.map(({ id, name, text, make }) => (
                    <button
                        key={id}
                        type="button"
                        title={text}
                        onClick={() => {
                            edit((p) => ({ ...p, master: make() }));
                            say(`Masteren er nå «${name}». ${text}.`);
                        }}
                        className="pressable focus-ring h-9 rounded-full bg-pille px-3 text-under font-bold whitespace-nowrap text-blekk hover:bg-valgt pointer-coarse:h-11"
                    >
                        {name}
                    </button>
                ))}
            </div>
            <label className="flex items-center gap-2 px-3 pb-2.5 text-[max(var(--minst,13px),0.8125rem)] font-bold">
                Volum
                <input
                    type="range"
                    aria-label="Volum på hele låta"
                    min={0}
                    max={1}
                    step={0.01}
                    value={project.volume}
                    onChange={(e) => {
                        const volume = Number(e.target.value);
                        edit((p) => ({ ...p, volume }), 'hoved');
                    }}
                    className="h-5 min-w-0 flex-1 cursor-pointer accent-blekk pointer-coarse:h-9"
                />
            </label>
        </section>
    );
}
