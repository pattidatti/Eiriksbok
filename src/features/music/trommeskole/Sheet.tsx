import { useEffect, useRef, useState } from 'react';
import { stepsPerBar, type Groove } from './groove';
import type { NoteState } from './judge';
import { padColor } from './kit';
import { beamsOf, isCymbal, layoutBar, placeOf, type NoteGroup, type Rest } from './notation';
import type { Practice } from './practice';

/* Trommenotene, to og to takter. Fargen bak hvert notehode er den samme som på banen, så eleven
   lærer å lese mens hendene alt kan beaten. */

const LEFT = 62;
const RIGHT = 990;
const TOP = 62;
const HALF = 6.5;
const BEAM_Y = 18;
const BAR_PAD = 26;
const BARS_PER_ROW = 2;

const yOf = (place: number) => TOP + place * HALF;
const barWidth = (RIGHT - LEFT) / BARS_PER_ROW;

function xOf(groove: Groove, column: number, step: number): number {
    const room = barWidth - BAR_PAD - 6;
    return LEFT + column * barWidth + BAR_PAD + (step / stepsPerBar(groove)) * room;
}

function RestSign({ x, rest }: { x: number; rest: Rest }) {
    const y = yOf(4);
    return (
        <g
            transform={`translate(${x} ${y})`}
            fill="none"
            stroke="currentColor"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            {rest.beams === 0 ? (
                <path d="M-4 -17 L5 -6 C-2 -1 -2 2 6 10 C-4 6 -7 11 0 18" strokeWidth={3.6} />
            ) : (
                <>
                    <path d={`M8 -9 L${rest.beams > 1 ? -1 : 1} 15`} />
                    {Array.from({ length: Math.min(2, rest.beams) }, (_, i) => (
                        <g key={i} transform={`translate(${-i * 3} ${i * 9})`}>
                            <circle cx={-3} cy={-8} r={2.6} fill="currentColor" />
                            <path d="M-3 -6 C1 -4 5 -5 8 -9" />
                        </g>
                    ))}
                </>
            )}
            {rest.dotted && <circle cx={13} cy={-2} r={2} fill="currentColor" />}
        </g>
    );
}

interface GroupProps {
    group: NoteGroup;
    x: (step: number) => number;
    /** Notene i gjentakelsene før denne. Gir hver note sin egen plass i runden. */
    before: number;
}

function Group({ group, x, before }: GroupProps) {
    const { chords, rest, tuplet } = group;
    const beams = beamsOf(chords);
    const last = chords[chords.length - 1];
    const stem = (step: number) => x(step) + 7;
    return (
        <g>
            {rest && <RestSign x={x(rest.step)} rest={rest} />}
            {chords.map((chord) => {
                const lowest = Math.max(...chord.notes.map(({ note }) => placeOf(note)));
                const alone = beams.length === 0 && chord.beams > 0;
                return (
                    <g key={chord.step}>
                        <line
                            x1={stem(chord.step)}
                            x2={stem(chord.step)}
                            y1={yOf(lowest)}
                            y2={BEAM_Y}
                            stroke="currentColor"
                            strokeWidth={2}
                        />
                        {alone &&
                            Array.from({ length: chord.beams }, (_, i) => (
                                <path
                                    key={i}
                                    d={`M${stem(chord.step)} ${BEAM_Y + i * 9} c1 9 12 10 9 23`}
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth={3}
                                    strokeLinecap="round"
                                />
                            ))}
                        {chord.notes.map(({ note, index }) => (
                            <Head
                                key={index}
                                index={before + index}
                                x={x(chord.step)}
                                y={yOf(placeOf(note))}
                                pad={note.pad}
                                kind={note.kind}
                                dotted={chord.dotted}
                            />
                        ))}
                        {chord.notes[0].note.hand && (
                            <text
                                x={x(chord.step)}
                                y={yOf(8) + 28}
                                textAnchor="middle"
                                fontSize={16}
                                fontWeight={800}
                                fill="currentColor"
                            >
                                {chord.notes.find(({ note }) => note.hand)?.note.hand}
                            </text>
                        )}
                    </g>
                );
            })}
            {beams.map(({ level, from, to, side }) => {
                const x1 = stem(from);
                const x2 = from === to ? x1 + (side ?? 1) * 10 : stem(to);
                return (
                    <line
                        key={`${level}-${from}`}
                        x1={x1 - (x2 > x1 ? 1 : -1)}
                        x2={x2 + (x2 > x1 ? 1 : -1)}
                        y1={BEAM_Y + (level - 1) * 8}
                        y2={BEAM_Y + (level - 1) * 8}
                        stroke="currentColor"
                        strokeWidth={5}
                    />
                );
            })}
            {tuplet && last && (
                <text
                    x={(x(group.from) + x(group.from + group.size - 1)) / 2 + 7}
                    y={BEAM_Y - 6}
                    textAnchor="middle"
                    fontSize={15}
                    fontWeight={800}
                    fill="currentColor"
                >
                    {tuplet}
                </text>
            )}
        </g>
    );
}

