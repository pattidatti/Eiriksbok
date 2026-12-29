import {
    memo,
    useRef,
    useState,
    type KeyboardEvent,
    type MouseEvent,
    type PointerEvent,
} from 'react';
import { drag } from '../hooks';
import { trackOf } from '../actions';
import { paramMenu } from '../menus';
import { isFinger } from '../touch';
import { INK, sourceName } from './sources';
import { INDEX, longName, paramOf, type PrismePatch, type SourceId } from './spec';
import { link, put, setPrismeView, useLook, usePrisme } from './state';

const START = 135;
const SWEEP = 270;
const spot = (degrees: number, r: number) => {
    const a = (degrees * Math.PI) / 180;
    return `${(24 + r * Math.cos(a)).toFixed(2)} ${(24 + r * Math.sin(a)).toFixed(2)}`;
};
const arc = (from: number, to: number, r: number) =>
    `M${spot(from, r)}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${spot(to, r)}`;
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

interface KnobProps {
    id: string;
    trackId: string;
    patch: PrismePatch;
    label?: string;
    size?: number;
    /** Verdien lyden er laget med. Dobbeltklikk går tilbake hit. */
    rest: number;
    curved?: boolean;
}

/** En knott på Prisme. Bare det den viser, avgjør om den tegnes på nytt. */
export function PrismeKnob({ patch, ...props }: KnobProps) {
    const mods = patch.links
        .filter(({ to }) => to === props.id)
        .map(({ from, size }) => `${from}:${size}`)
        .join();
    const label = props.label ?? (longName(props.id, patch.macros).replace(/^[AB]: /, '') || '');
    return <Face {...props} label={label} value={patch.values[props.id]} mods={mods} />;
}

interface FaceProps extends Omit<KnobProps, 'patch'> {
    label: string;
    value: number;
    /** «l1:0.5,e2:-0.2» */
    mods: string;
}

