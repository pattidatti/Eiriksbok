import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useConcepts } from '../hooks/useConcepts';
import { useManifest } from '../hooks/useManifest';
import type { ConceptItem } from '../hooks/useConcepts';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Choices, SelectField } from '../components/ui/Choices';
import { SearchField } from '../components/ui/SearchField';
import { ToolPage } from '../components/ui/ToolPage';
import { captureFlashcardGrade, conceptItemId } from '../utils/reviewCapture';
import { getSubjectLabel } from '../utils/subjectColors';
import { useReviewStore } from '../stores/useReviewStore';
import { useProgressStore } from '../features/progress/useProgressStore';
import { BOX_INTERVALS, todayLocal } from '../utils/reviewScheduler';
import type { ReviewItem } from '../types/review';

// Antall selvvurderte kort som utgjør én bunke. Bunken - ikke det enkelte
// kortet - er det som gir XP, slik at 660 kort ikke kan bli til 660 belønninger.
const GRADES_PER_BUNKE = 10;
// Bare de tre første bunkene per dag gir uttelling. Resten er fortsatt nyttig
// øving og teller i Leitner-køen, men XP-en er tak-satt så banken ikke kan
// grindes for nivåer.
const MAX_REWARDED_BUNKER = 3;

// Banken har over tusen kort. Vi tegner en skjerm eller to om gangen.
const PAGE_SIZE = 24;

type StatusFilter = 'all' | 'started' | 'due' | 'learned';