interface HeadProps {
    index: number;
    x: number;
    y: number;
    pad: Parameters<typeof padColor>[0];
    kind: Groove['notes'][number]['kind'];
    dotted: boolean;
}

function Head({ index, x, y, pad, kind, dotted }: HeadProps) {
    const cross = isCymbal(pad) || kind === 'rim';
    return (
        <g data-note={index}>
            <circle data-back cx={x} cy={y} r={12.5} fill={padColor(pad)} />
            {pad === 'crash' && (
                <line
                    x1={x - 13}
                    x2={x + 13}
                    y1={y}
                    y2={y}
                    stroke="currentColor"
                    strokeWidth={1.5}
                />
            )}
            {kind === 'flam' && <ellipse cx={x - 19} cy={y} rx={5} ry={3.6} fill="currentColor" />}
            {cross ? (
                <path
                    d={`M${x - 6} ${y - 6} l12 12 m0 -12 l-12 12`}
                    stroke="currentColor"
                    strokeWidth={3}
                    strokeLinecap="round"
                />
            ) : (
                <ellipse
                    cx={x}
                    cy={y}
                    rx={7.6}
                    ry={5.6}
                    transform={`rotate(-18 ${x} ${y})`}
                    fill="currentColor"
                />
            )}
            {kind === 'ghost' && (
                <path
                    d={`M${x - 10} ${y - 8} q-6 8 0 16 M${x + 10} ${y - 8} q6 8 0 16`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.4}
                    strokeLinecap="round"
                />
            )}
            {kind === 'open' && (
                <circle
                    cx={x - 13}
                    cy={y - 14}
                    r={4}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                />
            )}
            {kind === 'accent' && (
                <path
                    d={`M${x - 6} ${yOf(8) + 3} l13 4 l-13 4`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.4}
                />
            )}
            {dotted && <circle cx={x + 14} cy={y - 3} r={2.2} fill="currentColor" />}
        </g>
    );
}

interface RowProps {
    groove: Groove;
    /** Raden i øvelsen, talt fra 0. */
    row: number;
    bars: number;
    playhead?: boolean;
}

