import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, RotateCcw, Star, Trophy } from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import type { LearningPathV3Data, StationV3 } from '../../../types';
import { useLearningPathProfile } from '../../../stores/useLearningPathProfile';
import { useStepSounds } from '../../../hooks/useStepSounds';
import { captureConceptEncounters } from '../../../utils/reviewCapture';
import { renderInlineMarkdown } from '../../markdownUtils';
import { useGlossary } from '../../../context/GlossaryContext';
import { Button } from '../../ui/Button';
import { PathHeader } from '../PathHeader';
import { StationCard, StarRow } from './StationCard';
import { DeepDiveCard, ProjectCard } from './PathExtras';
import { allStations, artifactOf, countStars, readStation } from './stationProgress';

interface LearningPathV3Props {
    data: LearningPathV3Data;
}

const HOW_IT_WORKS = [
    { title: 'Les', text: 'En kort fortelling. Alt du trenger står der.' },
    { title: 'Spill', text: 'Spill eller løs en utfordring.' },
    { title: 'Svar', text: 'Svar på spørsmål og samle stjerner.' },
    { title: 'Skriv', text: 'Oppgaver til skriveboka.' },
];

function formatMinutes(min: number): string {
    if (min < 90) return `ca. ${min} min`;
    const h = Math.round(min / 30) / 2;
    return `ca. ${String(h).replace('.', ',')} timer`;
}

