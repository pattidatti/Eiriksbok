import { useState, type PointerEvent } from 'react';
import { findDevice } from './devices';
import { patchOf, prismeOf } from './engine';
import { drag } from './hooks';
import { clamp, mapTrack, snapTo, type CurvePoint, type Track } from './model';
import { edit } from './store';
import { useCompact } from './screen';
import { grab as hold, isFinger } from './touch';

interface CurveLaneProps {
    track: Track;
    /** Hva kurven styrer. */
    id: string;
    zoom: number;
    width: number;
    height: number;
}

const EDGE = 6;

/** Verdien sporet har når det ikke finnes noen kurve, fra 0 til 1. */
function still(track: Track, id: string): number {
    if (id === 'volum') return 1;
    if (id === 'side') return (track.pan + 1) / 2;
    const [deviceId, name] = id.split('.');
    const device = track.devices.find((d) => d.id === deviceId);
    const synth = deviceId === 'prisme' ? prismeOf(track) : patchOf(track);
    const values = device?.values ?? synth?.values;
    const param = findDevice(device?.type ?? deviceId)?.params.find((p) => p.id === name);
    return values && param ? (values[name] - param.min) / (param.max - param.min) : 1;
}

/** En kurve over et spor. Trykk for et nytt punkt, dra for å flytte, dobbeltklikk for å slette. */
export function CurveLane({ track, id, zoom, width, height }: CurveLaneProps) {
    const compact = useCompact();
    const [moving, setMoving] = useState<CurvePoint[] | null>(null);
    const saved = track.curves[id] ?? [];
    const points = moving ?? saved;
    const toY = (v: number) => EDGE + (1 - v) * (height - 2 * EDGE);
    const line = points.length
        ? [`0,${toY(points[0].v)}`]
              .concat(points.map((p) => `${p.at * zoom},${toY(p.v)}`))
              .concat(`${width},${toY(points[points.length - 1].v)}`)
              .join(' ')
        : `0,${toY(still(track, id))} ${width},${toY(still(track, id))}`;
    const save = (curve: CurvePoint[]) =>
        edit((p) =>
            mapTrack(p, track.id, (t) => {
                const curves = { ...t.curves, [id]: curve };
                if (curve.length === 0) delete curves[id];
                return { ...t, curves };
            })
        );

    const grab = (event: PointerEvent, all: CurvePoint[], index: number, isNew: boolean) => {
        event.stopPropagation();
        if (event.button !== 0) return;
        const finger = isFinger(event);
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
                // Med finger er et trykk på et punkt det samme som å ta det bort.
                else if (finger) save(all.filter((_, k) => k !== index));
            }
        );
    };

    const add = (event: PointerEvent<SVGSVGElement>) => {
        // Med finger: et trykk gir et punkt, et sveip ruller tidslinja.
        const finger = isFinger(event);
        const box = event.currentTarget.getBoundingClientRect();
        const at = Math.max(0, snapTo((event.clientX - box.left) / zoom, 0.25));
        const v = clamp(1 - (event.clientY - box.top - EDGE) / (height - 2 * EDGE), 0, 1);
        const rest = saved.filter((p) => p.at !== at);
        const all = [...rest, { at, v }].sort((a, b) => a.at - b.at);
        if (finger) {
            event.stopPropagation();
            return hold(event, { move: () => undefined, tap: () => save(all) });
        }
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
            className="absolute inset-0 z-10 cursor-crosshair bg-side/55 text-aksent"
        >
            <polyline points={line} fill="none" stroke="currentColor" strokeWidth={2.5} />
            {points.map((point, i) => (
                <circle
                    key={i}
                    cx={point.at * zoom}
                    cy={toY(point.v)}
                    r={compact ? 11 : 7}
                    className="cursor-grab touch-none fill-side stroke-aksent"
                    strokeWidth={3}
                    onPointerDown={(e) => grab(e, saved, i, false)}
                    onDoubleClick={() => save(saved.filter((_, k) => k !== i))}
                />
            ))}
        </svg>
    );
}
