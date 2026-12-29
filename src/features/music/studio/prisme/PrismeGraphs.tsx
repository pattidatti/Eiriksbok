import { useEffect, useRef, type PointerEvent } from 'react';
import { drag } from '../hooks';
import { useThemeStamp } from '../theme';
import { clamp } from '../model';
import { drawTable, DRAW_POINTS } from './tables';
import { envTime, filterHertz, INDEX, LFO_POINTS, type PrismePatch } from './spec';
import { FRAMES } from './layout';
import { put, setShape, useLook } from './state';

/* Tegningene i Prisme: bølgene, filteret, kurvene og pulsene. */

const read = (name: string) =>
    getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim();

/** Gjør lerretet skarpt, og gir penn og størrelse. */
function pen(canvas: HTMLCanvasElement) {
    const sharp = Math.min(2, window.devicePixelRatio || 1);
    const { clientWidth: width, clientHeight: height } = canvas;
    if (width === 0) return null;
    if (
        canvas.width !== Math.round(width * sharp) ||
        canvas.height !== Math.round(height * sharp)
    ) {
        canvas.width = Math.round(width * sharp);
        canvas.height = Math.round(height * sharp);
    }
    const c = canvas.getContext('2d')!;
    c.setTransform(sharp, 0, 0, sharp, 0, 0);
    c.clearRect(0, 0, width, height);
    return { c, width, height };
}

/** Den samme bøyingen som i lyden, så bildet stemmer. */
function bend(type: number, w: number, p: number): number {
    if (type === 1) return (p * (1 + w * 7)) % 1;
    if (type === 2) {
        const knee = 0.5 - 0.47 * w;
        return p < knee ? (p * 0.5) / knee : 0.5 + ((p - knee) * 0.5) / (1 - knee);
    }
    if (type === 3) return Math.min(0.999, p / (1 - w * 0.94));
    if (type === 4) return p + ((p < 0.5 ? p * 2 : 2 - p * 2) - p) * w;
    if (type === 5) {
        const steps = 2 ** (6.5 - w * 5.5);
        return Math.floor(p * steps) / steps;
    }
    return p;
}

interface WaveProps {
    patch: PrismePatch;
    x: 'a' | 'b';
    className?: string;
}

/** Alle bølgene i familien bak hverandre. Den som høres nå, er tykk og beveger seg. */
export function WaveView({ patch, x, className = '' }: WaveProps) {
    // Tegnes på nytt når fargene byttes.
    useThemeStamp();
    const canvas = useRef<HTMLCanvasElement>(null);
    const seen = useRef('');
    const { values } = patch;
    const draw = (form: number, warp: number, on: boolean, force = false) => {
        const table = Math.round(values[`${x}_bolge`]);
        const type = Math.round(values[`${x}_boytype`]);
        const mark = `${form.toFixed(3)}/${warp.toFixed(3)}/${on}`;
        if (!canvas.current || (!force && mark === seen.current)) return;
        seen.current = mark;
        const got = pen(canvas.current);
        if (!got) return;
        const { c, width, height } = got;
        const waves = drawTable(table);
        const deep = Math.min(70, width * 0.2);
        const wide = width - deep - 16;
        const tall = height * 0.2;
        const line = (frame: number, warped: boolean) => {
            const at = clamp(frame, 0, FRAMES - 1.001);
            const [one, two] = [waves[Math.floor(at)], waves[Math.floor(at) + 1]];
            const m = at / (FRAMES - 1);
            const [left, base] = [8 + m * deep, height * 0.74 - m * height * 0.48];
            c.beginPath();
            for (let i = 0; i <= DRAW_POINTS; i++) {
                const p = i / DRAW_POINTS;
                const q = (warped ? bend(type, warp, p) : p) * (DRAW_POINTS - 1);
                const k = Math.min(DRAW_POINTS - 1, Math.floor(q));
                const v = one[k] + (two[k] - one[k]) * (at % 1);
                c.lineTo(left + p * wide, base - v * tall);
            }
            c.stroke();
        };
        c.lineJoin = 'round';
        c.lineWidth = 1;
        c.strokeStyle = read('linje');
        for (let i = FRAMES - 1; i >= 0; i -= 2) line(i, false);
        c.lineWidth = 2.75;
        c.strokeStyle = values[`${x}_pa`] < 0.5 ? read('slate-400') : read('aksent');
        line(form * (FRAMES - 1), true);
    };
    const still = () => draw(values[`${x}_form`], values[`${x}_boy`], false, true);
    useEffect(() => {
        still();
        const watch = new ResizeObserver(still);
        watch.observe(canvas.current!);
        return () => watch.disconnect();
    });
    useLook((look) =>
        draw(look.values[INDEX[`${x}_form`]], look.values[INDEX[`${x}_boy`]], look.on)
    );
    return <canvas ref={canvas} aria-hidden className={`w-full rounded-lg bg-side ${className}`} />;
}

