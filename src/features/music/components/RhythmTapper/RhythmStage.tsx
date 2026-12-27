import { useImperativeHandle, useRef, type Ref } from 'react';
import { motion } from 'framer-motion';
import type { Rating, RhythmEvent, RhythmPattern, Tap } from '../../lib/rhythmTypes';
import { BEATS_PER_BAR, PATTERN_BEATS } from '../../lib/rhythmTypes';

export interface StageHandle {
    /** Flytter kula. 0 er første slag i rytmen, og minus er nedtellingen. */
    moveTo: (beat: number) => void;
}

interface RhythmStageProps {
    ref?: Ref<StageHandle>;
    pattern: RhythmPattern;
    /** Skjuler notene når eleven skal bruke øret. */
    hidden: boolean;
    ratings: (Rating | undefined)[];
    taps: Tap[];
}

const X0 = 92;
const BEAT_W = 110;
const FLOOR_Y = 52;
const HOP = 32;
const LINE_Y = 138;
const TAP_Y = 190;
const x = (beat: number) => X0 + beat * BEAT_W;

const INK: Record<Rating, string> = {
    perfect: 'text-green-700',
    good: 'text-amber-600',
    off: 'text-orange-700',
    miss: 'text-rose-600',
};

function Head({ open }: { open?: boolean }) {
    return (
        <ellipse
            rx={10.5}
            ry={7.5}
            transform="rotate(-20)"
            fill={open ? 'white' : 'currentColor'}
            stroke="currentColor"
            strokeWidth={open ? 3.5 : 1}
        />
    );
}

function Rest({ value }: { value: '4r' | '8r' }) {
    return value === '4r' ? (
        <path
            d="M-5 -24 L7 -9 C-2 -2 -2 2 8 13 C-5 7 -10 15 0 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={4.5}
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    ) : (
        <g fill="none" stroke="currentColor" strokeWidth={3.5} strokeLinecap="round">
            <circle cx={-5} cy={-9} r={3} fill="currentColor" />
            <path d="M-5 -6 C0 -4 6 -7 9 -12 L1 17" />
        </g>
    );
}

/** To åttedeler på samme slag bindes sammen med en bjelke. */
function beamRole(events: RhythmEvent[], i: number): 'first' | 'second' | null {
    const isEighth = (e?: RhythmEvent) => e?.kind === 'note' && e.value === '8n';
    const event = events[i];
    if (!isEighth(event)) return null;
    if (event.beat % 1 === 0) return isEighth(events[i + 1]) ? 'first' : null;
    return isEighth(events[i - 1]) && events[i - 1].beat === event.beat - 0.5 ? 'second' : null;
}

function describe(events: RhythmEvent[]): string {
    const names: Record<RhythmEvent['value'], string> = {
        '2n': 'halvnote',
        '4n': 'fjerdedel',
        '4n.': 'punktert fjerdedel',
        '8n': 'åttedel',
        '4r': 'fjerdedelspause',
        '8r': 'åttedelspause',
    };
    return events.map((e) => names[e.value]).join(', ');
}