// Læringssti v3: én vertikal sti med faser og stasjoner (se docs/LEARNING_PATH_V3.md).
// Myk lås: neste stasjon lyser opp og anbefales, men alle kan åpnes.
export function LearningPathV3({ data }: LearningPathV3Props) {
    const { entries } = useGlossary();
    const profile = useLearningPathProfile();
    const pathState = useLearningPathProfile((s) => s.paths[data.id]);
    const sounds = useStepSounds();
    const params = useParams<{
        subjectId: string;
        topicId: string;
        subTopicId?: string;
        lessonId: string;
    }>();
    const [searchParams, setSearchParams] = useSearchParams();

    const stations = useMemo(() => allStations(data), [data]);
    const stateOf = useCallback(
        (s: StationV3) => readStation(pathState?.responses[s.id]),
        [pathState]
    );

    const nextStation = stations.find((s) => !stateOf(s).checkDone) ?? null;
    const doneCount = stations.filter((s) => stateOf(s).checkDone).length;
    const totalStars = stations.reduce((n, s) => n + countStars(s, stateOf(s)), 0);
    const maxStars = stations.length * 3;
    const started = !!pathState;
    const allDone = doneCount === stations.length && stations.length > 0;

    const [openId, setOpenId] = useState<string | null>(null);

    const ensureStarted = () => {
        if (!useLearningPathProfile.getState().paths[data.id] && stations[0]) {
            profile.startPath(data.id, stations[0].id);
        }
    };

    const openStation = useCallback((id: string, scroll = true) => {
        setOpenId(id);
        if (scroll) {
            window.setTimeout(() => {
                document
                    .getElementById(`stasjon-${id}`)
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 60);
        }
    }, []);

    // Tilbake fra et stort 3D-spill: åpne stasjonen eleven kom fra.
    useEffect(() => {
        const fra = searchParams.get('stasjon');
        if (fra && stations.some((s) => s.id === fra)) {
            openStation(fra);
            // Siden scroller selv til toppen etter navigering. Scroll på nytt når den er ferdig.
            window.setTimeout(
                () =>
                    document
                        .getElementById(`stasjon-${fra}`)
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
                700
            );
            searchParams.delete('stasjon');
            setSearchParams(searchParams, { replace: true });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Alle stasjoner klarert: registrer fullført sti én gang.
    useEffect(() => {
        if (allDone && pathState && pathState.finishedAt === null) {
            profile.finishPath(data.id);
            sounds.play('complete');
        }
    }, [allDone, pathState, profile, data.id, sounds]);

    const toggle = (id: string) => {
        if (openId === id) {
            setOpenId(null);
            return;
        }
        // Åpne først: lagring av fremdrift skal aldri kunne stoppe selve klikket.
        openStation(id);
        sounds.play('select');
        ensureStarted();
        profile.setCurrentStep(data.id, id);
    };

    const handleActivityDone = (station: StationV3) => () => {
        ensureStarted();
        const prev = stateOf(station);
        if (prev.activityDone) return;
        sounds.play('correct');
        profile.saveResponse(data.id, station.id, {
            artifact: artifactOf({ ...prev, activityDone: true }),
        });
    };

    const handleCheckDone = (station: StationV3) => (firstTry: number) => {
        ensureStarted();
        const prev = stateOf(station);
        const total = station.check.length;
        const perfect = firstTry === total;
        const score = total ? firstTry / total : 1;
        profile.completeStep(
            data.id,
            station.id,
            {
                completed: true,
                // Beste forsøk teller: en ny runde skal aldri ta fra eleven en stjerne.
                score: Math.max(score, pathState?.responses[station.id]?.score ?? 0),
                artifact: artifactOf({
                    ...prev,
                    checkDone: true,
                    perfect: prev.perfect || perfect,
                }),
            },
            station.conceptsIntroduced ?? []
        );
        captureConceptEncounters(station.conceptsIntroduced ?? []);
        sounds.play('complete');
    };

    const nextAfter = (station: StationV3): (() => void) | null => {
        const i = stations.indexOf(station);
        const after = stations.slice(i + 1).find((s) => !stateOf(s).checkDone) ?? stations[i + 1];
        if (!after) return null;
        return () => {
            profile.setCurrentStep(data.id, after.id);
            sounds.play('advance');
            openStation(after.id);
        };
    };

    // Dypdykk og fordypning lagres som egne svar i profilen (ikke stasjoner, gir ikke stjerner).
    const extraOf = (id: string) => {
        const r = pathState?.responses[id];
        const art = (r?.artifact ?? {}) as { read?: string[]; choice?: string };
        return { done: !!r?.completed, read: art.read ?? [], choice: art.choice ?? null };
    };
    const saveExtra = (id: string, patch: { done?: boolean; read?: string[]; choice?: string }) => {
        ensureStarted();
        const prev = extraOf(id);
        const next = { ...prev, ...patch };
        profile.saveResponse(data.id, id, {
            completed: next.done,
            artifact: { read: next.read, choice: next.choice },
        });
    };
    const deepDives = data.phases.filter((p) => p.deepDive);
    const deepDivesDone = deepDives.filter((p) => extraOf(`dypdykk-${p.id}`).done).length;

    const handleReset = () => {
        if (!confirm('Vil du starte stien på nytt? Stjernene dine blir nullstilt.')) return;
        profile.resetPath(data.id);
        setOpenId(null);
    };

    const presentationTarget = useMemo(() => {
        const { subjectId, topicId, subTopicId, lessonId } = params;
        if (!data.presentation?.slides?.length || !subjectId || !topicId || !lessonId) return null;
        return subTopicId
            ? `/${subjectId}/${topicId}/${subTopicId}/present/${data.id}`
            : `/${subjectId}/${topicId}/present/${data.id}`;
    }, [params, data.id, data.presentation]);

    const cta = nextStation
        ? {
              label: started ? `Fortsett: ${nextStation.title}` : 'Start reisen',
              go: () => {
                  ensureStarted();
                  openStation(nextStation.id);
              },
          }
        : null;

    let stationNumber = 0;

    return (
        <div className="flex flex-col gap-9 pt-1 pb-20 lg:gap-10">
            <PathHeader
                title={data.title}
                description={renderInlineMarkdown(data.description, entries)}
                image={data.heroImage}
                facts={[
                    `${stations.length} steg`,
                    `${data.phases.length} deler`,
                    deepDives.length > 0 && `${deepDivesDone} av ${deepDives.length} dypdykk`,
                    !!data.estimatedMinutes && formatMinutes(data.estimatedMinutes),
                ]}
                slides={presentationTarget}
                actions={
                    <>
                        {cta && (
                            <Button variant="gul" onClick={cta.go} className="max-w-full">
                                <span className="truncate">{cta.label}</span>
                                <ArrowRight className="h-5 w-5 shrink-0" />
                            </Button>
                        )}
                    </>
                }
            >
                <div className="mt-3 w-full">
                    <div className="mb-1.5 flex items-center justify-between text-under font-bold">
                        <span>
                            {doneCount} av {stations.length} steg klarert
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <Star className="h-4 w-4 fill-gul text-gul" />
                            {totalStars} / {maxStars}
                        </span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-white/20">
                        <motion.div
                            className="h-full rounded-full bg-gul"
                            initial={false}
                            animate={{
                                width: `${(doneCount / Math.max(1, stations.length)) * 100}%`,
                            }}
                            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                        />
                    </div>
                </div>
            </PathHeader>

            {!started && (
                <ol className="grid gap-x-6 gap-y-4 rounded-flate bg-band p-5 sm:grid-cols-2 lg:grid-cols-4 lg:px-9">
                    {HOW_IT_WORKS.map((h, i) => (
                        <li key={h.title} className="flex items-start gap-3">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gul font-bold text-blekk">
                                {i + 1}
                            </span>
                            <span className="text-under text-dempet">
                                <span className="block text-kort text-blekk">{h.title}</span>
                                {h.text}
                            </span>
                        </li>
                    ))}
                </ol>
            )}

            {/* Selve stien */}
            <div className="relative">
                <div className="absolute left-[16px] sm:left-[22px] top-4 bottom-4 w-1 rounded-full bg-linje" />
                <div className="space-y-10">
                    {data.phases.map((phase, pi) => {
                        const phaseStars = phase.stations.reduce(
                            (n, s) => n + countStars(s, stateOf(s)),
                            0
                        );
                        return (
                            <section key={phase.id} className="space-y-4">
                                <div className="relative pl-11 sm:pl-16">
                                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-9 sm:w-12 flex justify-center">
                                        <span className="w-4 h-4 rounded-full border-4 border-linje bg-side" />
                                    </div>
                                    <div className="flex items-end justify-between gap-3">
                                        <div>
                                            <p className="text-under font-semibold text-dempet">
                                                Del {pi + 1}
                                            </p>
                                            <h2 className="text-seksjon text-blekk">
                                                {phase.title}
                                            </h2>
                                            {phase.subtitle && (
                                                <p className="text-dempet">{phase.subtitle}</p>
                                            )}
                                        </div>
                                        <span className="inline-flex items-center gap-1 shrink-0 text-under font-bold text-dempet">
                                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                            {phaseStars}/{phase.stations.length * 3}
                                        </span>
                                    </div>
                                </div>
                                {phase.stations.map((station) => {
                                    const state = stateOf(station);
                                    stationNumber += 1;
                                    return (
                                        <StationCard
                                            key={station.id}
                                            station={station}
                                            number={stationNumber}
                                            state={state}
                                            isNext={nextStation?.id === station.id}
                                            isOpen={openId === station.id}
                                            onToggle={() => toggle(station.id)}
                                            onActivityDone={handleActivityDone(station)}
                                            onCheckDone={handleCheckDone(station)}
                                            onNextStation={nextAfter(station)}
                                        />
                                    );
                                })}
                                {phase.deepDive &&
                                    (() => {
                                        const id = `dypdykk-${phase.id}`;
                                        const ex = extraOf(id);
                                        return (
                                            <DeepDiveCard
                                                phaseNumber={pi + 1}
                                                deepDive={phase.deepDive}
                                                ready={phase.stations.every(
                                                    (st) => stateOf(st).checkDone
                                                )}
                                                done={ex.done}
                                                readUrls={ex.read}
                                                onRead={(url) =>
                                                    ex.read.includes(url) ||
                                                    saveExtra(id, { read: [...ex.read, url] })
                                                }
                                                onToggleDone={() => {
                                                    if (!ex.done) sounds.play('complete');
                                                    saveExtra(id, { done: !ex.done });
                                                }}
                                            />
                                        );
                                    })()}
                            </section>
                        );
                    })}

                    {data.project && (
                        <ProjectCard
                            intro={data.project.intro}
                            choices={data.project.choices}
                            chosen={extraOf('fordypning').choice}
                            onChoose={(choice) => {
                                sounds.play('select');
                                saveExtra('fordypning', { choice, done: true });
                            }}
                        />
                    )}

                    {/* Målet */}
                    <section className="relative pl-11 sm:pl-16">
                        <div className="absolute left-0 top-4">
                            <div
                                className={`flex h-9 w-9 items-center justify-center rounded-full border-2 sm:h-12 sm:w-12 ${
                                    allDone
                                        ? 'border-gul bg-gul text-blekk'
                                        : 'border-linje bg-side text-slate-400'
                                }`}
                            >
                                <Trophy className="w-6 h-6" />
                            </div>
                        </div>
                        <motion.div
                            initial={false}
                            animate={allDone ? { scale: [0.96, 1.02, 1] } : {}}
                            className={`rounded-flate p-6 lg:p-8 ${
                                allDone ? 'bg-fag-historie-svak' : 'bg-band'
                            }`}
                        >
                            <h3 className="text-seksjon text-blekk">
                                {allDone
                                    ? (data.finale?.title ?? 'Du klarte hele stien!')
                                    : 'Målet'}
                            </h3>
                            {allDone ? (
                                <>
                                    <div className="my-3 flex items-center gap-3">
                                        <StarRow stars={[true, true, true]} size="lg" />
                                        <span className="text-lg font-bold text-blekk">
                                            {totalStars} av {maxStars} stjerner
                                        </span>
                                    </div>
                                    {data.finale?.text && (
                                        <p className="text-slate-600 leading-relaxed">
                                            {data.finale.text}
                                        </p>
                                    )}
                                    {totalStars < maxStars && (
                                        <p className="mt-2 text-sm text-slate-500">
                                            Mangler du stjerner? Åpne et steg igjen og hent dem.
                                        </p>
                                    )}
                                    {data.targetTopicId && (
                                        <Link
                                            to={`/oving/quiz?topic=${data.targetTopicId}${data.targetSubjectId ? `&subject=${data.targetSubjectId}` : ''}`}
                                            className="pressable focus-ring mt-4 inline-flex min-h-12 items-center gap-2 rounded-full bg-blekk px-6 font-bold text-white no-underline hover:bg-slate-800"
                                        >
                                            Ta den store quizen
                                            <ArrowRight className="w-5 h-5" />
                                        </Link>
                                    )}
                                </>
                            ) : (
                                <p className="mt-1 text-dempet">
                                    Klarer du alle {stations.length} stegene, er stien din. Du har{' '}
                                    {doneCount} så langt.
                                </p>
                            )}
                            {started && (
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="focus-ring mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg font-semibold text-dempet hover:text-blekk"
                                >
                                    <RotateCcw className="h-4 w-4" /> Start på nytt
                                </button>
                            )}
                        </motion.div>
                    </section>
                </div>
            </div>
        </div>
    );
}