function Row({ groove, row, bars, playhead }: RowProps) {
    const shown = [0, 1].filter((column) => row * BARS_PER_ROW + column < bars);
    const end = LEFT + shown.length * barWidth;
    return (
        <svg
            viewBox="0 0 1000 146"
            className="block max-h-full min-h-0 w-full flex-1 text-blekk"
            data-row={row}
            role="img"
            aria-label={`Trommenoter, takt ${row * BARS_PER_ROW + 1} og ${row * BARS_PER_ROW + 2}`}
        >
            <g stroke="var(--color-slate-400)" strokeWidth={1.5}>
                {[0, 2, 4, 6, 8].map((place) => (
                    <line key={place} x1={14} x2={end} y1={yOf(place)} y2={yOf(place)} />
                ))}
                {shown.map((column) => (
                    <line
                        key={column}
                        x1={LEFT + (column + 1) * barWidth}
                        x2={LEFT + (column + 1) * barWidth}
                        y1={yOf(0)}
                        y2={yOf(8)}
                    />
                ))}
            </g>
            <g fill="var(--color-blekk)">
                <rect x={17} y={yOf(2)} width={4.5} height={HALF * 4} />
                <rect x={25} y={yOf(2)} width={4.5} height={HALF * 4} />
                <g fontSize={27} fontWeight={800} textAnchor="middle">
                    <text x={48} y={yOf(4) - 3}>
                        {groove.beats}
                    </text>
                    <text x={48} y={yOf(8) - 2}>
                        {groove.unit}
                    </text>
                </g>
            </g>
            {playhead && (
                <rect
                    data-playhead
                    x={-9}
                    y={4}
                    width={18}
                    height={138}
                    rx={9}
                    fill="var(--color-aksent)"
                    opacity={0.22}
                />
            )}
            {shown.map((column) => {
                const bar = row * BARS_PER_ROW + column;
                const before = Math.floor(bar / groove.bars) * groove.notes.length;
                return (
                    <g key={column}>
                        {layoutBar(groove, bar % groove.bars).map((group) => (
                            <Group
                                key={group.from}
                                group={group}
                                before={before}
                                x={(step) => xOf(groove, column, step)}
                            />
                        ))}
                    </g>
                );
            })}
        </svg>
    );
}

const LOOK: Record<NoteState, { opacity: string; back: string }> = {
    wait: { opacity: '1', back: '1' },
    perfect: { opacity: '0.35', back: '0.4' },
    good: { opacity: '0.35', back: '0.4' },
    miss: { opacity: '1', back: '0' },
};

export function Sheet({ practice }: { practice: Practice }) {
    const { groove } = practice.lesson;
    const rootRef = useRef<HTMLDivElement>(null);
    const [row, setRow] = useState(0);
    const [bars, setBars] = useState(() => Math.max(2, groove.bars));

    useEffect(() => {
        let frame = 0;
        const draw = () => {
            frame = requestAnimationFrame(draw);
            const root = rootRef.current;
            if (!root) return;
            const beat = Math.max(0, practice.beat());
            const last = practice.notes[practice.notes.length - 1];
            const total = last ? Math.floor(last.at / groove.beats) + 1 : groove.bars;
            const all = Math.max(total, groove.bars, 2);
            setBars(all);
            const bar = Math.min(all - 1, Math.floor(beat / groove.beats));
            const now = Math.floor(bar / BARS_PER_ROW);
            setRow(now);
            const inBar = Math.min(beat - bar * groove.beats, groove.beats);
            root.querySelector('[data-playhead]')?.setAttribute(
                'transform',
                `translate(${xOf(groove, bar % BARS_PER_ROW, inBar * groove.perBeat)} 0)`
            );

            // Notene blekner når de er tatt. De eleven mistet, blir stående uten farge.
            root.querySelectorAll<SVGGElement>('[data-note]').forEach((head) => {
                const state = practice.notes[Number(head.dataset.note)]?.state ?? 'wait';
                if (head.dataset.state === state) return;
                head.dataset.state = state;
                const { opacity, back } = LOOK[state];
                head.style.opacity = opacity;
                head.querySelector('[data-back]')?.setAttribute('opacity', back);
            });
        };
        frame = requestAnimationFrame(draw);
        return () => cancelAnimationFrame(frame);
    }, [practice, groove]);

    const rows = Math.ceil(bars / BARS_PER_ROW);
    return (
        <div
            ref={rootRef}
            className="flex h-full flex-col justify-center gap-2 rounded-xl bg-side p-3"
        >
            <Row groove={groove} row={row} bars={bars} playhead />
            {row + 1 < rows && (
                <div className="flex min-h-0 flex-1 flex-col opacity-60">
                    <Row groove={groove} row={row + 1} bars={bars} />
                </div>
            )}
        </div>
    );
}