export const FlashcardPage: React.FC = () => {
    const concepts = useConcepts();
    const { data: manifest } = useManifest();
    const reviewItems = useReviewStore((s) => s.items);
    const today = useMemo(() => todayLocal(), []);

    // Emne-chipene viste rå slugger med brutte norske tegn («Midtoesten»,
    // «Forste-verdenskrig», «Okonomi»). Manifestet har de ekte titlene.
    const topicTitles = useMemo(() => {
        const map = new Map<string, string>([['bibliotek', 'Tekstbiblioteket']]);
        for (const subject of manifest?.subjects ?? []) {
            for (const topic of subject.topics) {
                if (!map.has(topic.id)) map.set(topic.id, topic.title);
            }
        }
        return map;
    }, [manifest]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedSubject, setSelectedSubject] = useState<string | 'all'>('all');
    const [selectedTopic, setSelectedTopic] = useState<string | 'all'>('all');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

    // 151 av 656 begreper mangler `subject`. De var tidligere umulige å isolere
    // - de fantes kun i «Alle»-sekken. «Uten fag» er derfor en egen verdi.
    const subjects = useMemo(() => {
        const unique = new Set(concepts.map((c) => c.subjectId).filter(Boolean));
        const list = Array.from(unique) as string[];
        if (concepts.some((c) => !c.subjectId)) list.push('uten');
        return list;
    }, [concepts]);

    const matchesSubjectFilter = (concept: ConceptItem, subject: string) =>
        subject === 'all' ||
        (subject === 'uten' ? !concept.subjectId : concept.subjectId === subject);

    // Get unique topics for selected subject
    const topics = useMemo(() => {
        const filteredBySubject = concepts.filter((c) => matchesSubjectFilter(c, selectedSubject));
        const unique = new Set(filteredBySubject.map((c) => c.topicId).filter(Boolean));
        return Array.from(unique);
    }, [concepts, selectedSubject]);

    // Reset topic when subject changes. Justeres under render i stedet for i en
    // effect, så listen aldri vises ett bilde med forrige fags emne valgt.
    const [prevSubject, setPrevSubject] = useState(selectedSubject);
    if (selectedSubject !== prevSubject) {
        setPrevSubject(selectedSubject);
        setSelectedTopic('all');
    }

    // Leitner-tilstanden for hvert begrep. Uten dette oppslaget var siden
    // skrivebeføyet: den fylte repetisjonskøen uten å kunne vise den.
    const itemFor = useCallback(
        (concept: ConceptItem): ReviewItem | undefined => reviewItems[conceptItemId(concept.term)],
        [reviewItems]
    );

    // Tellerne regnes over hele banken, ikke det aktive filteret, slik at
    // tallene i chipene står stille mens eleven søker og bytter fag.
    const { startedCount, dueCount, learnedCount, nextDueDate } = useMemo(() => {
        let started = 0;
        let due = 0;
        let learned = 0;
        let next: string | null = null;
        for (const concept of concepts) {
            const item = reviewItems[conceptItemId(concept.term)];
            if (!item) continue;
            started++;
            if (item.dueDate <= today) due++;
            else if (next === null || item.dueDate < next) next = item.dueDate;
            if (item.box >= 4) learned++;
        }
        return { startedCount: started, dueCount: due, learnedCount: learned, nextDueDate: next };
    }, [concepts, reviewItems, today]);

    // Status-filteret leser fra et fastfryst øyeblikksbilde av køen, ikke fra
    // den levende store-verdien. Ellers ville et kort forsvunnet fra rutenettet
    // i samme øyeblikk eleven graderte det - midt i vende-animasjonen - fordi
    // det ikke lenger er «due». Bildet fornyes først når eleven selv endrer
    // søk, fag, emne eller status (samme justering-under-render som over).
    const filterSignature = `${searchTerm}|${selectedSubject}|${selectedTopic}|${statusFilter}`;
    const [prevSignature, setPrevSignature] = useState(filterSignature);
    const [queueSnapshot, setQueueSnapshot] = useState(reviewItems);
    const [limit, setLimit] = useState(PAGE_SIZE);
    if (filterSignature !== prevSignature) {
        setPrevSignature(filterSignature);
        setQueueSnapshot(reviewItems);
        setLimit(PAGE_SIZE);
    }

    const filteredConcepts = useMemo(() => {
        const items = queueSnapshot;
        return concepts.filter((concept) => {
            const matchesSearch =
                concept.term.toLowerCase().includes(searchTerm.toLowerCase()) ||
                concept.definition.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesTopic = selectedTopic === 'all' || concept.topicId === selectedTopic;
            if (!matchesSearch || !matchesTopic) return false;
            if (!matchesSubjectFilter(concept, selectedSubject)) return false;
            if (statusFilter === 'all') return true;
            const item = items[conceptItemId(concept.term)];
            if (!item) return false;
            if (statusFilter === 'started') return true;
            return statusFilter === 'due' ? item.dueDate <= today : item.box >= 4;
        });
    }, [concepts, searchTerm, selectedSubject, selectedTopic, statusFilter, queueSnapshot, today]);

    // Bunke-teller: samler resultatene til de er GRADES_PER_BUNKE, og melder
    // da fra til «Min læring». Ref-en holder resultatene, state-en driver pilla.
    const bunkeResults = useRef<boolean[]>([]);
    const [bunkeCount, setBunkeCount] = useState(0);

    const handleGrade = useCallback(
        (concept: ConceptItem, correct: boolean) => {
            captureFlashcardGrade(concept, correct);
            bunkeResults.current.push(correct);
            if (bunkeResults.current.length < GRADES_PER_BUNKE) {
                setBunkeCount(bunkeResults.current.length);
                return;
            }
            const results = bunkeResults.current;
            const correctCount = results.filter(Boolean).length;
            bunkeResults.current = [];
            setBunkeCount(0);

            // Bunkenummeret leses ut av hendelsesloggen, ikke av lokal state, slik
            // at en refresh midt i økta verken nullstiller eller åpner for grinding.
            const progress = useProgressStore.getState();
            const doneToday = progress.events.filter(
                (e) => e.day === today && e.kind === 'flashcard-session'
            ).length;
            if (doneToday >= MAX_REWARDED_BUNKER) return;
            progress.recordActivity({
                kind: 'flashcard-session',
                // Ingen skråstrek i id-en: subjectFromInput() leser første segment
                // foran en skråstrek som fag-id, og dagen ville blitt tagget som fag.
                activityId: `bunke-${doneToday + 1}-${today}`,
                score: correctCount / results.length,
                title: `Begrepsbunke (${correctCount}/${results.length})`,
            });
        },
        [today]
    );

    const shown = filteredConcepts.slice(0, limit);

    return (
        <ToolPage
            to="/oving/flashcards"
            text="Snu kortet og si om du kunne det. Da får du det igjen når du trenger det."
        >
            <div className="flex flex-col gap-6">
                <div className="max-w-xl">
                    <SearchField
                        label="Søk i begreper"
                        placeholder="Finn et begrep"
                        value={searchTerm}
                        onChange={setSearchTerm}
                    />
                </div>
                <Choices
                    label="Velg fag"
                    value={selectedSubject}
                    onChange={setSelectedSubject}
                    options={[
                        { id: 'all', label: 'Alle fag' },
                        ...subjects.map((id) => ({
                            id,
                            label: id === 'uten' ? 'Uten fag' : getSubjectLabel(id),
                        })),
                    ]}
                />
                {/* Emnet vises først når et fag er valgt. */}
                {selectedSubject !== 'all' && topics.length > 0 && (
                    <SelectField
                        label="Velg emne"
                        value={selectedTopic}
                        onChange={setSelectedTopic}
                        options={[
                            { id: 'all', label: 'Alle emner' },
                            ...topics.map((id) => ({
                                id: id as string,
                                label: topicTitles.get(id as string) ?? (id as string),
                            })),
                        ]}
                    />
                )}
                {/* Elevens egen kø. Uten øvde kort er det ingenting å velge i. */}
                {startedCount > 0 && (
                    <Choices
                        label="Hvilke kort?"
                        value={statusFilter}
                        onChange={setStatusFilter}
                        options={[
                            { id: 'all', label: 'Alle' },
                            {
                                id: 'due',
                                label: 'Øv på disse nå',
                                count: dueCount,
                                disabled: dueCount === 0,
                            },
                            { id: 'started', label: 'Har øvd på', count: startedCount },
                            {
                                id: 'learned',
                                label: 'Kan dem',
                                count: learnedCount,
                                disabled: learnedCount === 0,
                            },
                        ]}
                    />
                )}
            </div>

            <div className="flex flex-col gap-4">
                <p className="text-under text-dempet" aria-live="polite">
                    {filteredConcepts.length} begreper
                </p>
                {filteredConcepts.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {shown.map((concept) => (
                            <Flashcard
                                key={concept.id}
                                concept={concept}
                                topicTitles={topicTitles}
                                item={itemFor(concept)}
                                today={today}
                                onGrade={handleGrade}
                            />
                        ))}
                    </div>
                ) : (
                    <p className="py-12 text-dempet">
                        {statusFilter === 'started'
                            ? 'Du har ikke øvd på noen kort her ennå. Snu et kort og si om du kunne det.'
                            : statusFilter === 'due'
                              ? nextDueDate
                                  ? `Ingen kort er klare akkurat nå. Neste kort er klart ${duePhrase(nextDueDate, today)}.`
                                  : 'Ingen kort er klare akkurat nå. Snu noen kort og si om du kunne dem.'
                              : statusFilter === 'learned'
                                ? 'Ingen kort er lært ennå. Et kort havner her når du har klart det tre ganger på rad.'
                                : 'Fant ingen begreper. Prøv et annet søk eller et annet fag.'}
                    </p>
                )}
                {shown.length < filteredConcepts.length && (
                    <div>
                        <Button variant="rolig" onClick={() => setLimit(limit + PAGE_SIZE)}>
                            Vis flere kort
                        </Button>
                    </div>
                )}
            </div>

            <BunkePill count={bunkeCount} />
        </ToolPage>
    );
};

