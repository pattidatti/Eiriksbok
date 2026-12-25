import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, ExternalLink } from 'lucide-react';
import type { LearningPathData, LearningPathStep } from '../../types';
import { useGlossary } from '../../context/GlossaryContext';
import { FilmKnapp } from '../../features/film/StiFilm';
import { filmerISteg } from '../../features/film/stiFilmer';
import { getComponent } from '../ComponentRegistry';
import { renderInlineMarkdown } from '../markdownUtils';
import { Button } from '../ui/Button';
import { SideMenu } from '../ui/SideMenu';
import { CopyTasksButton } from './CopyTasksButton';
import { LazyComponentSlot } from './LazyComponentSlot';
import { PathHeader } from './PathHeader';

interface LearningPathProps {
    data: LearningPathData;
    /** Tittel, tekst og bilde fra toppen av fila, for stier som ikke gjentar dem i stidataene. */
    title: string;
    description?: string;
    heroImage?: string;
}

interface Part {
    title: string;
    steps: { step: LearningPathStep; number: number }[];
}

/** Stegene samlet i deler. «Fase 1: Opptakt» blir «Opptakt», for delen får nummer selv. */
function toParts(steps: LearningPathStep[]): Part[] {
    const parts: Part[] = [];
    let phase: string | undefined;
    steps.forEach((step, i) => {
        if (parts.length === 0 || (step.phase && step.phase !== phase)) {
            phase = step.phase;
            parts.push({
                title: (step.phase ?? 'Stien').replace(/^(fase|akt|del)\s*\d+\s*[:.–-]\s*/i, ''),
                steps: [],
            });
        }
        parts[parts.length - 1].steps.push({ step, number: i + 1 });
    });
    return parts;
}

const partId = (index: number) => `del-${index + 1}`;