/** Hvor mye filteret slipper gjennom ved en frekvens, i desibel. */
function passes(type: number, cut: number, res: number, f: number): number {
    const w = f / filterHertz(cut);
    if (type === 7) {
        const back = 0.3 + res * 0.66;
        const angle = 2 * Math.PI * w;
        return -10 * Math.log10(1 + back ** 2 - 2 * back * Math.cos(angle)) - 3;
    }
    if (type === 8) {
        const mouths = [
            [350, 700, 2300],
            [430, 850, 2500],
            [760, 1200, 2600],
            [540, 1850, 2600],
            [300, 2300, 3100],
        ];
        const at = Math.min(3.999, cut * 4);
        const low = Math.floor(at);
        const k = 0.34 - res * 0.26;
        const all = [0, 1, 2].reduce((sum, n) => {
            const top = mouths[low][n] + (mouths[low + 1][n] - mouths[low][n]) * (at - low);
            const v = f / top;
            return sum + ((k * v) ** 2 / ((1 - v * v) ** 2 + (k * v) ** 2)) * [2.6, 2.3, 1.7][n];
        }, 0.03);
        return 10 * Math.log10(all);
    }
    const size = (k: number, high: boolean) =>
        (high ? w ** 4 : 1) / ((1 - w * w) ** 2 + (k * w) ** 2);
    const k = 2 - res * 1.94;
    const k2 = 1.55 - res * 0.5;
    const db = (v: number) => 10 * Math.log10(v + 1e-9);
    if (type === 5) return db((w * w * (0.6 + k * 0.4) ** 2) / ((1 - w * w) ** 2 + (k * w) ** 2));
    if (type === 6) return db((1 - w * w) ** 2 / ((1 - w * w) ** 2 + (k * w) ** 2));
    const high = type === 3 || type === 4;
    const steep = type === 1 || type === 2 || type === 4;
    return db(size(k, high)) + (steep ? db(size(k2, high)) : 0);
}

