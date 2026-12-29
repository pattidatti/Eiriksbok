import { useMemo, useRef, type PointerEvent, type ReactNode } from 'react';
import { Dices, RotateCcw } from 'lucide-react';
import { findKey } from '../latverksted/theory';
import type { Param } from './devices';
import { audition, patchOf } from './engine';
import { drag, usePlayhead } from './hooks';
import { paramMenu } from './menus';
import { clamp, mapTrack, newClip, newId, percent, TRACK_COLORS, type Track } from './model';
import { Knob } from './parts';
import { hotSwap } from './shortcuts';
import { findInstrument } from './sounds';
import { useLayoutKind } from './screen';
import { edit, get } from './store';
import { PULSE_RATES, PULSE_SHAPES, SHAPE_POINTS, surprisePatch, SYNTH, type Patch } from './synth';
import { cycle, FRAMES } from './wavetables';

const param = (id: string) => SYNTH.params.find((p) => p.id === id)!;
const W = 176;
const H = 76;

/** Bølgesynthen: kilden til venstre, så filteret, bevegelsene og til slutt hvordan den spilles. */
export function SynthView({ track }: { track: Track }) {
    const layout = useLayoutKind();
    const wrap = layout === 'mobil' || layout === 'fold';
    const patch = patchOf(track);
    if (!patch) return null;
    const { recipe, name } = findInstrument(track.sound);
    if (recipe.kind !== 'wt') return null;

    const save = (change: (old: Patch) => Patch, key = '') =>
        edit(
            (p) =>
                mapTrack(p, track.id, (t) => ({ ...t, synth: change(patchOf(t) ?? recipe.patch) })),
            key && `synth${key}${track.id}`
        );
    const put = (id: string, v: number) =>
        save((old) => ({ ...old, values: { ...old.values, [id]: v } }), id);
    const setShape = (shape: number[], key = '') => save((old) => ({ ...old, shape }), key);
    const setTone = (id: 'attack' | 'release', v: number) =>
        edit(
            (p) => mapTrack(p, track.id, (t) => ({ ...t, tone: { ...t.tone, [id]: v } })),
            `tone${id}${track.id}`
        );

    const knob = (id: string) => {
        const p = param(id);
        return (
            <Knob
                key={id}
                label={p.name}
                value={patch.values[id]}
                min={p.min}
                max={p.max}
                rest={recipe.patch.values[id]}
                show={p.show}
                onChange={(v) => put(id, v)}
                onContextMenu={(e) =>
                    paramMenu(e, track, 'synth', p, () => put(id, recipe.patch.values[id]))
                }
                curved={Boolean(track.curves[`synth.${id}`])}
            />
        );
    };
    const choice = (id: string, className = '') => (
        <Choice
            param={param(id)}
            value={patch.values[id]}
            onChange={(v) => put(id, v)}
            className={className}
        />
    );
    const { values } = patch;

    return (
        <section
            aria-label="Bølgesynth"
            className={`flex shrink-0 flex-col overflow-hidden rounded-rad border-2 border-linje bg-band ${wrap ? 'w-full' : ''}`}
        >
            <h3
                className={`flex min-h-8 items-center gap-1.5 px-3 ${wrap ? 'flex-wrap py-1' : ''} text-under font-bold text-blekk ${TRACK_COLORS[track.color]}`}
            >
                <span className="mr-2">{name}</span>
                <HeadButton onClick={hotSwap} title="Finn en annen lyd (Q)">
                    Bytt lyd
                </HeadButton>
                <HeadButton
                    onClick={() => {
                        const fresh = surprisePatch();
                        save(() => fresh);
                        listen({ ...track, synth: fresh });
                    }}
                    title="Lag en tilfeldig lyd"
                >
                    <Dices className="size-4" />
                    Overrask meg
                </HeadButton>
                {/* På mobil står knappen der hele tida, ellers hopper panelet idet eleven skrur. */}
                {(track.synth || wrap) && (
                    <HeadButton
                        disabled={!track.synth}
                        onClick={() =>
                            edit((p) => mapTrack(p, track.id, (t) => ({ ...t, synth: undefined })))
                        }
                        title="Tilbake til slik lyden var"
                    >
                        <RotateCcw className="size-3.5" />
                        Nullstill
                    </HeadButton>
                )}
            </h3>
            <div className={wrap ? 'flex flex-wrap gap-y-3 pb-2' : 'flex divide-x-2 divide-linje'}>
                <Part title="Bølge" pick={choice('bolge')}>
                    <WaveView table={Math.round(values.bolge)} form={values.form} />
                    <Row>
                        {knob('form')}
                        {knob('spredning')}
                        {choice('stemmer', 'mt-1')}
                    </Row>
                </Part>
                <Part title="Blanding">
                    <Row>
                        {knob('sub')}
                        {knob('stoy')}
                    </Row>
                    <Row>
                        {knob('fm')}
                        {choice('fmtone', 'mt-1')}
                    </Row>
                </Part>
                <Part title="Filter" pick={choice('filter')}>
                    <Row>
                        {knob('frekvens')}
                        {knob('spiss')}
                    </Row>
                    <Row>
                        {knob('vreng')}
                        {choice('vrengtype', 'mt-1')}
                    </Row>
                </Part>
                <Part
                    title="Puls"
                    pick={
                        <span className="flex gap-1">
                            <select
                                aria-label="Form på pulsen"
                                value={PULSE_SHAPES.findIndex(
                                    ({ points }) => points.join() === patch.shape.join()
                                )}
                                onChange={(e) => setShape(PULSE_SHAPES[+e.target.value].points)}
                                className={SELECT}
                            >
                                <option value={-1} disabled>
                                    Egen
                                </option>
                                {PULSE_SHAPES.map((shape, i) => (
                                    <option key={shape.name} value={i}>
                                        {shape.name}
                                    </option>
                                ))}
                            </select>
                            {choice('fart')}
                        </span>
                    }
                >
                    <PulseView
                        points={patch.shape}
                        rate={PULSE_RATES[Math.round(values.fart)]}
                        onChange={(points) => setShape(points, 'puls')}
                    />
                    <Row>{['p_form', 'p_filter', 'p_fm', 'p_volum'].map(knob)}</Row>
                </Part>
                <Part title="Slag">
                    <Row>
                        {knob('s_tid')}
                        {knob('s_form')}
                    </Row>
                    <Row>
                        {knob('s_filter')}
                        {knob('s_fm')}
                    </Row>
                </Part>
                <Part title="Spill">
                    <Row>
                        {(['attack', 'release'] as const).map((id) => (
                            <Knob
                                key={id}
                                label={id === 'attack' ? 'Anslag' : 'Slipp'}
                                value={track.tone[id]}
                                min={0}
                                max={1}
                                rest={0.5}
                                show={percent}
                                onChange={(v) => setTone(id, v)}
                            />
                        ))}
                    </Row>
                    <Row>
                        {knob('glid')}
                        {choice('mono', 'mt-1')}
                    </Row>
                </Part>
            </div>
        </section>
    );
}

