import { TUNING, type FrettedId, type Grip } from './grips';

interface GripDiagramProps {
    grip: Grip;
    instrument: FrettedId;
    /** Navnet på tonen hver streng gir. */
    tones: (string | null)[];
    /** Strengen som klinger nå. */
    sounding: number | null;
    onString: (index: number) => void;
}

const ROWS = 5;
const GAP = 34;
const ROW = 38;
const TOP = 34;
const LEFT = 40;

/** Et grep tegnet som i en sangbok: tykkeste streng til venstre, hodet på gitaren øverst. */
export function GripDiagram({ grip, instrument, tones, sounding, onString }: GripDiagramProps) {
    const { frets, fingers } = grip;
    const count = TUNING[instrument].length;
    const pressed = frets.filter((fret): fret is number => fret !== null && fret > 0);
    const first = Math.max(...pressed, 0) <= ROWS ? 1 : Math.min(...pressed);
    const x = (string: number) => LEFT + string * GAP;
    const y = (fret: number) => TOP + (fret - first + 0.5) * ROW;
    const width = (count - 1) * GAP;
    const bottom = TOP + ROWS * ROW;

    // Pekefingeren over flere strenger i samme bånd er et barrégrep.
    const barre = fingers
        ? frets.map((_, i) => i).filter((i) => fingers[i] === 1 && (frets[i] ?? 0) > 0)
        : [];
    const hasBarre = barre.length > 1 && barre.every((i) => frets[i] === frets[barre[0]]);

    return (
        <svg
            viewBox={`0 0 ${LEFT + width + 24} ${bottom + 34}`}
            className="h-64 max-w-full shrink-0"
            role="group"
            aria-label={`Grep: ${frets.map((fret, i) => (fret === null ? `streng ${i + 1} spilles ikke` : `streng ${i + 1} bånd ${fret}`)).join(', ')}`}
        >
            {Array.from({ length: ROWS + 1 }, (_, i) => (
                <line
                    key={i}
                    x1={LEFT}
                    x2={LEFT + width}
                    y1={TOP + i * ROW}
                    y2={TOP + i * ROW}
                    className={i === 0 && first === 1 ? 'stroke-blekk' : 'stroke-slate-400'}
                    strokeWidth={i === 0 && first === 1 ? 7 : 2}
                />
            ))}
            {first > 1 && (
                <text
                    x={LEFT - 16}
                    y={y(first) + 5}
                    textAnchor="end"
                    className="fill-blekk text-base font-bold"
                >
                    {first}.
                </text>
            )}
            {hasBarre && (
                <line
                    x1={x(barre[0])}
                    x2={x(barre[barre.length - 1])}
                    y1={y(frets[barre[0]]!)}
                    y2={y(frets[barre[0]]!)}
                    className="stroke-aksent"
                    strokeWidth={26}
                    strokeLinecap="round"
                />
            )}
            {frets.map((fret, i) => (
                <g
                    key={i}
                    role="button"
                    tabIndex={fret === null ? -1 : 0}
                    aria-label={fret === null ? `Streng ${i + 1} spilles ikke` : `Hør ${tones[i]}`}
                    aria-disabled={fret === null}
                    onClick={() => fret !== null && onString(i)}
                    onKeyDown={(e) => {
                        if (fret === null || (e.key !== 'Enter' && e.key !== ' ')) return;
                        e.preventDefault();
                        onString(i);
                    }}
                    className={fret === null ? '' : 'group cursor-pointer outline-none'}
                >
                    <rect
                        x={x(i) - GAP / 2}
                        y={0}
                        width={GAP}
                        height={bottom + 34}
                        fill="transparent"
                    />
                    <line
                        x1={x(i)}
                        x2={x(i)}
                        y1={TOP}
                        y2={bottom}
                        className={
                            sounding === i
                                ? 'stroke-korall'
                                : 'stroke-slate-500 group-hover:stroke-aksent group-focus-visible:stroke-aksent'
                        }
                        strokeWidth={sounding === i ? 5 : 2.5}
                    />
                    {fret === null || fret === 0 ? (
                        <text
                            x={x(i)}
                            y={20}
                            textAnchor="middle"
                            className="fill-dempet text-lg font-bold"
                        >
                            {fret === null ? '×' : '○'}
                        </text>
                    ) : (
                        <>
                            <circle cx={x(i)} cy={y(fret)} r={13} className="fill-aksent" />
                            {fingers && (
                                <text
                                    x={x(i)}
                                    y={y(fret) + 5.5}
                                    textAnchor="middle"
                                    className="fill-white text-base font-bold"
                                >
                                    {fingers[i]}
                                </text>
                            )}
                        </>
                    )}
                    <text
                        x={x(i)}
                        y={bottom + 25}
                        textAnchor="middle"
                        className="fill-blekk text-base font-bold"
                    >
                        {tones[i]}
                    </text>
                </g>
            ))}
        </svg>
    );
}