// Leitner-boksen som fem prikker. Gir eleven et synlig spor av arbeidet -
// uten dette var det umulig å se at systemet i det hele tatt husket noe.
const BoxPips: React.FC<{ box: number }> = ({ box }) => (
    <span
        role="img"
        aria-label={`Trinn ${box} av 5`}
        title={`Trinn ${box} av 5`}
        className="flex items-center gap-1"
    >
        {[1, 2, 3, 4, 5].map((n) => (
            <span
                key={n}
                className={`h-2 w-2 rounded-full ${n <= box ? 'bg-aksent' : 'bg-linje'}`}
            />
        ))}
    </span>
);

// Flytende teller for bunken som er i gang. Ligger nederst til høyre så den
// ikke spiser vertikal plass på 1366x768.
const BunkePill: React.FC<{ count: number }> = ({ count }) => {
    if (count === 0) return null;
    return (
        <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed right-5 bottom-5 z-40 rounded-full bg-blekk px-5 py-2.5 font-bold text-white"
        >
            {count} av {GRADES_PER_BUNKE} kort i bunken
        </motion.p>
    );
};

const GRADE_BUTTON =
    'pressable focus-ring min-h-10 rounded-full bg-side px-2 text-sm font-bold whitespace-nowrap text-blekk transition-colors hover:bg-pille';