/** Spiller den nye lyden med en gang, i takt når låta går. */
function listen(track: Track) {
    const { project } = get();
    if (!project) return;
    const root = 12 * (findInstrument(track.sound).octave + 1) + (findKey(project.key).tonic % 12);
    const notes = [
        [0, 1.9],
        [2, 0.9],
        [3, 0.9],
    ].map(([at, len]) => ({ id: newId(), at, len, pitch: root, vel: 0.85 }));
    audition(track, newClip(0, 4, notes), project, () => undefined);
}

const SELECT =
    'focus-ring h-7 rounded-lg border-2 pointer-coarse:h-10 border-linje bg-side px-1 text-[max(var(--minst,13px),0.8125rem)] font-bold text-blekk';

const Row = ({ children }: { children: ReactNode }) => (
    <div className="flex items-start gap-1">{children}</div>
);

function Part({ title, pick, children }: { title: string; pick?: ReactNode; children: ReactNode }) {
    return (
        <div className="flex flex-col gap-1.5 px-1.5 py-1.5 sm:px-2.5">
            <div className="flex h-7 items-center justify-between pointer-coarse:h-10 gap-2">
                <h4 className="text-[max(var(--minst,13px),0.8125rem)] font-extrabold text-blekk">
                    {title}
                </h4>
                {pick}
            </div>
            {children}
        </div>
    );
}

interface HeadButtonProps {
    onClick: () => void;
    title: string;
    disabled?: boolean;
    children: ReactNode;
}

function HeadButton({ onClick, title, disabled, children }: HeadButtonProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            title={title}
            disabled={disabled}
            className="pressable focus-ring flex h-6 disabled:opacity-40 items-center gap-1 rounded-full bg-side px-2.5 pointer-coarse:h-9 text-[max(var(--minst,13px),0.8125rem)] font-bold text-blekk"
        >
            {children}
        </button>
    );
}

interface ChoiceProps {
    param: Param;
    value: number;
    onChange: (value: number) => void;
    className: string;
}

