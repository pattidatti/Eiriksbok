import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Choices } from '../../../components/ui/Choices';
import { padsIn, stepsPerBar, type Groove } from './groove';
import { padColor } from './kit';
import { LEVELS, levelOf, starsAt, type Lesson } from './lessons';

/** Rytmen som bilde: en prikk per slag. Konserter viser hele låta. */
function GroovePicture({ groove, whole }: { groove: Groove; whole?: boolean }) {
    const pads = padsIn(groove);
    const bars = whole ? groove.bars : 1;
    const size = stepsPerBar(groove) * bars;
    const [w, h] = [320, 116];
    const gapX = (w - 28) / size;
    const gapY = Math.min(26, (h - 24) / pads.length);
    const top = h / 2 - ((pads.length - 1) * gapY) / 2;
    const width = Math.max(1.6, Math.min(30, gapX - (whole ? 0.4 : 4)));
    const height = Math.min(16, gapY - 4);
    return (
        <svg
            viewBox={`0 0 ${w} ${h}`}
            className="block w-full rounded-t-bilde bg-blekk"
            aria-hidden="true"
        >
            {groove.notes
                .filter(({ step }) => step < size)
                .map(({ step, pad, kind }) => (
                    <rect
                        key={`${step}-${pad}`}
                        x={14 + step * gapX}
                        y={top + pads.indexOf(pad) * gapY - height / 2}
                        width={width}
                        height={height}
                        rx={Math.min(5, width / 2)}
                        fill={padColor(pad)}
                        opacity={kind === 'ghost' ? 0.45 : 1}
                    />
                ))}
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
                                <GroovePicture groove={lesson.groove} whole={lesson.concert} />
                                <span className="block px-4 py-3">
                                    <span className="block text-kort text-blekk">
                                        {i + 1}. {lesson.name}
                                    </span>
                                    <span className="mt-1 flex items-center justify-between gap-2 text-under text-dempet">
                                        <span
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
