import { useCallback, useEffect, useState } from 'react';
import { Play, Settings2 } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '../../../components/ui/Button';
import { PageTitle } from '../../../components/ui/Headings';
import { Tabs } from '../../../components/ui/Tabs';
import { useLayout } from '../../../context/LayoutContext';
import { usePageTitle } from '../../../hooks/usePageTitle';
import { useProgressStore } from '../../progress/useProgressStore';
import { useDrumDevice, useDrumKeys } from './inputs';
import { Jam } from './Jam';
import { KitDrawing } from './KitDrawing';
import type { Summary } from './judge';
import { findLesson, LESSONS, starsAt, type Lesson } from './lessons';
import { Metronome } from './Metronome';
import { Path } from './Path';
import type { Stroke } from './practice';
import { Setup } from './Setup';
import { prepare } from './sound';
import { Stage } from './Stage';
import { loadSaved, store, type Saved } from './storage';
import { freeStroke, sendStroke, useStrokes } from './strokes';

const TABS = [
    { id: 'ovelser', label: 'Øvelser', to: '?del=ovelser' },
    { id: 'jam', label: 'Spill med band', to: '?del=jam' },
    { id: 'metronom', label: 'Metronom', to: '?del=metronom' },
];

/** Første øvelse uten stjerne, eller den første som ikke er i full fart. */
const pickNext = (best: Saved['best']) =>
    LESSONS.find((lesson) => starsAt(lesson, best[lesson.id]) === 0) ??
    LESSONS.find((lesson) => starsAt(lesson, best[lesson.id]) < 3) ??
    LESSONS[0];

interface WelcomeProps {
    saved: Saved;
    next: Lesson;
    covered: boolean;
    onSetup: () => void;
}

/** Toppen av siden: et sett som virker med en gang, og veien inn i neste øvelse. */
function Welcome({ saved, next, covered, onSetup }: WelcomeProps) {
    useStrokes((stroke) => {
        if (!covered) freeStroke(stroke, saved);
    });
    const stars = LESSONS.reduce((sum, one) => sum + starsAt(one, saved.best[one.id]), 0);
    return (
        <header className="grid items-center gap-x-8 gap-y-2 rounded-flate bg-band px-5 py-5 md:grid-cols-[1fr_1.05fr] lg:px-9">
            <div className="flex flex-col items-start gap-5">
                <PageTitle
                    text={
                        stars === 0
                            ? 'Fra ditt aller første slag til proff. Etter noen minutter spiller du med band.'
                            : `Du har ${stars} av ${LESSONS.length * 3} stjerner.`
                    }
                >
                    Trommeskolen
                </PageTitle>
                <div className="flex flex-wrap gap-2">
                    <Button
                        to={`?ov=${next.id}`}
                        variant="aksent"
                        icon={<Play className="size-5 fill-current" />}
                    >
                        {stars === 0 ? 'Start her' : `Neste: ${next.name}`}
                    </Button>
                    <Button variant="lys" onClick={onSetup} icon={<Settings2 className="size-5" />}>
                        Jeg har ekte trommer
                    </Button>
                </div>
            </div>
            <KitDrawing
                onStroke={(stroke) => freeStroke(stroke, saved)}
                showKeys={saved.source === 'tast'}
                className="mx-auto max-h-72 w-full"
            />
        </header>
    );
}

export default function TrommeskolePage() {
    usePageTitle('Trommeskolen');
    const [params] = useSearchParams();
    const { setHideHeader } = useLayout();
    const [saved, setSaved] = useState(loadSaved);
    const [setup, setSetup] = useState(false);
    const [unknown, setUnknown] = useState<number | null>(null);
    const lesson = findLesson(params.get('ov'));
    const tab = TABS.find(({ id }) => id === params.get('del'))?.id ?? 'ovelser';

    useEffect(() => store(saved), [saved]);
    useEffect(() => void prepare(), []);
    useEffect(() => {
        setHideHeader(lesson !== undefined);
        return () => setHideHeader(false);
    }, [lesson, setHideHeader]);

    const change = useCallback(
        (part: Partial<Saved>) => setSaved((old) => ({ ...old, ...part })),
        []
    );
    const stroke = (next: Stroke) => sendStroke(next);
    useDrumKeys({ onStroke: stroke });
    const input = useDrumDevice({
        source: saved.source,
        sensitivity: saved.sensitivity,
        map: saved.midiMap,
        onStroke: stroke,
        onUnknown: (note) => {
            setUnknown(note);
            setSetup(true);
        },
    });

    const passed = (done: Lesson, bpm: number, summary: Summary) => {
        setSaved((old) => ({
            ...old,
            best: { ...old.best, [done.id]: Math.max(old.best[done.id] ?? 0, bpm) },
        }));
        useProgressStore.getState().recordActivity({
            kind: 'practice-game',
            activityId: `musikk/trommeskolen/${done.id}`,
            subjectId: 'musikk',
            title: `Trommeskolen: ${done.name}`,
            score: summary.score / 100,
        });
    };

    const next = pickNext(saved.best);
    return (
        <>
            {lesson ? (
                <Stage
                    key={lesson.id}
                    lesson={lesson}
                    saved={saved}
                    onSaved={change}
                    onPassed={passed}
                    onSetup={() => setSetup(true)}
                    covered={setup}
                    input={input}
                />
            ) : (
                <div className="flex flex-col gap-6 pb-12">
                    {tab === 'ovelser' && (
                        <Welcome
                            saved={saved}
                            next={next}
                            covered={setup}
                            onSetup={() => setSetup(true)}
                        />
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <Tabs label="Velg hva du vil gjøre" items={TABS} active={tab} replace />
                        <Button
                            variant="rolig"
                            size="liten"
                            onClick={() => setSetup(true)}
                            icon={<Settings2 className="size-5" />}
                        >
                            Oppsett
                        </Button>
                    </div>
                    {tab === 'ovelser' && <Path best={saved.best} next={next} />}
                    {tab === 'jam' && <Jam saved={saved} covered={setup} />}
                    {tab === 'metronom' && <Metronome saved={saved} covered={setup} />}
                    <p className="text-under text-dempet">
                        El-piano: Greg Sullivan, CC BY 3.0. Trommer, bass og gitar: Karoryfer, D.
                        Smolken og FreePats.
                    </p>
                </div>
            )}
            {setup && (
                <Setup
                    saved={saved}
                    onSaved={change}
                    input={input}
                    unknown={unknown}
                    onKnown={() => setUnknown(null)}
                    onClose={() => {
                        setSetup(false);
                        setUnknown(null);
                    }}
                />
            )}
        </>
    );
}
