import type { LevelProgress } from './rhythmTypes';
import { LEVELS } from './rhythmGenerator';

// v2: den gamle kalibreringen målte også en feil på 0,1 sekund i klokka, og kan ikke brukes videre.
const KEY_DELAY = 'rhythmTapper.lydforsinkelse.v2';
const KEY_PROGRESS = 'rhythmTapper.progress';

/** Ekstra forsinkelse på elevens utstyr (trådløse hodetelefoner), i millisekunder. */
export function loadDelay(): number {
    try {
        const value = Number(localStorage.getItem(KEY_DELAY));
        return Number.isFinite(value) ? value : 0;
    } catch {
        return 0;
    }
}

export function saveDelay(ms: number): void {
    try {
        localStorage.setItem(KEY_DELAY, String(Math.round(ms)));
    } catch {
        // Uten lagring gjelder den bare til siden lukkes.
    }
}

export function loadProgress(): Record<number, LevelProgress> {
    const progress: Record<number, LevelProgress> = {};
    LEVELS.forEach(({ id }) => {
        progress[id] = { level: id, bestScore: 0, attempts: 0 };
    });
    try {
        return { ...progress, ...JSON.parse(localStorage.getItem(KEY_PROGRESS) ?? '{}') };
    } catch {
        return progress;
    }
}

export function recordAttempt(level: number, score: number): Record<number, LevelProgress> {
    const progress = loadProgress();
    const current = progress[level];
    progress[level] = {
        ...current,
        attempts: current.attempts + 1,
        bestScore: Math.max(current.bestScore, score),
    };
    try {
        localStorage.setItem(KEY_PROGRESS, JSON.stringify(progress));
    } catch {
        // Uten lagring vises stjernene bare til siden lukkes.
    }
    return progress;
}
