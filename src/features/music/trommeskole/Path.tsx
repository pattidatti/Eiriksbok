import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Choices } from '../../../components/ui/Choices';
import { padsIn, stepsPerBar, type Groove } from './groove';
import { padColor, PADS } from './kit';
import { fallen, flatOf, kitLayout, onLane } from './kitLayout';
import { LEVELS, levelOf, starsAt, type Lesson } from './lessons';

const [PICTURE_W, PICTURE_H] = [1000, 430];

/** Øvelsen slik den ser ut på scenen: trommene som er med lyser, og én takt faller mot dem. */
function GroovePicture({ groove }: { groove: Groove }) {
    const used = padsIn(groove);
    const { slots } = kitLayout(PADS.slice(), PICTURE_W, PICTURE_H, true);
    const size = stepsPerBar(groove);
    // En låt begynner ofte med lite. Vis takten der det skjer mest.
    const counts = Array.from(
        { length: groove.bars },
        (_, bar) => groove.notes.filter(({ step }) => Math.floor(step / size) === bar).length
    );
    const from = counts.indexOf(Math.max(...counts)) * size;
    const discs = groove.notes.filter(({ step }) => step >= from && step < from + size).reverse();
    return (
        <svg
            viewBox={`0 0 ${PICTURE_W} ${PICTURE_H}`}
            className="block w-full rounded-t-bilde bg-blekk"
            aria-hidden="true"
        >
            {slots.map((slot) => {
                const { pad, shape, x, y, r } = slot;
                const on = used.includes(pad);
                const far = onLane(slot, PICTURE_W, 0);
                const wide = r * far.scale;
                const ry = r * flatOf(shape);
                const color = padColor(pad);
                return (
                    <g key={pad} opacity={on ? 1 : 0.22}>
                        {on && (
                            <path
                                d={`M${far.x - wide} ${far.y} H${far.x + wide} L${x + r} ${y} H${x - r} Z`}
                                fill={color}
                                opacity={0.2}
                            />
                        )}
                        {shape === 'kick' ? (
                            <circle
                                cx={x}
                                cy={y}
                                r={r * 0.9}
                                fill="white"
                                stroke={color}
                                strokeWidth={r * 0.2}
                            />
                        ) : (
                            <>
                                {shape === 'drum' && (
                                    <path
                                        d={`M${x - r} ${y} v${r * 0.6} a${r} ${ry} 0 0 0 ${2 * r} 0 v${-r * 0.6} z`}
                                        fill={color}
                                    />
                                )}
                                <ellipse
                                    cx={x}
                                    cy={y}
                                    rx={r}
                                    ry={ry}
                                    fill={shape === 'drum' ? 'white' : color}
                                />
                            </>
                        )}
                    </g>
                );
            })}
            {discs.map(({ step, pad, kind }) => {
                const slot = slots.find((one) => one.pad === pad);
                if (!slot) return null;
                const { x, y, scale } = onLane(slot, PICTURE_W, fallen((step - from) / size));
                const rx = slot.r * scale * (kind === 'ghost' ? 0.42 : 0.8);
                return (
                    <ellipse
                        key={`${step}-${pad}`}
                        cx={x}
                        cy={y}
                        rx={rx}
                        ry={Math.min(rx * flatOf(slot.shape), 150 / size + 3)}
                        fill={padColor(pad)}
                        stroke="white"
                        strokeWidth={3}
                    />
                );
            })}
        </svg>
    );
}

interface PathProps {
    best: Record<string, number>;
    /** Øvelsen eleven bør ta nå. */
    next: Lesson;
}

/** Alle øvelsene, ett nivå om gangen. Ingenting er låst. */
export function Path({ best, next }: PathProps) {
    const [levelId, setLevelId] = useState(() => levelOf(next).id);
    const level = LEVELS.find(({ id }) => id === levelId) ?? LEVELS[0];
    const options = useMemo(
        () =>
            LEVELS.map(({ id, name, lessons }) => {
                const stars = lessons.reduce((sum, one) => sum + starsAt(one, best[one.id]), 0);
                return {
                    id: String(id),
                    label: `${id}. ${name}`,
                    hint: `★ ${stars} av ${lessons.length * 3}`,
                };
            }),
        [best]
    );

    return (
        <section className="flex flex-col gap-5">
            <Choices
                label="Velg nivå. Er du ny, begynner du på 1. Ingenting er låst."
                value={String(levelId)}
                onChange={(id) => setLevelId(Number(id))}
                options={options}
                listOnPhone
            />
            <div>
                <h2 className="text-seksjon text-blekk">{level.name}</h2>
                <p className="mt-1 max-w-prose text-lg text-dempet">{level.text}</p>
            </div>
            <ol className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                {level.lessons.map((lesson, i) => {
                    const stars = starsAt(lesson, best[lesson.id]);
                    return (
                        <li key={lesson.id}>
                            <Link
                                to={`?ov=${lesson.id}`}
                                className={`pressable focus-ring block h-full rounded-bilde border-2 no-underline transition-colors ${
                                    lesson === next
                                        ? 'border-aksent'
                                        : 'border-linje hover:border-blekk'
                                }`}
                            >
                                <GroovePicture groove={lesson.groove} />
                                <span className="block px-4 py-3">
                                    <span className="block text-kort text-blekk">
                                        {i + 1}. {lesson.name}
                                    </span>
                                    <span className="mt-1 flex items-center justify-between gap-2 text-under text-dempet">
                                        <span
                                            role="img"
                                            aria-label={`${stars} av 3 stjerner`}
                                            className="text-lg tracking-wider"
                                        >
                                            <span className="text-fag-historie-sterk">
                                                {'★'.repeat(stars)}
                                            </span>
                                            <span className="text-linje">
                                                {'★'.repeat(3 - stars)}
                                            </span>
                                        </span>
                                        {lesson === next && (
                                            <span className="font-bold text-aksent">
                                                {stars ? 'Fortsett' : 'Neste'}
                                            </span>
                                        )}
                                    </span>
                                </span>
                            </Link>
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}
