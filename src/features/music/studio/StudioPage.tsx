import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { Button } from '../../../components/ui/Button';
import { ToolPage } from '../../../components/ui/ToolPage';
import { useLayout } from '../../../context/LayoutContext';
import {
    deleteProject,
    listProjects,
    loadProject,
    loadSounds,
    openProjectFile,
    releaseSounds,
    saveProject,
} from './audioBank';
import { loadPiano } from './instruments';
import type { Project } from './model';
import { layoutNow } from './screen';
import { songFrom, START } from './shareLink';
import { StartScreen } from './StartScreen';
import { openProject, saveNow, set, useStudio } from './store';

/* Startsiden vises først. Resten hentes med en gang, så det er klart når eleven velger. */
const coming = import('./Studio');
const Studio = lazy(() => coming.then(({ Studio }) => ({ default: Studio })));

const OPENING = <p className="py-20 text-center text-lg text-dempet">Åpner prosjektet ...</p>;

const roomy = () => ['bred', 'fold'].includes(layoutNow());

export default function StudioPage() {
    const [params, setParams] = useSearchParams();
    const wanted = params.get('prosjekt');
    const project = useStudio((s) => s.project);
    const [projects, setProjects] = useState<Project[]>([]);
    const [problem, setProblem] = useState('');
    const [gift, setGift] = useState<Project | null>(null);
    const { setHideHeader } = useLayout();
    const open = wanted !== null && project?.id === wanted;

    const refresh = useCallback(
        () =>
            listProjects().then(setProjects, () =>
                setProblem('Nettleseren lar ikke Studio lagre. Er du i et privat vindu?')
            ),
        []
    );

    useEffect(() => {
        void loadPiano();
    }, []);

    // En startlåt fra en lærer ligger i selve lenka.
    const { hash } = useLocation();
    useEffect(() => {
        if (!hash.startsWith(START)) return;
        let current = true;
        void songFrom(hash).then((song) => {
            if (!current) return;
            if (song) setGift(song);
            else setProblem('Lenka til låta er ødelagt. Be om å få den tilsendt på nytt.');
        });
        return () => {
            current = false;
        };
    }, [hash]);

    useEffect(() => {
        if (!wanted) {
            // Tilbake til oversikten: Studio lagrer selv, så ryddes opptak som ikke brukes.
            const { project: last } = useStudio.getState();
            if (last) {
                set({ project: null });
                void saveProject(last)
                    .then(() => releaseSounds(last))
                    .catch(() => undefined)
                    .then(refresh);
            } else void refresh();
            return;
        }
        if (useStudio.getState().project?.id === wanted) return;
        let current = true;
        void loadProject(wanted)
            .catch(() => null)
            .then(async (found) => {
                if (found) await loadSounds(found).catch(() => undefined);
                if (!current) return;
                if (found) openProject(found);
                else setParams({}, { replace: true });
            });
        return () => {
            current = false;
        };
    }, [wanted, refresh, setParams]);

    useEffect(() => {
        setHideHeader(open);
        return () => setHideHeader(false);
    }, [open, setHideHeader]);
    useEffect(
        () => () => {
            void saveNow();
            set({ project: null });
        },
        []
    );

    const start = async (fresh: Project, building = false) => {
        setProblem('');
        await saveProject(fresh).catch(() =>
            setProblem('Prosjektet kan ikke lagres på denne maskinen.')
        );
        await loadSounds(fresh).catch(() => undefined);
        openProject(fresh);
        // På mobil skal eleven se låta først. Klossene åpnes fra rutene.
        setGift(null);
        if (building) set({ scene: 3, browser: false, panel: roomy() ? 'klosser' : null });
        setParams({ prosjekt: fresh.id });
    };

    if (open && project)
        return (
            <Suspense fallback={OPENING}>
                <Studio key={project.id} project={project} onClose={() => setParams({})} />
            </Suspense>
        );
    if (wanted) return OPENING;

    return (
        <ToolPage
            to="/musikk/studio"
            text="Lag musikk med hundrevis av lyder og beats, effekter og din egen stemme."
        >
            {problem && (
                <p role="alert" className="rounded-rad bg-rose-100 px-5 py-3 text-lg text-blekk">
                    {problem}
                </p>
            )}
            {gift && (
                <section
                    aria-label="Startlåt"
                    className="flex flex-col items-start gap-3 rounded-flate bg-himmel p-5 sm:p-6"
                >
                    <h2 className="text-seksjon">
                        Du har fått en låt: {gift.title || 'Uten navn'}
                    </h2>
                    {gift.task && (
                        <p className="max-w-2xl text-lg whitespace-pre-line">{gift.task}</p>
                    )}
                    <Button onClick={() => void start(gift)}>Start med denne låta</Button>
                    <p className="text-under">
                        Du får din egen kopi. Den lagres på denne maskinen.
                    </p>
                </section>
            )}
            <StartScreen
                onMission={(mission) =>
                    void start(mission.start()).then(() =>
                        set((s) => ({
                            mission: s.project && { id: mission.id, before: s.project },
                        }))
                    )
                }
                projects={projects}
                onStart={(fresh, building) => void start(fresh, building)}
                onOpen={({ id }) => setParams({ prosjekt: id })}
                onFile={(file) =>
                    void openProjectFile(file).then((found) =>
                        found
                            ? start(found)
                            : setProblem('Fila kan ikke åpnes. Den må være lastet ned fra Studio.')
                    )
                }
                onDelete={(old) => {
                    if (!window.confirm(`Slette «${old.title || 'Uten navn'}» og alle opptakene?`))
                        return;
                    void deleteProject(old).then(refresh);
                }}
            />
        </ToolPage>
    );
}
