import { useState, type PointerEvent } from 'react';
import { drag } from './hooks';
import { clamp, mapTrack, snapTo, type CurvePoint, type Track } from './model';
import { edit } from './store';

interface CurveLaneProps {
    track: Track;
    zoom: number;
    width: number;
    height: number;
}

const EDGE = 6;

/** Volumkurven over et spor. Trykk for et nytt punkt, dra for å flytte, dobbeltklikk for å slette. */
export function CurveLane({ track, zoom, width, height }: CurveLaneProps) {
    const [moving, setMoving] = useState<CurvePoint[] | null>(null);
    const points = moving ?? track.curve;
    const toY = (v: number) => EDGE + (1 - v) * (height - 2 * EDGE);
    const line = points.length
        ? [`0,${toY(points[0].v)}`]
              .concat(points.map((p) => `${p.at * zoom},${toY(p.v)}`))
              .concat(`${width},${toY(points[points.length - 1].v)}`)
              .join(' ')
        : `0,${toY(1)} ${width},${toY(1)}`;
    const save = (curve: CurvePoint[]) =>
        edit((p) => mapTrack(p, track.id, (t) => ({ ...t, curve })));

    const grab = (event: PointerEvent, all: CurvePoint[], index: number, isNew: boolean) => {
        event.stopPropagation();
        const start = all[index];
        let latest = all;
        if (isNew) setMoving(all);
        drag(
            event,
            (dx, dy) => {
                const low = all[index - 1]?.at ?? 0;
                const high = all[index + 1]?.at ?? Infinity;
                const at = clamp(snapTo(start.at + dx / zoom, 0.25), low, high);
                const v = clamp(start.v - dy / (height - 2 * EDGE), 0, 1);
                latest = all.map((p, i) => (i === index ? { at, v } : p));
                setMoving(latest);
            },
            (moved) => {
                setMoving(null);
                if (moved || isNew) save(latest);
            }
        );
    };

    const add = (event: PointerEvent<SVGSVGElement>) => {
        const box = event.currentTarget.getBoundingClientRect();
        const at = Math.max(0, snapTo((event.clientX - box.left) / zoom, 0.25));
        const v = clamp(1 - (event.clientY - box.top - EDGE) / (height - 2 * EDGE), 0, 1);
        const rest = track.curve.filter((p) => p.at !== at);
        const all = [...rest, { at, v }].sort((a, b) => a.at - b.at);
        grab(
            event,
            all,
            all.findIndex((p) => p.at === at),
            true
        );
    };

    return (
        <svg
            width={width}
            height={height}
            onPointerDown={add}
            className="absolute inset-0 z-10 cursor-crosshair touch-none bg-side/55 text-aksent"
        >
            <polyline points={line} fill="none" stroke="currentColor" strokeWidth={2.5} />
            {points.map((point, i) => (
                <circle
                    key={i}
                    cx={point.at * zoom}
                    cy={toY(point.v)}
                    r={7}
                    className="cursor-grab fill-side stroke-aksent"
                    strokeWidth={3}
                    onPointerDown={(e) => grab(e, track.curve, i, false)}
                    onDoubleClick={() => save(track.curve.filter((_, k) => k !== i))}
                />
            ))}
        </svg>
    );
}