/** Kurven viser hva filteret slipper gjennom. Dra i den for å skru. */
export function FilterView({ trackId, patch }: { trackId: string; patch: PrismePatch }) {
    // Tegnes på nytt når fargene byttes.
    useThemeStamp();
    const canvas = useRef<HTMLCanvasElement>(null);
    const seen = useRef('');
    const { values } = patch;
    const on = values.f_pa > 0.5;
    const draw = (cut: number, res: number, force = false) => {
        const mark = `${cut.toFixed(3)}/${res.toFixed(3)}`;
        if (!canvas.current || (!force && mark === seen.current)) return;
        seen.current = mark;
        const got = pen(canvas.current);
        if (!got) return;
        const { c, width, height } = got;
        const y = (db: number) => clamp(height * 0.42 - (db / 30) * height * 0.55, 3, height + 4);
        c.strokeStyle = read('linje');
        c.lineWidth = 1;
        [100, 1000, 10000].forEach((f) => {
            const x = (Math.log2(f / 20) / 10) * width;
            c.beginPath();
            c.moveTo(x, 0);
            c.lineTo(x, height);
            c.stroke();
        });
        c.beginPath();
        for (let x = 0; x <= width; x += 2) {
            const f = 20 * 2 ** ((x / width) * 10);
            c.lineTo(x, on ? y(passes(Math.round(values.f_type), cut, res, f)) : y(0));
        }
        c.strokeStyle = on ? read('aksent') : read('slate-400');
        c.lineWidth = 2.75;
        c.lineJoin = 'round';
        c.stroke();
        c.lineTo(width, height);
        c.lineTo(0, height);
        c.globalAlpha = 0.13;
        c.fillStyle = on ? read('aksent') : read('slate-400');
        c.fill();
        c.globalAlpha = 1;
    };
    const still = () => draw(values.f_apning, values.f_spiss, true);
    useEffect(() => {
        still();
        const watch = new ResizeObserver(still);
        watch.observe(canvas.current!);
        return () => watch.disconnect();
    });
    useLook((look) => draw(look.values[INDEX.f_apning], look.values[INDEX.f_spiss]));
    const move = (event: PointerEvent) => {
        const { width, height } = event.currentTarget.getBoundingClientRect();
        const [cut, res] = [values.f_apning, values.f_spiss];
        drag(event, (dx, dy) => {
            put(trackId, 'f_apning', clamp(cut + dx / width, 0, 1));
            if (Math.abs(dy) > 8) put(trackId, 'f_spiss', clamp(res - dy / height, 0, 1));
        });
    };
    return (
        <canvas
            ref={canvas}
            onPointerDown={move}
            title="Dra sidelengs for åpning, opp og ned for spiss"
            aria-hidden
            className="h-24 w-full [@media(max-height:700px)]:h-16 cursor-move touch-none rounded-lg bg-side"
        />
    );
}

const W = 400;
const H = 100;

/** En kurve med fire deler. Dra i punktene. */
export function EnvView({ trackId, patch, n }: { trackId: string; patch: PrismePatch; n: number }) {
    const { values } = patch;
    const dot = useRef<SVGLineElement>(null);
    useLook((look) => {
        if (!dot.current) return;
        const y = H - 6 - look.env[n - 1] * (H - 14);
        dot.current.setAttribute('transform', `translate(0 ${y})`);
        dot.current.style.opacity = look.on ? '0.8' : '0';
    });
    const [a, d, s, r] = ['a', 'd', 's', 'r'].map((x) => values[`e${n}_${x}`]);
    // Hver del får inntil en fjerdedel av bredden, og holdet får resten.
    const part = W * 0.26;
    const xa = 6 + a * part;
    const xd = xa + 6 + d * part;
    const xs = Math.max(xd + 24, W * 0.7);
    const xr = xs + 4 + r * part;
    const y = (v: number) => H - 6 - v * (H - 14);
    const hold = y(s);
    const path = `M6 ${y(0)}Q${xa - (xa - 6) * 0.3} ${y(0.5)} ${xa} ${y(1)}C${xa + (xd - xa) * 0.25} ${hold + (y(1) - hold) * 0.3} ${xa + (xd - xa) * 0.5} ${hold} ${xd} ${hold}H${xs}C${xs + (xr - xs) * 0.25} ${y(s * 0.3)} ${xs + (xr - xs) * 0.5} ${y(0)} ${xr} ${y(0)}`;
    const grab = (event: PointerEvent<SVGElement>, x: 'a' | 'd' | 'r') => {
        event.stopPropagation();
        const box = event.currentTarget.ownerSVGElement!.getBoundingClientRect();
        const [start, high] = [values[`e${n}_${x}`], s];
        drag(event, (dx, dy) => {
            put(trackId, `e${n}_${x}`, clamp(start + ((dx / box.width) * W) / part, 0, 1));
            if (x === 'd') put(trackId, `e${n}_s`, clamp(high - (dy / box.height) * 1.15, 0, 1));
        });
    };
    return (
        <svg
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
            className="h-full min-h-24 w-full touch-none rounded-lg bg-side"
            role="img"
            aria-label={`Kurve ${n}: anslag ${Math.round(envTime(a) * 1000)} millisekunder`}
        >
            <path d={`${path}Z`} className="fill-valgt" />
            <path
                d={path}
                fill="none"
                className="stroke-aksent"
                strokeWidth={2.75}
                vectorEffect="non-scaling-stroke"
            />
            <line
                ref={dot}
                x1={0}
                x2={W}
                className="stroke-korall"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                style={{ opacity: 0 }}
                vectorEffect="non-scaling-stroke"
            />
            {(
                [
                    ['a', xa, y(1)],
                    ['d', xd, hold],
                    ['r', xr, y(0)],
                ] as const
            ).map(([x, cx, cy]) => (
                <g key={x} onPointerDown={(e) => grab(e, x)} className="cursor-move">
                    <ellipse cx={cx} cy={cy} rx={16} ry={20} fill="transparent" />
                    <path
                        d={`M${cx} ${cy}h0.01`}
                        className="stroke-blekk"
                        strokeWidth={13}
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                    />
                </g>
            ))}
        </svg>
    );
}