const Face = memo(function Face(props: FaceProps) {
    const { id, trackId, label, value, mods, rest, curved, size = 48 } = props;
    const param = paramOf(id);
    const { min, max } = param;
    const armed = usePrisme((s) => s.armed);
    const linking = armed !== null && armed !== id && param.moves ? armed : null;
    const links = mods
        ? mods.split(',').map((text) => {
              const [from, by] = text.split(':');
              return { from: from as SourceId, size: Number(by) };
          })
        : [];
    const shown = linking ? links.find((l) => l.from === linking) : links[0];
    const part = (value - min) / (max - min);
    const angle = START + part * SWEEP;
    const middle = min < 0 ? START + (-min / (max - min)) * SWEEP : START;
    const [bubble, setBubble] = useState<{ x: number; y: number; text: string } | null>(null);
    const dot = useRef<SVGCircleElement>(null);
    useLook((look) => {
        if (!dot.current) return;
        const now = (look.values[INDEX[id]] - min) / (max - min);
        dot.current.style.opacity = look.on ? '1' : '0';
        dot.current.setAttribute('transform', `rotate(${START + now * SWEEP} 24 24)`);
    });

    const show = (v: number) => param.show(param.choices ? Math.round(v) : v);
    const save = (v: number) => {
        const next = clamp(v, min, max);
        put(trackId, id, param.choices ? Math.round(next) : next);
    };
    const linkText = (v: number) => `${v > 0 ? '+' : ''}${Math.round(v * 100)} %`;

    const turn = (event: PointerEvent) => {
        event.stopPropagation();
        setPrismeView({ at: id });
        const from = linking;
        let at = from ? (shown?.size ?? 0) : part;
        let last = 0;
        const box = event.currentTarget.getBoundingClientRect();
        const finger = isFinger(event);
        drag(
            event,
            (_, dy, e) => {
                const step = (dy - last) / (e.shiftKey ? 900 : param.choices ? 110 : 150);
                last = dy;
                at = clamp(at - step, from ? -1 : 0, 1);
                if (from) link(trackId, from, id, Math.abs(at) < 0.015 ? 0 : at);
                else save(min + at * (max - min));
                if (!finger && !from) return;
                const text = from ? linkText(at) : show(min + at * (max - min));
                setBubble({ x: box.left + box.width / 2, y: box.top - 28, text });
            },
            (moved) => {
                setBubble(null);
                // Et trykk uten å dra kobler på med en vanlig styrke, eller tar koblingen bort.
                if (from && !moved) link(trackId, from, id, shown ? null : 0.3);
                else if (from && at === 0) link(trackId, from, id, null);
            }
        );
    };
    const onKey = (e: KeyboardEvent) => {
        const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
        if (!by) return;
        e.preventDefault();
        e.stopPropagation();
        const step = e.shiftKey ? 0.005 : 0.025;
        if (linking) link(trackId, linking, id, (shown?.size ?? 0) + by * step * 2);
        else save(value + (param.choices ? by : by * step * (max - min)));
    };
    const onMenu = (e: MouseEvent) => {
        const track = trackOf(trackId);
        if (!track) return;
        paramMenu(e, track, 'prisme', param, () => save(rest), {
            extra: links.map(({ from }) => ({
                label: `Koble fra ${sourceName(from, track.prisme?.macros ?? [])}`,
                run: () => link(trackId, from, id, null),
            })),
        });
    };
    const ring = shown && {
        from: clamp(angle + Math.min(0, shown.size) * SWEEP, START, START + SWEEP),
        to: clamp(angle + Math.max(0, shown.size) * SWEEP, START, START + SWEEP),
    };
    const ink = INK[linking ?? shown?.from ?? 'e1'];

    return (
        <div
            data-knott={id}
            data-kan={param.moves || undefined}
            className={`flex w-16 shrink-0 flex-col items-center rounded-lg transition-colors data-over:bg-himmel ${linking ? 'bg-valgt' : ''}`}
            onContextMenu={onMenu}
            onPointerEnter={(e) => !isFinger(e) && setPrismeView({ at: id })}
        >
            <span className="-mx-3 max-w-22 truncate text-[max(var(--minst,13px),0.8125rem)] leading-4 font-bold text-blekk">
                {label}
            </span>
            <div
                role="slider"
                tabIndex={0}
                aria-label={longName(id)}
                aria-valuemin={min}
                aria-valuemax={max}
                aria-valuenow={value}
                aria-valuetext={show(value)}
                onPointerDown={turn}
                onDoubleClick={() => !linking && save(rest)}
                onKeyDown={onKey}
                onFocus={() => setPrismeView({ at: id })}
                className="focus-ring relative cursor-ns-resize touch-none rounded-full"
            >
                {bubble && (
                    <span
                        style={{ left: bubble.x, top: Math.max(24, bubble.y) }}
                        className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blekk px-4 py-1.5 text-lg font-bold whitespace-nowrap text-white tabular-nums"
                    >
                        {bubble.text}
                    </span>
                )}
                <svg
                    style={{ width: `${size / 16}rem`, height: `${size / 16}rem` }}
                    viewBox="0 0 48 48"
                    fill="none"
                    aria-hidden
                >
                    <circle cx={24} cy={24} r={12.5} className="fill-side stroke-linje" />
                    <path
                        d={arc(START, START + SWEEP, 17)}
                        className="stroke-linje"
                        strokeWidth={4}
                        strokeLinecap="round"
                    />
                    {Math.abs(angle - middle) > 1 && (
                        <path
                            d={arc(Math.min(middle, angle), Math.max(middle, angle), 17)}
                            className={curved ? 'stroke-korall' : 'stroke-aksent'}
                            strokeWidth={4}
                            strokeLinecap="round"
                        />
                    )}
                    {ring && ring.to - ring.from > 1 && (
                        <path
                            d={arc(ring.from, ring.to, 21.5)}
                            stroke={ink}
                            strokeWidth={2.5}
                            strokeLinecap="round"
                        />
                    )}
                    {links.slice(0, 5).map(({ from }, i, all) => (
                        <circle
                            key={from}
                            cx={24 + (i - (all.length - 1) / 2) * 6}
                            cy={44}
                            r={2.4}
                            fill={INK[from]}
                        />
                    ))}
                    <path
                        d={`M${spot(angle, 4)}L${spot(angle, 11.5)}`}
                        className="stroke-blekk"
                        strokeWidth={3}
                        strokeLinecap="round"
                    />
                    {links.length > 0 && (
                        <circle
                            ref={dot}
                            cx={41}
                            cy={24}
                            r={3.2}
                            fill={ink}
                            stroke="white"
                            strokeWidth={1.4}
                            style={{ opacity: 0 }}
                        />
                    )}
                </svg>
            </div>
            <span className="-mt-1 max-w-full truncate text-[max(var(--minst,13px),0.8125rem)] whitespace-nowrap text-dempet tabular-nums">
                {linking && shown ? (
                    <b style={{ color: ink }}>{linkText(shown.size)}</b>
                ) : (
                    show(value)
                )}
            </span>
        </div>
    );
});
