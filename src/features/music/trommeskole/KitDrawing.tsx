import { useEffect, useRef, type ReactNode } from 'react';
import { onHit } from './hits';
import { keyNames, KIT, padColor, type PadId } from './kit';
import type { Stroke } from './practice';

interface KitDrawingProps {
    onStroke?: (stroke: Stroke) => void;
    showKeys?: boolean;
    className?: string;
}

const INK = 'var(--color-blekk)';

function Cymbal({
    x,
    y,
    r,
    tilt,
    color,
}: {
    x: number;
    y: number;
    r: number;
    tilt: number;
    color: string;
}) {
    return (
        <g transform={`rotate(${tilt} ${x} ${y})`}>
            <ellipse cx={x} cy={y} rx={r} ry={r * 0.27} fill={color} stroke={INK} strokeWidth={4} />
            <ellipse cx={x} cy={y - 3} rx={r * 0.24} ry={r * 0.09} fill="white" opacity={0.7} />
        </g>
    );
}

function Drum({
    x,
    y,
    r,
    depth,
    color,
}: {
    x: number;
    y: number;
    r: number;
    depth: number;
    color: string;
}) {
    const ry = r * 0.34;
    return (
        <g stroke={INK} strokeWidth={4}>
            <path
                d={`M${x - r} ${y} v${depth} a${r} ${ry} 0 0 0 ${2 * r} 0 v${-depth} z`}
                fill={color}
            />
            <ellipse cx={x} cy={y} rx={r} ry={ry} fill="white" />
        </g>
    );
}

/** Der navnet på hver del står. */
const LABELS: Record<PadId, [number, number]> = {
    crash: [150, 78],
    hat: [92, 176],
    snare: [186, 262],
    tom1: [262, 138],
    tom2: [386, 138],
    floor: [486, 268],
    ride: [518, 108],
    kick: [324, 292],
};

/** Trommesettet sett fra den som spiller. Hver del kan slås på. */
export function KitDrawing({ onStroke, showKeys, className = '' }: KitDrawingProps) {
    const rootRef = useRef<SVGSVGElement>(null);
    useEffect(
        () =>
            onHit(({ pad, loud }) =>
                rootRef.current?.querySelector(`[data-pad="${pad}"]`)?.animate(
                    [
                        { transform: `scale(${1 + 0.09 * loud})`, filter: 'brightness(1.15)' },
                        { transform: 'scale(1)', filter: 'none' },
                    ],
                    { duration: 180, easing: 'ease-out' }
                )
            ),
        []
    );

    const part = (id: PadId, drawing: ReactNode) => {
        const [x, y] = LABELS[id];
        const keys = showKeys ? keyNames(id) : '';
        const w = keys.length * 9.5 + 20;
        return (
            <g
                data-pad={id}
                onPointerDown={(e) => {
                    if (!onStroke) return;
                    e.preventDefault();
                    onStroke({ struck: { pad: id }, loud: 0.8, atMs: e.timeStamp });
                }}
                style={{ transformOrigin: `${x}px ${y}px` }}
                className={onStroke ? 'cursor-pointer' : ''}
            >
                <title>{KIT[id].name}</title>
                {drawing}
                {keys && (
                    <g pointerEvents="none">
                        <rect x={x - w / 2} y={y - 13} width={w} height={26} rx={13} fill={INK} />
                        <text
                            x={x}
                            y={y + 6}
                            textAnchor="middle"
                            fill="white"
                            fontSize={17}
                            fontWeight={800}
                        >
                            {keys}
                        </text>
                    </g>
                )}
            </g>
        );
    };

    return (
        <svg
            ref={rootRef}
            viewBox="8 34 624 356"
            role="img"
            aria-label="Trommesett sett fra den som spiller"
            className={`block touch-none select-none ${className}`}
        >
            <g stroke={INK} strokeWidth={5} strokeLinecap="round" fill="none">
                <path d="M150 80 V372 M150 340 L118 378 M150 340 L182 378" />
                <path d="M92 180 V372 M92 342 L62 378 M92 342 L122 378" />
                <path d="M518 110 L560 372 M556 344 L528 378 M556 344 L590 378" />
                <path d="M186 290 V372 M186 344 L156 378 M186 344 L216 378" />
                <path d="M428 300 V374 M544 300 V374" />
                <path d="M324 210 V150 M300 160 H348" />
            </g>
            {part(
                'kick',
                <>
                    <circle
                        cx={324}
                        cy={284}
                        r={92}
                        fill={padColor('kick')}
                        stroke={INK}
                        strokeWidth={4}
                    />
                    <circle cx={324} cy={284} r={74} fill="white" stroke={INK} strokeWidth={4} />
                    <circle cx={324} cy={292} r={20} fill={padColor('kick')} />
                    <path
                        d="M324 312 V372 M300 376 H348"
                        stroke={INK}
                        strokeWidth={6}
                        strokeLinecap="round"
                    />
                </>
            )}
            {part('tom1', <Drum x={262} y={140} r={56} depth={46} color={padColor('tom1')} />)}
            {part('tom2', <Drum x={386} y={140} r={60} depth={52} color={padColor('tom2')} />)}
            {part('floor', <Drum x={486} y={270} r={72} depth={66} color={padColor('floor')} />)}
            {part('snare', <Drum x={186} y={264} r={66} depth={30} color={padColor('snare')} />)}
            {part('crash', <Cymbal x={150} y={78} r={82} tilt={-10} color={padColor('crash')} />)}
            {part('ride', <Cymbal x={518} y={108} r={96} tilt={10} color={padColor('ride')} />)}
            {part(
                'hat',
                <>
                    <Cymbal x={92} y={186} r={64} tilt={0} color={padColor('hat')} />
                    <Cymbal x={92} y={174} r={64} tilt={0} color={padColor('hat')} />
                </>
            )}
        </svg>
    );
}
