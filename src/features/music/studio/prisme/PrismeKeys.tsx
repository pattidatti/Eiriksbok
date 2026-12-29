import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { findKey } from '../../latverksted/theory';
import { press as playKey, release } from '../actions';
import { pitchFor, useKeys } from '../keyboard';
import { inScale, pitchName, type Project } from '../model';

const BLACK = [1, 3, 6, 8, 10];

interface PrismeKeysProps {
    project: Project;
    /** Laveste tone, alltid en C. */
    from: number;
    octaves: number;
}

/** Tangenter nederst i synthvinduet. Dra bortover for å gli mellom tonene. */
export function PrismeKeys({ project, from, octaves }: PrismeKeysProps) {
    const [down, setDown] = useState<number[]>([]);
    const typed = useKeys((s) => s.down).map(pitchFor);
    const held = useRef(new Map<number, number>());
    useEffect(() => {
        const all = held.current;
        return () => {
            all.forEach((_, id) => release(`finger${id}`));
            all.clear();
        };
    }, []);

    const show = () => setDown([...held.current.values()]);
    const lit = (pitch: number) => down.includes(pitch) || typed.includes(pitch);
    const pitchAt = (e: PointerEvent) => {
        const key = document
            .elementFromPoint(e.clientX, e.clientY)
            ?.closest<HTMLElement>('[data-tone]');
        return key ? Number(key.dataset.tone) : null;
    };
    const press = (e: PointerEvent) => {
        const pitch = pitchAt(e);
        const now = held.current.get(e.pointerId);
        if (pitch === null || pitch === now) return;
        const box = e.currentTarget.getBoundingClientRect();
        // Lenger ned på tangenten er hardere, som på et ekte piano.
        const vel = 0.45 + 0.55 * Math.min(1, Math.max(0, (e.clientY - box.top) / box.height));
        release(`finger${e.pointerId}`);
        playKey(`finger${e.pointerId}`, pitch, vel);
        held.current.set(e.pointerId, pitch);
        show();
    };
    const lift = (e: PointerEvent) => {
        release(`finger${e.pointerId}`);
        held.current.delete(e.pointerId);
        show();
    };
    const key = findKey(project.key);
    const pitches = Array.from({ length: octaves * 12 + 1 }, (_, i) => from + i);
    const white = pitches.filter((p) => !BLACK.includes(p % 12));
    return (
        <div
            aria-label="Tangenter"
            onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                press(e);
            }}
            onPointerMove={(e) => held.current.has(e.pointerId) && press(e)}
            onPointerUp={lift}
            onPointerCancel={lift}
            className="studio-tangenter relative flex h-full min-h-20 min-w-0 flex-1 touch-none gap-px overflow-hidden rounded-lg bg-linje p-px"
        >
            {white.map((p) => (
                <span
                    key={p}
                    data-tone={p}
                    className={`flex min-w-0 flex-1 items-end justify-center rounded-b-md pb-1 text-[max(var(--minst,13px),0.8125rem)] font-bold text-dempet ${lit(p) ? 'bg-himmel' : 'bg-side'}`}
                >
                    {p % 12 === 0 ? (
                        pitchName(key, p)
                    ) : inScale(key, p) ? (
                        <span className="mb-1.5 size-1.5 rounded-full bg-aksent" />
                    ) : null}
                </span>
            ))}
            {pitches
                .filter((p) => BLACK.includes(p % 12))
                .map((p) => (
                    <span
                        key={p}
                        data-tone={p}
                        className={`absolute top-px h-[60%] rounded-b-md ${lit(p) ? 'bg-aksent' : 'bg-blekk'}`}
                        style={{
                            left: `${((white.filter((w) => w < p).length - 0.3) / white.length) * 100}%`,
                            width: `${(0.6 / white.length) * 100}%`,
                        }}
                    />
                ))}
        </div>
    );
}