/** Rytmen som noter, der avstanden mellom notene er like lang som tiden mellom dem. */
export function RhythmStage({ ref, pattern, hidden, ratings, taps }: RhythmStageProps) {
    const ballRef = useRef<SVGGElement>(null);
    const lineRef = useRef<SVGLineElement>(null);
    const countRef = useRef<SVGTextElement>(null);

    useImperativeHandle(ref, () => ({
        moveTo: (beat) => {
            const at = Math.min(PATTERN_BEATS, Math.max(0, beat));
            const hop = beat < PATTERN_BEATS ? Math.sin((beat - Math.floor(beat)) * Math.PI) : 0;
            const left = x(at);
            ballRef.current?.setAttribute(
                'transform',
                `translate(${left} ${FLOOR_Y - Math.max(0, hop) * HOP})`
            );
            lineRef.current?.setAttribute('transform', `translate(${left} 0)`);
            if (countRef.current) {
                const count = ((Math.floor(beat) % BEATS_PER_BAR) + BEATS_PER_BAR) % BEATS_PER_BAR;
                countRef.current.textContent = beat < PATTERN_BEATS ? String(count + 1) : '';
            }
        },
    }));

    let noteIndex = -1;

    return (
        <svg
            viewBox="0 0 1000 214"
            className="block w-full text-blekk"
            role="img"
            aria-label={
                hidden ? 'Rytmen er skjult. Lytt etter den.' : `Rytmen: ${describe(pattern.events)}`
            }
        >
            {/* Slagene */}
            {Array.from({ length: PATTERN_BEATS }, (_, beat) => (
                <g key={beat}>
                    {beat % 2 === 0 && (
                        <rect
                            x={x(beat) - BEAT_W / 4}
                            y={FLOOR_Y + 16}
                            width={BEAT_W}
                            height={142}
                            rx={10}
                            className="fill-white"
                        />
                    )}
                    <text
                        x={x(beat)}
                        y={FLOOR_Y + 34}
                        textAnchor="middle"
                        className="fill-blekk text-[19px] font-bold"
                    >
                        {(beat % BEATS_PER_BAR) + 1}
                    </text>
                    <text
                        x={x(beat + 0.5)}
                        y={FLOOR_Y + 34}
                        textAnchor="middle"
                        className="fill-dempet text-[15px]"
                    >
                        og
                    </text>
                </g>
            ))}

            {/* Notelinja med taktstreker */}
            <g stroke="currentColor" strokeWidth={2}>
                <line x1={60} x2={980} y1={LINE_Y} y2={LINE_Y} />
                {[BEATS_PER_BAR, PATTERN_BEATS].map((beat) => {
                    const at = x(beat) - BEAT_W / 4 - 1;
                    return <line key={beat} x1={at} x2={at} y1={LINE_Y - 26} y2={LINE_Y + 26} />;
                })}
            </g>
            <g className="fill-blekk text-[28px] font-extrabold" textAnchor="middle">
                <text x={38} y={LINE_Y - 3}>
                    4
                </text>
                <text x={38} y={LINE_Y + 23}>
                    4
                </text>
            </g>

            {hidden ? (
                <text
                    x={x(1.5)}
                    y={LINE_Y - 12}
                    textAnchor="middle"
                    className="fill-dempet text-[19px] font-bold"
                >
                    Notene er skjult
                </text>
            ) : (
                pattern.events.map((event, i) => {
                    if (event.kind === 'rest') {
                        return (
                            <g key={i} transform={`translate(${x(event.beat)} ${LINE_Y})`}>
                                <Rest value={event.value} />
                            </g>
                        );
                    }
                    noteIndex += 1;
                    const rating = ratings[noteIndex];
                    const beam = beamRole(pattern.events, i);
                    return (
                        <g
                            key={i}
                            transform={`translate(${x(event.beat)} ${LINE_Y})`}
                            className={rating ? INK[rating] : ''}
                        >
                            <motion.g
                                animate={{ scale: rating && rating !== 'miss' ? [1, 1.4, 1] : 1 }}
                                transition={{ duration: 0.25 }}
                            >
                                <Head open={event.value === '2n'} />
                            </motion.g>
                            {event.value === '4n.' && (
                                <circle cx={19} cy={-7} r={3.5} fill="currentColor" />
                            )}
                            <line
                                x1={9}
                                x2={9}
                                y1={-3}
                                y2={-42}
                                stroke="currentColor"
                                strokeWidth={3}
                            />
                            {beam === 'first' && (
                                <rect
                                    x={7.5}
                                    y={-45}
                                    width={BEAT_W / 2 + 3}
                                    height={7}
                                    fill="currentColor"
                                />
                            )}
                            {event.value === '8n' && !beam && (
                                <path
                                    d="M9 -43 C11 -30 25 -29 20 -13 C20 -23 14 -26 9 -27 Z"
                                    fill="currentColor"
                                />
                            )}
                        </g>
                    );
                })
            )}

            {/* Elevens egne trykk, der de faktisk kom */}
            <text x={20} y={TAP_Y + 5} className="fill-dempet text-[15px] font-bold">
                Du
            </text>
            {taps.map((tap, i) => (
                <motion.g
                    key={i}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 700, damping: 18 }}
                    className={INK[tap.rating]}
                >
                    <circle cx={x(tap.beat)} cy={TAP_Y} r={9} fill="currentColor" />
                </motion.g>
            ))}

            {/* Kula hopper fra slag til slag */}
            <line
                ref={lineRef}
                x1={0}
                x2={0}
                y1={FLOOR_Y + 16}
                y2={210}
                transform={`translate(${x(0)} 0)`}
                className="stroke-aksent"
                strokeWidth={2.5}
                strokeOpacity={0.55}
            />
            <g ref={ballRef} transform={`translate(${x(0)} ${FLOOR_Y})`}>
                <circle r={16} className="fill-aksent" />
                <text
                    ref={countRef}
                    y={6}
                    textAnchor="middle"
                    className="fill-white text-[18px] font-extrabold"
                >
                    1
                </text>
            </g>
        </svg>
    );
}
