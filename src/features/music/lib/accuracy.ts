import type { PhraseResult, Rating, Tap } from './rhythmTypes';

/** Så langt unna slaget (i millisekunder) kan trykket være. */
export const WINDOWS = { perfect: 60, good: 120, off: 200 } as const;

const POINTS: Record<Rating, number> = { perfect: 100, good: 65, off: 20, miss: 0 };
const EXTRA_TAP_COST = 35;

export function rate(deviationMs: number): Rating {
    const abs = Math.abs(deviationMs);
    if (abs <= WINDOWS.perfect) return 'perfect';
    if (abs <= WINDOWS.good) return 'good';
    if (abs <= WINDOWS.off) return 'off';
    return 'miss';
}

/** Knytter ett trykk til den nærmeste tonen som ikke alt er tatt. */
export function judgeTap(
    beat: number,
    notes: number[],
    earlier: Tap[],
    secondsPerBeat: number
): Tap {
    const taken = new Set(earlier.map((tap) => tap.note));
    let note: number | null = null;
    let deviationMs = Infinity;
    notes.forEach((expected, i) => {
        if (taken.has(i)) return;
        const diff = (beat - expected) * secondsPerBeat * 1000;
        if (Math.abs(diff) < Math.abs(deviationMs)) {
            deviationMs = diff;
            note = i;
        }
    });
    const rating = rate(deviationMs);
    return rating === 'miss'
        ? { beat, note: null, deviationMs: 0, rating }
        : { beat, note, deviationMs, rating };
}

export function median(values: number[]): number {
    if (values.length === 0) return 0;
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function starsFor(score: number): number {
    if (score >= 90) return 3;
    if (score >= 75) return 2;
    return score >= 50 ? 1 : 0;
}

export function scorePhrase(notes: number[], taps: Tap[]): PhraseResult {
    const ratings = notes.map((_, i) => taps.find((tap) => tap.note === i)?.rating ?? 'miss');
    const extraTaps = taps.filter((tap) => tap.note === null).length;
    const points =
        ratings.reduce((sum, rating) => sum + POINTS[rating], 0) - extraTaps * EXTRA_TAP_COST;
    const score = Math.max(0, Math.round(points / Math.max(1, notes.length)));

    const deviations = taps.filter((tap) => tap.note !== null).map((tap) => tap.deviationMs);
    const medianMs = median(deviations);
    const spreadMs = median(deviations.map((d) => Math.abs(d - medianMs)));
    return { score, stars: starsFor(score), ratings, extraTaps, medianMs, spreadMs };
}
