import { useEffect, useMemo, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import {
    EQ_BANDS,
    EQ_SIZE,
    eqActive,
    eqHertz,
    eqPlace,
    hertzText,
    type Device,
    type EqBand,
} from './devices';
import { eqFilters, tuneEq } from './effects';
import { spectrumOf } from './engine';
import { drag } from './hooks';
import { clamp } from './model';
import { Knob } from './parts';
import { useScale } from './size';
import { useThemeStamp } from './theme';
import { useStudio } from './store';

interface EqViewProps {
    trackId: string;
    device: Device;
    onChange: (values: Record<string, number>, key: string) => void;
    /** Bredden på skjermen er liten, så tegningen fyller den. */
    full?: boolean;
}

const POINTS = 160;
const LINES = [50, 100, 200, 500, 1000, 2000, 5000, 10000];
const LABELS = [100, 1000, 10000];
const TONES = [
    'fill-slate-500',
    'fill-orange-300',
    'fill-gul',
    'fill-emerald-300',
    'fill-himmel',
    'fill-violet-300',
    'fill-slate-500',
];

/** Regner ut kurven med de samme filtrene som lyden går gjennom. */
let quiet: OfflineAudioContext | null = null;
function responseOf(values: Record<string, number>): number[] {
    quiet ??= new OfflineAudioContext(1, 1, 48000);
    const places = Float32Array.from({ length: POINTS }, (_, i) => eqHertz(i / (POINTS - 1)));
    const total = new Array<number>(POINTS).fill(0);
    const [size, phase] = [new Float32Array(POINTS), new Float32Array(POINTS)];
    EQ_BANDS.forEach((band, i) => {
        if (!eqActive(band, values)) return;
        const nodes = eqFilters(quiet!, i);
        tuneEq(nodes, i, values, 0);
        nodes.forEach((node) => {
            node.getFrequencyResponse(places, size, phase);
            size.forEach((v, k) => (total[k] += 20 * Math.log10(Math.max(1e-5, v))));
        });
    });
    return total;
}

/** EQ med tegning: lyden som går gjennom ligger bak, og hvert bånd er et punkt eleven kan dra i. */
export function EqView({ trackId, device, onChange, full }: EqViewProps) {
    const scale = useScale();
    const stamp = useThemeStamp();
    const [width, height] = [(full ? 340 : 440) * scale, 130 * scale];
    const { values } = device;
    const chosen = useStudio((s) => s.eqBand);
    const pick = (eqBand: number) => useStudio.setState({ eqBand });
    const canvas = useRef<HTMLCanvasElement>(null);
    const svg = useRef<SVGSVGElement>(null);
    const toY = (db: number) => height / 2 - (db / (EQ_SIZE + 3)) * (height / 2);
    const curve = useMemo(() => responseOf(values), [values]);
    const line = curve
        .map((db, i) => {
            const y = clamp(toY(db), -5, height + 5);
            return `${i ? 'L' : 'M'}${((i / (POINTS - 1)) * width).toFixed(1)} ${y.toFixed(1)}`;
        })
        .join('');

    useEffect(() => {
        let frame = 0;
        let bins = new Float32Array(0);
        const el = canvas.current!;
        const paint = el.getContext('2d')!;
        const color = getComputedStyle(el).color;
        const dense = Math.min(2, window.devicePixelRatio || 1);
        el.width = width * dense;
        el.height = height * dense;
        let turn = 0;
        const draw = () => {
            frame = requestAnimationFrame(draw);
            // Annethvert bilde er nok til at spekteret flyter.
            if (turn++ % 2 > 0) return;
            const tap = spectrumOf(trackId, device.id);
            paint.clearRect(0, 0, el.width, el.height);
            if (!tap) return;
            if (bins.length !== tap.frequencyBinCount) {
                bins = new Float32Array(tap.frequencyBinCount);
            }
            tap.getFloatFrequencyData(bins);
            const wide = tap.context.sampleRate / tap.fftSize;
            paint.beginPath();
            paint.moveTo(0, el.height);
            for (let i = 0; i <= 120; i++) {
                const low = eqHertz(i / 120) / wide;
                const high = Math.max(low + 1, eqHertz((i + 1) / 120) / wide);
                let top = -140;
                for (let k = Math.floor(low); k < high && k < bins.length; k++) {
                    top = Math.max(top, bins[k]);
                }
                // Øret hører diskanten bedre enn tallene sier, så tegningen lener seg litt opp.
                const db = top + (i / 120) * 30;
                paint.lineTo((i / 120) * el.width, el.height * clamp((-12 - db) / 85, 0, 1));
            }
            paint.lineTo(el.width, el.height);
            paint.fillStyle = color;
            paint.fill();
        };
        frame = requestAnimationFrame(draw);
        return () => cancelAnimationFrame(frame);
    }, [trackId, device.id, width, height, stamp]);

    const put = (band: EqBand, part: { f?: number; g?: number; q?: number }) => {
        const next = { ...values };
        if (part.f !== undefined) next[`${band.id}.f`] = clamp(part.f, 0, 1);
        if (part.g !== undefined && band.gain) {
            next[`${band.id}.g`] = clamp(part.g, -EQ_SIZE, EQ_SIZE);
        }
        if (part.q !== undefined && band.wide) next[`${band.id}.q`] = clamp(part.q, 0, 1);
        onChange(next, band.id);
    };
    const reset = (band: EqBand) =>
        onChange(
            {
                ...values,
                [`${band.id}.f`]: eqPlace(band.hertz),
                ...(band.gain && { [`${band.id}.g`]: 0 }),
                ...(band.wide && { [`${band.id}.q`]: 0.3 }),
            },
            ''
        );
    const spot = (band: EqBand) => ({
        x: values[`${band.id}.f`] * width,
        y: band.gain ? toY(values[`${band.id}.g`]) : height / 2,
    });
    const start = (event: PointerEvent, index: number) => {
        event.stopPropagation();
        event.preventDefault();
        pick(index);
        const band = EQ_BANDS[index];
        const { [`${band.id}.f`]: f, [`${band.id}.g`]: g, [`${band.id}.q`]: q } = values;
        const slow = (e: globalThis.PointerEvent) => (e.shiftKey ? 0.25 : 1);
        drag(event, (dx, dy, e) => {
            // Med Alt blir båndet smalere og bredere i stedet.
            if (e.altKey && band.wide) return put(band, { q: q - dy / 150 });
            put(band, {
                f: f + (dx / width) * slow(e),
                g: g - (dy / (height / 2)) * (EQ_SIZE + 3) * slow(e),
            });
        });
    };
    /** Dra hvor som helst: det nærmeste båndet følger med. */
    const nearest = (event: PointerEvent) => {
        const box = svg.current!.getBoundingClientRect();
        const [x, y] = [event.clientX - box.left, event.clientY - box.top];
        const far = EQ_BANDS.map((b) => Math.hypot(spot(b).x - x, spot(b).y - y));
        const index = far.indexOf(Math.min(...far));
        if (far[index] < 40 * scale) start(event, index);
    };
    const onKey = (e: KeyboardEvent, band: EqBand) => {
        const side = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
        const up = { ArrowUp: 1, ArrowDown: -1 }[e.key];
        if (e.key === 'Delete' || e.key === 'Backspace') reset(band);
        else if (side) put(band, { f: values[`${band.id}.f`] + side * 0.01 });
        else if (up) put(band, { g: values[`${band.id}.g`] + up * 0.5 });
        else return;
        e.preventDefault();
        e.stopPropagation();
    };

    const band = EQ_BANDS[chosen];
    return (
        <div className={`flex gap-2 p-2 ${full ? 'flex-col' : ''}`}>
            <div
                className="relative overflow-hidden rounded-lg border border-linje bg-side"
                style={{ width, height, maxWidth: '100%' }}
            >
                <canvas
                    ref={canvas}
                    className="absolute inset-0 size-full text-himmel"
                    aria-hidden
                />
                <svg
                    ref={svg}
                    data-eq
                    width={width}
                    height={height}
                    onPointerDown={nearest}
                    className="absolute inset-0 touch-none"
                >
                    {LINES.map((f) => (
                        <path
                            key={f}
                            d={`M${eqPlace(f) * width} 0V${height}`}
                            className={LABELS.includes(f) ? 'stroke-slate-400' : 'stroke-linje'}
                        />
                    ))}
                    {[-12, 0, 12].map((db) => (
                        <path
                            key={db}
                            d={`M0 ${toY(db)}H${width}`}
                            className={db === 0 ? 'stroke-slate-400' : 'stroke-linje'}
                        />
                    ))}
                    {LABELS.map((f) => (
                        <text
                            key={f}
                            x={eqPlace(f) * width + (f === 10000 ? -4 : 4)}
                            textAnchor={f === 10000 ? 'end' : 'start'}
                            y={height - 5}
                            fontSize={Math.max(13, 13 * scale)}
                            className="fill-dempet font-bold"
                        >
                            {hertzText(f).replace(',0', '')}
                        </text>
                    ))}
                    <path
                        d={`${line}L${width} ${toY(0)}L0 ${toY(0)}Z`}
                        className="fill-aksent/15"
                    />
                    <path d={line} fill="none" strokeWidth={2.5} className="stroke-aksent" />
                    {EQ_BANDS.map((b, i) => {
                        const { x, y } = spot(b);
                        const r = (i === chosen ? 10 : 8) * scale;
                        const text = `${b.name}: ${hertzText(eqHertz(values[`${b.id}.f`]))}`;
                        return (
                            <g
                                key={b.id}
                                role="slider"
                                tabIndex={0}
                                aria-label={b.name}
                                aria-valuenow={values[b.gain ? `${b.id}.g` : `${b.id}.f`]}
                                aria-valuetext={text}
                                onFocus={() => pick(i)}
                                onPointerDown={(e) => start(e, i)}
                                onDoubleClick={() => reset(b)}
                                onKeyDown={(e) => onKey(e, b)}
                                className="cursor-grab outline-none active:cursor-grabbing"
                            >
                                <title>{`${text}. Dobbeltklikk for å nullstille.`}</title>
                                <circle
                                    cx={clamp(x, 11 * scale, width - 11 * scale)}
                                    cy={y}
                                    r={r}
                                    strokeWidth={i === chosen ? 3 : 1.5}
                                    className={`stroke-blekk ${TONES[i]} ${eqActive(b, values) ? '' : 'opacity-60'}`}
                                />
                            </g>
                        );
                    })}
                </svg>
            </div>
            <div
                className={`flex ${full ? 'justify-around' : 'flex-col items-center justify-center'}`}
            >
                <span className="text-under leading-5 font-bold whitespace-nowrap text-blekk">
                    {band.name}
                </span>
                <div className={`flex justify-center ${full ? '' : 'flex-nowrap'}`}>
                    <Knob
                        size={34}
                        label="Plass"
                        value={values[`${band.id}.f`]}
                        min={0}
                        max={1}
                        rest={eqPlace(band.hertz)}
                        show={(v) => hertzText(eqHertz(v))}
                        onChange={(f) => put(band, { f })}
                    />
                    {band.gain && (
                        <Knob
                            size={34}
                            label="Styrke"
                            value={values[`${band.id}.g`]}
                            min={-EQ_SIZE}
                            max={EQ_SIZE}
                            rest={0}
                            show={(v) => `${v > 0 ? '+' : ''}${v.toFixed(1).replace('.', ',')} dB`}
                            onChange={(g) => put(band, { g })}
                        />
                    )}
                    {band.wide && (
                        <Knob
                            size={34}
                            label="Smal"
                            value={values[`${band.id}.q`]}
                            min={0}
                            max={1}
                            rest={0.3}
                            show={(v) => `${Math.round(v * 100)} %`}
                            onChange={(q) => put(band, { q })}
                        />
                    )}
                    <Knob
                        size={34}
                        label="Ut"
                        value={values.ut}
                        min={-24}
                        max={24}
                        rest={0}
                        show={(v) => `${v > 0 ? '+' : ''}${v.toFixed(1).replace('.', ',')} dB`}
                        onChange={(ut) => onChange({ ...values, ut }, 'ut')}
                    />
                </div>
            </div>
        </div>
    );
}
