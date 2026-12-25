import { Button } from '../components/ui/Button';
import { PageTitle } from '../components/ui/Headings';
import { PictureLine } from '../components/ui/PictureRow';
import { SplitBanner } from '../components/ui/SplitBanner';
import { learningPathsData } from '../data/learningPathsHelper';
import { useActivePath } from '../features/progress/useActivePath';
import { usePageTitle } from '../hooks/usePageTitle';
import { useLearningPathProfile } from '../stores/useLearningPathProfile';
import type { LearningPathMetadata } from '../types/LearningPath';
import { getSubjectColor } from '../utils/subjectColors';

// Fagene med flest stier først, så de to kolonnene blir omtrent like lange.
const bySubject = Object.values(
    learningPathsData.paths.reduce<Record<string, LearningPathMetadata[]>>((groups, path) => {
        (groups[path.subjectId] ??= []).push(path);
        return groups;
    }, {})
).sort((a, b) => b.length - a.length);

export function LearningPathsHub() {
    usePageTitle('Læringsstier');
    const active = useActivePath();
    const progress = useLearningPathProfile((s) => s.paths);

    const infoFor = ({ id, steps }: LearningPathMetadata) => {
        const mine = progress[id];
        if (mine?.finishedAt) return 'Ferdig';
        const done = mine?.completedStepIds.length ?? 0;
        return done > 0 ? `${done} av ${steps} steg` : `${steps} steg`;
    };

    return (
        <div className="flex flex-col gap-8 pt-4 pb-18 lg:gap-9 lg:pt-6">
            <PageTitle>Læringsstier</PageTitle>
            {active && (
                <SplitBanner label="Fortsett der du slapp" image={active.path.image}>
                    <h2 className="text-seksjon">Fortsett med {active.path.shortTitle}</h2>
                    <p>{active.stepText}</p>
                    <Button to={active.path.path} variant="gul" className="mt-3">
                        Fortsett
                    </Button>
                </SplitBanner>
            )}
            <div className="grid gap-x-8 gap-y-10 lg:grid-cols-2">
                {bySubject.map((paths) => {
                    const color = getSubjectColor(paths[0].subjectId);
                    return (
                        <section key={paths[0].subjectId}>
                            <h2
                                className={`${color.bg} ${color.onBg} mb-2.5 rounded-rad px-5 py-3 text-xl font-extrabold tracking-normal`}
                            >
                                {paths[0].subjectName}
                            </h2>
                            <ul>
                                {paths.map((path) => (
                                    <li key={path.id}>
                                        <PictureLine
                                            to={path.path}
                                            title={path.shortTitle}
                                            info={infoFor(path)}
                                            image={path.image}
                                        />
                                    </li>
                                ))}
                            </ul>
                        </section>
                    );
                })}
            </div>
        </div>
    );
}