/** Med `className` står navnet over, som på en knott. */
function Choice({ param: p, value, onChange, className }: ChoiceProps) {
    return (
        <label
            className={`flex flex-col gap-1 text-[max(var(--minst,13px),0.8125rem)] leading-4 font-bold text-blekk ${className}`}
        >
            {className && p.name}
            <select
                aria-label={p.name}
                value={Math.round(value)}
                onChange={(e) => onChange(Number(e.target.value))}
                className={SELECT}
            >
                {p.choices!.map((text, i) => (
                    <option key={text} value={i}>
                        {text}
                    </option>
                ))}
            </select>
        </label>
    );
}

const POINTS = 88;
const waveLine = (table: number, m: number, dx: number, dy: number) =>
    Array.from(cycle(table, m, POINTS))
        .map(
            (v, i) =>
                `${(dx + (i / (POINTS - 1)) * (W - 50)).toFixed(1)},${(dy - Math.max(-1, Math.min(1, v)) * 17).toFixed(1)}`
        )
        .join(' ');

/** Bølgene i tabellen bak hverandre, med den som høres nå, tegnet tykt. */
function WaveView({ table, form }: { table: number; form: number }) {
    const back = useMemo(
        () =>
            Array.from({ length: FRAMES }, (_, i) => {
                const m = i / (FRAMES - 1);
                return waveLine(table, m, 4 + m * 42, 54 - m * 32);
            }).reverse(),
        [table]
    );
    return (
        <svg
            viewBox={`0 0 ${W} ${H}`}
            style={{ width: W, height: H }}
            className="rounded-lg bg-side"
            fill="none"
            role="img"
            aria-label={`Bølgeform, form ${percent(form)}`}
        >
            {back.map((points, i) => (
                <polyline key={i} points={points} className="stroke-linje" strokeWidth={1.5} />
            ))}
            <polyline
                points={waveLine(table, Number(form.toFixed(2)), 4 + form * 42, 54 - form * 32)}
                className="stroke-aksent"
                strokeWidth={2.5}
                strokeLinejoin="round"
            />
        </svg>
    );
}

const PULSE_WIDTH = 264;

interface PulseViewProps {
    points: number[];
    rate: number;
    onChange: (points: number[]) => void;
}

/** Formen på pulsen. Dra i feltet for å tegne din egen. */
function PulseView({ points, rate, onChange }: PulseViewProps) {
    const line = useRef<SVGLineElement>(null);
    usePlayhead((beat) => {
        const x = (((beat / rate) % 1) + 1) % 1;
        line.current?.setAttribute('transform', `translate(${x * PULSE_WIDTH} 0)`);
    });
    const paint = (event: PointerEvent<SVGSVGElement>) => {
        const box = event.currentTarget.getBoundingClientRect();
        let last: { x: number; y: number } | null = null;
        let next = points;
        const at = (e: { clientX: number; clientY: number }) => {
            const spot = {
                x: clamp(
                    Math.floor(((e.clientX - box.left) / box.width) * SHAPE_POINTS),
                    0,
                    SHAPE_POINTS - 1
                ),
                y: clamp(1 - (e.clientY - box.top - 4) / (box.height - 8), 0, 1),
            };
            const from = last ?? spot;
            // En rask hånd hopper over punkter. Fyll inn det som er imellom.
            const [low, high] = from.x < spot.x ? [from, spot] : [spot, from];
            next = next.map((v, i) =>
                i < low.x || i > high.x
                    ? v
                    : i === spot.x
                      ? spot.y
                      : low.y + ((high.y - low.y) * (i - low.x)) / Math.max(1, high.x - low.x)
            );
            last = spot;
            onChange(next);
        };
        at(event);
        drag(event, (_, __, e) => at(e));
    };
    const step = PULSE_WIDTH / SHAPE_POINTS;
    const y = (v: number) => H - 4 - v * (H - 8);
    // Slik det høres: myke linjer, men et stort hopp blir et hopp.
    const path = points
        .map((v, i) => {
            const next = points[(i + 1) % points.length];
            const end = (i + 1) * step;
            return Math.abs(next - v) > 0.25 ? `H${end}V${y(next)}` : `L${end} ${y(next)}`;
        })
        .join('');
    return (
        <svg
            data-puls
            viewBox={`0 0 ${PULSE_WIDTH} ${H}`}
            style={{ width: PULSE_WIDTH, height: H }}
            className="cursor-crosshair touch-none rounded-lg bg-side"
            onPointerDown={paint}
            role="img"
            aria-label="Formen på pulsen. Dra for å tegne."
        >
            <path d={`M0 ${H}V${y(points[0])}${path}V${H}Z`} className="fill-valgt" />
            <path
                d={`M0 ${y(points[0])}${path}`}
                className="stroke-aksent"
                strokeWidth={2.5}
                fill="none"
            />
            <line ref={line} y2={H} className="stroke-korall" strokeWidth={2} />
        </svg>
    );
}
