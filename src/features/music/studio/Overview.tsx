import { SlidersHorizontal } from 'lucide-react';
import { useEffect, useRef, type PointerEvent, type RefObject } from 'react';
import { drag, usePlayhead } from './hooks';
import { set, showPanel } from './store';
import { MASTER, clamp, TRACK_COLORS, type Project } from './model';
import type { ZoomAround } from './view';

interface OverviewProps {
    project: Project;
    box: RefObject<HTMLDivElement | null>;
    /** Slag som vises på hele tidslinja, og bredden på feltet med spornavn. */
    beats: number;
    zoom: number;
    head: number;
    zoomAround: ZoomAround;
    setZoom: (zoom: number, left: number) => void;
}

/** Hele låta på en smal stripe. Ramma viser det eleven ser nå. Dra i den for å bla og zoome. */
export function Overview(props: OverviewProps) {
    const { project, box, beats, zoom, head, zoomAround, setZoom } = props;
    const strip = useRef<HTMLDivElement>(null);
    const frame = useRef<HTMLDivElement>(null);
    const line = useRef<HTMLDivElement>(null);
    const place = (beat: number) => `${(beat / beats) * 100}%`;

    useEffect(() => {
        const el = box.current;
        if (!el) return;
        const draw = () => {
            if (!frame.current) return;
            const seen = (el.clientWidth - head) / zoom;
            const from = clamp(el.scrollLeft / zoom / beats, 0, 1);
            frame.current.style.left = `${from * 100}%`;
            frame.current.style.width = `${Math.min(1 - from, seen / beats) * 100}%`;
        };
        draw();
        const watch = new ResizeObserver(draw);
        watch.observe(el);
        el.addEventListener('scroll', draw, { passive: true });
        return () => {
            watch.disconnect();
            el.removeEventListener('scroll', draw);
        };
    }, [box, zoom, beats, head]);
    usePlayhead((beat) => {
        if (line.current)
            line.current.style.left = `${(clamp(beat / beats, 0, 1) * 100).toFixed(1)}%`;
    });

    const start = (event: PointerEvent) => {
        const el = box.current!;
        const outer = strip.current!.getBoundingClientRect();
        const inner = frame.current!.getBoundingClientRect();
        const scale = (beats * zoom) / outer.width;
        const x = event.clientX;
        const room = el.clientWidth - head;
        // Kantene på ramma strekker den. Da vises mer eller mindre av låta.
        const side = Math.abs(x - inner.left) < 7 ? -1 : Math.abs(x - inner.right) < 7 ? 1 : 0;
        if (side !== 0 && inner.width > 24) {
            const from = (inner.left - outer.left) / outer.width;
            const to = (inner.right - outer.left) / outer.width;
            drag(event, (dx) => {
                const by = dx / outer.width;
                const a = side < 0 ? clamp(from + by, 0, to - 0.01) : from;
                const b = side > 0 ? clamp(to + by, from + 0.01, 1) : to;
                const next = room / ((b - a) * beats);
                setZoom(next, a * beats * next);
            });
            return;
        }
        // Utenfor ramma: hopp dit først.
        if (x < inner.left || x > inner.right) {
            el.scrollLeft = ((x - outer.left) / outer.width) * beats * zoom - room / 2;
        }
        const left = el.scrollLeft;
        let last = 0;
        let way: 'zoom' | 'bla' | null = null;
        drag(event, (dx, dy) => {
            way ??= Math.abs(dy) > Math.abs(dx) ? 'zoom' : 'bla';
            if (way === 'bla') el.scrollLeft = left + dx * scale;
            else zoomAround(head + room / 2)(2 ** ((dy - last) / 60));
            last = dy;
        });
    };

    const height = 100 / Math.max(4, project.tracks.length);
    return (
        <div className="flex shrink-0 border-b border-linje bg-band">
            <span
                className="flex shrink-0 items-center border-r border-linje px-3 text-[max(var(--minst,13px),0.8125rem)] font-bold text-dempet pointer-coarse:px-1.5"
                style={{ width: head }}
            >
                <button
                    type="button"
                    title="Lyd og effekter på hele låta"
                    onClick={() => {
                        set({ trackId: MASTER });
                        showPanel('enheter');
                    }}
                    className="pressable focus-ring flex h-6 items-center gap-1.5 rounded-md bg-pille px-2 whitespace-nowrap text-blekk hover:bg-valgt pointer-coarse:h-9"
                >
                    <SlidersHorizontal className="size-3.5 pointer-coarse:hidden" />
                    Hele låta
                </button>
            </span>
            <div
                ref={strip}
                data-oversikt
                title="Dra i ramma for å bla. Dra i kantene, eller opp og ned, for å zoome."
                onPointerDown={start}
                className="relative h-7 min-w-0 flex-1 cursor-grab touch-none overflow-hidden active:cursor-grabbing pointer-coarse:h-9"
            >
                {project.tracks.map((track, i) =>
                    track.clips.map((clip) => (
                        <span
                            key={clip.id}
                            className={`absolute rounded-[1px] brightness-90 ${TRACK_COLORS[track.color]} ${track.mute || clip.off ? 'opacity-35' : ''}`}
                            style={{
                                left: place(clip.at),
                                width: `calc(${place(clip.len)} - 1px)`,
                                top: `${i * height}%`,
                                height: `calc(${height}% - 1px)`,
                            }}
                        />
                    ))
                )}
                <div
                    ref={line}
                    className="pointer-events-none absolute inset-y-0 w-0.5 bg-korall"
                />
                <div
                    ref={frame}
                    data-ramme
                    className="absolute inset-y-0 rounded-md border-2 border-blekk bg-blekk/5"
                >
                    <span className="absolute inset-y-0 -left-1 w-2 cursor-ew-resize" />
                    <span className="absolute inset-y-0 -right-1 w-2 cursor-ew-resize" />
                </div>
            </div>
        </div>
    );
}
