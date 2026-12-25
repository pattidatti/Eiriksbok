import { learningPathsData } from '../../data/learningPathsHelper';
import { useLearningPathProfile } from '../../stores/useLearningPathProfile';
import type { LearningPathMetadata } from '../../types/LearningPath';

export interface ActivePath {
    path: LearningPathMetadata;
    /** «Steg 4 av 12» */
    stepText: string;
}

/** Læringsstien eleven sist var inne på og ikke er ferdig med. */
export function useActivePath(): ActivePath | null {
    const paths = useLearningPathProfile((s) => s.paths);
    const latest = Object.values(paths)
        .filter((p) => p.finishedAt === null)
        .sort((a, b) => b.lastVisitedAt - a.lastVisitedAt);
    for (const progress of latest) {
        const path = learningPathsData.paths.find((p) => p.id === progress.pathId);
        if (!path) continue;
        const step = Math.min(progress.completedStepIds.length + 1, path.steps);
        return { path, stepText: `Steg ${step} av ${path.steps}` };
    }
    return null;
}