/** Pulsen. Dra i feltet for å tegne din egen form. */
export function LfoView({ trackId, patch, n }: { trackId: string; patch: PrismePatch; n: number }) {
    const points = patch.shapes[n - 1];
    const line = useRef<SVGLineElement>(null);
    useLook((look) => {
        line.current?.setAttribute('transform', `translate(${look.lfo[n - 1] * W} 0)`);
        if (line.current) line.current.style.opacity = look.on ? '1' : '0.25';
    });
    const paint = (event: PointerEvent<SVGSVGElement>) => {
        const box = event.currentTarget.getBoundingClientRect();
        let last: { x: number; y: number } | null = null;
        let next = points;
        const at = (e: { clientX: number; clientY: number }) => {
            const spot = {
                x: clamp(
                    Math.floor(((e.clientX - box.left) / box.width) * LFO_POINTS),
                    0,
                    LFO_POINTS - 1
                ),
                y: clamp(1 - (e.clientY - box.top - 5) / (box.height - 10), 0, 1),
            };
            const from = last ?? spot;
            // En rask hånd hopper over punkter. Fyll inn det som er imellom.
            const [low, high] = from.x < spot.x ? [from, spot] : [spot, from];
            next = next.map((v, i) => {
                if (i < low.x || i > high.x) return v;
                if (i === spot.x) return spot.y;
                return low.y + ((high.y - low.y) * (i - low.x)) / Math.max(1, high.x - low.x);
            });
            last = spot;
            setShape(trackId, n - 1, next, `puls${n}`);
        };
        at(event);
        drag(event, (_, __, e) => at(e));
    };
    const step = W / LFO_POINTS;
    const y = (v: number) => H - 5 - v * (H - 10);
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
            data-puls={n}
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
            className="h-full min-h-24 w-full cursor-crosshair touch-none rounded-lg bg-side"
            onPointerDown={paint}
            role="img"
            aria-label={`Formen på puls ${n}. Dra for å tegne.`}
        >
            {[1, 2, 3].map((i) => (
                <line
                    key={i}
                    x1={(i * W) / 4}
                    x2={(i * W) / 4}
                    y2={H}
                    className="stroke-linje"
                    vectorEffect="non-scaling-stroke"
                />
            ))}
            <path d={`M0 ${H}V${y(points[0])}${path}V${H}Z`} className="fill-valgt" />
            <path
                d={`M0 ${y(points[0])}${path}`}
                className="stroke-aksent"
                strokeWidth={2.75}
                fill="none"
                vectorEffect="non-scaling-stroke"
            />
            <line
                ref={line}
                y2={H}
                className="stroke-korall"
                strokeWidth={2.5}
                style={{ opacity: 0.25 }}
                vectorEffect="non-scaling-stroke"
            />
        </svg>
    );
}
