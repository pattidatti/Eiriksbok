import type { ModeId } from './exercises';

const KEY = 'gehortrening.v2';

export interface Saved {
    /** Flest riktige i en runde, per øvelse og nivå: «interval/1». */
    best: Record<string, number>;
    /** Riktige og forsøk per svar: «interval/7». */
    answers: Record<string, { correct: number; total: number }>;
}

export const levelKey = (mode: ModeId, level: number) => `${mode}/${level}`;
export const answerKey = (mode: ModeId, option: string) => `${mode}/${option}`;

export function loadSaved(): Saved {
    try {
        const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Saved>;
        return { best: saved.best ?? {}, answers: saved.answers ?? {} };
    } catch {
        return { best: {}, answers: {} };
    }
}

export function store(saved: Saved): void {
    try {
        localStorage.setItem(KEY, JSON.stringify(saved));
    } catch {
        // Uten lagring huskes stjernene bare til siden lukkes.
    }
}