const Flashcard: React.FC<{
    concept: ConceptItem;
    topicTitles: Map<string, string>;
    item?: ReviewItem;
    today: string;
    onGrade: (concept: ConceptItem, correct: boolean) => void;
}> = ({ concept, topicTitles, item, today, onGrade }) => {
    const [isFlipped, setIsFlipped] = useState(false);
    const [justGraded, setJustGraded] = useState<boolean | null>(null);
    const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

    useEffect(() => () => timers.current.forEach(clearTimeout), []);

    const isDue = !!item && item.dueDate <= today;

    const grade = (e: React.MouseEvent, correct: boolean) => {
        e.stopPropagation();
        if (justGraded !== null) return;
        setJustGraded(correct);
        onGrade(concept, correct);
        // Kortet snur seg tilbake av seg selv: eleven skal videre til neste
        // kort, ikke måtte klikke seg ut av det de nettopp svarte på.
        timers.current.push(setTimeout(() => setIsFlipped(false), 800));
        timers.current.push(setTimeout(() => setJustGraded(null), 1200));
    };

    const place = [
        concept.subjectId && getSubjectLabel(concept.subjectId),
        concept.topicId && (topicTitles.get(concept.topicId) ?? concept.topicId),
    ]
        .filter(Boolean)
        .join(' · ');

    const flip = () => {
        if (justGraded === null) setIsFlipped(!isFlipped);
    };

    return (
        <div className="h-64 cursor-pointer content-auto perspective-[1000px]" onClick={flip}>
            <motion.div
                className="relative h-full w-full [transform-style:preserve-3d]"
                animate={{ rotateY: isFlipped ? 180 : 0 }}
            >
                {/* Forsiden: ordet */}
                <button
                    type="button"
                    aria-label={`${concept.term}. Snu kortet`}
                    tabIndex={isFlipped ? -1 : 0}
                    aria-hidden={isFlipped}
                    className="focus-ring absolute inset-0 flex w-full cursor-pointer flex-col items-center justify-between gap-2 rounded-flate bg-band p-5 text-center transition-colors [backface-visibility:hidden] hover:bg-valgt"
                >
                    <span className="line-clamp-1 text-sm text-dempet">{place || 'Begrep'}</span>
                    <span className="w-full text-seksjon break-words hyphens-auto text-blekk">
                        {concept.term}
                    </span>
                    <span className="flex h-5 items-center gap-2 text-sm font-bold text-dempet">
                        {item ? (
                            <>
                                <BoxPips box={item.box} />
                                {isDue && 'Øv nå'}
                            </>
                        ) : (
                            'Snu kortet'
                        )}
                    </span>
                </button>

                {/* Baksiden: forklaringen */}
                <div
                    aria-hidden={!isFlipped}
                    inert={!isFlipped}
                    className="absolute inset-0 flex [transform:rotateY(180deg)] flex-col gap-2.5 rounded-flate bg-blekk p-4 text-center text-white [backface-visibility:hidden]"
                >
                    <div className="flex min-h-0 flex-1 overflow-y-auto">
                        <p className="m-auto text-under font-medium">{concept.definition}</p>
                    </div>
                    {justGraded !== null ? (
                        <p className="shrink-0 py-2.5 text-sm font-bold text-gul">
                            {intervalText(item, justGraded)}
                        </p>
                    ) : (
                        <div className="grid shrink-0 grid-cols-2 gap-2">
                            <button
                                type="button"
                                onClick={(e) => grade(e, false)}
                                className={GRADE_BUTTON}
                            >
                                Måtte tenke
                            </button>
                            <button
                                type="button"
                                onClick={(e) => grade(e, true)}
                                className={GRADE_BUTTON}
                            >
                                Kunne den
                            </button>
                        </div>
                    )}
                    {concept.lessonId && (
                        <Link
                            to={`/${concept.subjectId}/${concept.topicId}/${concept.lessonId}`}
                            onClick={(e) => e.stopPropagation()}
                            className="focus-ring shrink-0 rounded text-sm font-bold text-himmel hover:underline"
                        >
                            Les mer
                        </Link>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

// «i morgen» / «om 4 dager» ut fra to dag-strenger ('YYYY-MM-DD').
const duePhrase = (dueDate: string, today: string): string => {
    const parse = (d: string) => {
        const [y, m, day] = d.split('-').map(Number);
        return new Date(y, m - 1, day, 12).getTime();
    };
    const days = Math.round((parse(dueDate) - parse(today)) / 86400000);
    if (days <= 1) return 'i morgen';
    return `om ${days} dager`;
};

// Kvittering etter selvvurdering. Graderingen har allerede oppdatert item-prop-en
// når denne rendres, så boksen vi leser er den kortet faktisk landet i.
const intervalText = (item: ReviewItem | undefined, correct: boolean): string => {
    const days = BOX_INTERVALS[item?.box ?? 1];
    const naar = days === 1 ? 'i morgen' : `om ${days} dager`;
    return correct ? `Bra! Du ser den igjen ${naar}` : `Du ser den igjen ${naar}`;
};