/** De eldre læringsstiene. Nye stier bygges i learning-path-v3. */
export function LearningPath({ data, title, description, heroImage }: LearningPathProps) {
    const { entries } = useGlossary();
    const { subjectId, topicId, subTopicId, lessonId } = useParams();
    const parts = useMemo(() => toParts(data.steps), [data.steps]);
    const filmCount = useMemo(() => new Set(data.steps.flatMap(filmerISteg)).size, [data.steps]);

    const slides =
        data.presentation?.slides?.length && subjectId && topicId && lessonId
            ? `/${[subjectId, topicId, subTopicId, 'present', data.id || lessonId].filter(Boolean).join('/')}`
            : null;

    return (
        <div className="flex flex-col gap-9 pt-1 pb-20 lg:gap-12">
            <PathHeader
                title={(data.title || title).replace(/^Læringssti: /, '')}
                description={renderInlineMarkdown(data.description || description || '', entries)}
                image={heroImage}
                facts={[
                    `${data.steps.length} steg`,
                    parts.length > 1 && `${parts.length} deler`,
                    filmCount > 0 && (filmCount === 1 ? '1 film' : `${filmCount} filmer`),
                ]}
                slides={slides}
            />

            <div
                className={
                    parts.length > 1
                        ? 'grid items-start gap-x-12 gap-y-8 lg:grid-cols-[15.5rem_minmax(0,1fr)]'
                        : ''
                }
            >
                {parts.length > 1 && (
                    <div className="lg:sticky lg:top-20">
                        <SideMenu
                            label="Gå til del"
                            items={parts.map((part, i) => ({
                                id: partId(i),
                                label: part.title,
                                count: part.steps.length,
                            }))}
                            active=""
                            onSelect={(id) =>
                                document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
                            }
                        />
                    </div>
                )}

                <div className="flex min-w-0 flex-col gap-12">
                    {parts.map((part, i) => (
                        <section
                            key={i}
                            id={partId(i)}
                            className="flex scroll-mt-20 flex-col gap-4 lg:gap-5"
                        >
                            {parts.length > 1 && (
                                <h2 className="text-seksjon text-blekk">
                                    <span className="block text-under font-semibold tracking-normal text-dempet">
                                        Del {i + 1}
                                    </span>
                                    {part.title}
                                </h2>
                            )}
                            {part.steps.map(({ step, number }) => (
                                <StepCard key={step.id} step={step} number={number} />
                            ))}
                        </section>
                    ))}

                    <section className="flex flex-col items-start gap-2 rounded-flate bg-band p-6 lg:p-8">
                        <span className="mb-1 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 text-white">
                            <Check className="h-6 w-6" />
                        </span>
                        <h2 className="text-seksjon text-blekk">Ferdig med hele stien?</h2>
                        {data.targetTopicId ? (
                            <>
                                <p className="text-dempet">Test hva du husker.</p>
                                <Button
                                    className="mt-2"
                                    to={`/oving/quiz?topic=${data.targetTopicId}${data.targetSubjectId ? `&subject=${data.targetSubjectId}` : ''}`}
                                >
                                    Ta quizen
                                </Button>
                            </>
                        ) : (
                            <>
                                <p className="text-dempet">Bra jobba! Finn en ny sti å gå.</p>
                                <Button className="mt-2" to="/laeringsstier">
                                    Alle læringsstier
                                </Button>
                            </>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
}

const TYPE_LABELS: Partial<Record<LearningPathStep['type'], string>> = {
    refleksjon: 'Tenk over',
    utfordring: 'Utfordring',
    gruppe: 'Gruppearbeid',
    ressurs: 'Ressurs',
    oving: 'Øving',
    oppgave: 'Oppgave',
};

function renderComponent({ name, props }: NonNullable<LearningPathStep['component']>) {
    const Component = getComponent(name);
    if (!Component) return null;
    return (
        <LazyComponentSlot name={name}>
            <Component {...props} />
        </LazyComponentSlot>
    );
}

function StepCard({ step, number }: { step: LearningPathStep; number: number }) {
    const { entries } = useGlossary();
    const films = filmerISteg(step);

    return (
        <article className="rounded-flate border-2 border-linje p-5 sm:p-7">
            <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blekk text-lg font-bold text-white">
                    {number}
                </span>
                <div className="min-w-0 flex-1 pt-1.5">
                    {TYPE_LABELS[step.type] && (
                        <p className="text-sm font-semibold text-dempet">
                            {TYPE_LABELS[step.type]}
                        </p>
                    )}
                    <h3 className="text-xl leading-snug font-bold text-blekk">{step.title}</h3>
                </div>
            </div>

            <div className="mt-4 flex flex-col gap-5">
                {step.content && (
                    <div className="flex max-w-3xl flex-col gap-4 text-lg leading-relaxed text-slate-700">
                        {step.content.split('\n\n').map((paragraph, i) => (
                            <p key={i}>{renderInlineMarkdown(paragraph, entries)}</p>
                        ))}
                    </div>
                )}

                {step.component && renderComponent(step.component)}

                {((step.links?.length ?? 0) > 0 || films.length > 0) && (
                    <div className="flex flex-wrap items-center gap-2.5">
                        {step.links?.map((link, i) =>
                            link.external || link.url.startsWith('http') ? (
                                <a
                                    key={i}
                                    href={link.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`${LINK} bg-pille text-blekk hover:bg-valgt`}
                                >
                                    {link.title}
                                    <ExternalLink className="h-4 w-4 shrink-0" />
                                </a>
                            ) : (
                                <Link
                                    key={i}
                                    to={link.url}
                                    className={`${LINK} bg-blekk text-white hover:bg-slate-800`}
                                >
                                    {link.title}
                                </Link>
                            )
                        )}
                        {films.map((sti) => (
                            <FilmKnapp key={sti} sti={sti} stor />
                        ))}
                    </div>
                )}

                {step.tasks && step.tasks.length > 0 && (
                    <div className="rounded-rad bg-band p-5">
                        <div className="mb-3 flex items-center justify-between gap-3">
                            <h4 className="text-kort text-blekk">Oppgaver</h4>
                            <CopyTasksButton tasks={step.tasks} stepNumber={number} />
                        </div>
                        <ol className="flex flex-col gap-3">
                            {step.tasks.map((task, i) => (
                                <li key={i} className="flex items-baseline gap-3 text-slate-700">
                                    <span className="w-9 shrink-0 font-bold text-blekk tabular-nums">
                                        {number}.{i + 1}
                                    </span>
                                    <span className="min-w-0 leading-relaxed">
                                        {renderInlineMarkdown(
                                            typeof task === 'string' ? task : task.text,
                                            entries
                                        )}
                                    </span>
                                </li>
                            ))}
                        </ol>
                    </div>
                )}
            </div>
        </article>
    );
}

const LINK =
    'pressable focus-ring inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2 text-under font-bold no-underline transition-colors';
