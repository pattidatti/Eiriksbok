import { memo, useMemo } from 'react';
import { Volume2 } from 'lucide-react';
import { findKey } from '../../latverksted/theory';
import { dragItem } from '../dnd';
import { chordsOf } from '../loops';
import { TRACK_COLORS } from '../model';
import type { Block } from './blocks';

const [WIDE, HIGH] = [128, 30];
const FORCE = ['', 'Rolig', 'Vanlig', 'Full fart'];

interface BlockCardProps {
    block: Block;
    keyId: string;
    progression: string;
    color: number;
    on: boolean;
    /** Klossen høres akkurat nå. */
    live: boolean;
    onPick: (block: Block) => void;
}

/** En byggekloss med en liten tegning av tonene, så eleven ser forskjellen før det høres. */
export const BlockCard = memo(function BlockCard({
    block,
    keyId,
    progression,
    color,
    on,
    live,
    onPick,
}: BlockCardProps) {
    const path = useMemo(() => {
        const key = findKey(keyId);
        const { notes, src } = block.make(key, chordsOf(progression, key));
        const drums = block.kind === 'drums';
        const rows = [...new Set(notes.map((n) => n.pitch))].sort((a, b) => a - b);
        const [low, high] = [rows[0], rows[rows.length - 1]];
        // Trommene får én linje hver. Tonene får høyden sin.
        const size = drums ? HIGH / rows.length : HIGH / Math.max(8, high - low + 1);
        const thick = Math.min(5, Math.max(1.6, size * 0.72));
        const middle = (HIGH - size * (high - low + 1)) / 2;
        return notes
            .map((n) => {
                const x = (n.at / src) * WIDE;
                const w = Math.max(1.5, ((drums ? 0.2 : n.len) / src) * WIDE - 0.5);
                const y = drums
                    ? HIGH - (rows.indexOf(n.pitch) + 0.5) * size
                    : HIGH - Math.max(0, middle) - (n.pitch - low + 0.5) * size;
                return `M${x.toFixed(1)} ${(y - thick / 2).toFixed(1)}h${w.toFixed(1)}v${thick.toFixed(1)}h-${w.toFixed(1)}z`;
            })
            .join('');
    }, [block, keyId, progression]);

    return (
        <button
            type="button"
            data-kloss={block.id}
            aria-pressed={on}
            draggable
            title={`${block.name}: ${FORCE[block.force].toLowerCase()}. Trykk for å bruke, eller dra den til en rute.`}
            onDragStart={(e) => dragItem(e, { kind: 'loop', id: block.id })}
            onClick={() => onPick(block)}
            className={`pressable focus-ring flex min-w-0 flex-col gap-1 rounded-lg p-1.5 text-left text-blekk transition-shadow ${TRACK_COLORS[color]} ${on ? 'ring-3 ring-aksent' : 'hover:ring-2 hover:ring-blekk/40'}`}
        >
            <span className="flex w-full items-center gap-1.5">
                <span className="min-w-0 flex-1 truncate text-[max(var(--minst,13px),0.8125rem)] font-bold">
                    {block.name}
                </span>
                {live ? (
                    <Volume2 className="size-4 shrink-0 animate-pulse" aria-label="Spiller nå" />
                ) : (
                    <span className="flex shrink-0 items-end gap-0.5" aria-hidden>
                        {[1, 2, 3].map((n) => (
                            <span
                                key={n}
                                className={`w-1 rounded-full ${n <= block.force ? 'bg-blekk' : 'bg-blekk/20'}`}
                                style={{ height: 3 + n * 3 }}
                            />
                        ))}
                    </span>
                )}
            </span>
            <svg
                viewBox={`0 0 ${WIDE} ${HIGH}`}
                preserveAspectRatio="none"
                className="h-9 w-full rounded bg-white/55"
                aria-hidden
            >
                <path d={path} className="fill-blekk" />
            </svg>
        </button>
    );
});
