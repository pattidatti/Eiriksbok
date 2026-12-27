export type NoteValue = '2n' | '4n' | '4n.' | '8n';
export type RestValue = '4r' | '8r';

export type RhythmEvent =
    | { kind: 'note'; value: NoteValue; beat: number }
    | { kind: 'rest'; value: RestValue; beat: number };

/** To takter i 4/4. Tempoet hører ikke til rytmen, så den samme kan øves saktere. */
export interface RhythmPattern {
    id: string;
    level: number;
    events: RhythmEvent[];
}

export const BEATS_PER_BAR = 4;
export const PATTERN_BEATS = 8;

export type Rating = 'perfect' | 'good' | 'off' | 'miss';

export interface Tap {
    /** Hvor trykket kom, i slag fra starten av rytmen. */
    beat: number;
    /** Tonen trykket ble regnet til. null = et trykk for mye. */
    note: number | null;
    /** Minus er for tidlig, pluss er for sent. */
    deviationMs: number;
    rating: Rating;
}

export interface PhraseResult {
    /** 0-100 */
    score: number;
    stars: number;
    ratings: Rating[];
    extraTaps: number;
    /** Midterste avvik blant treffene, med fortegn. */
    medianMs: number;
    /** Hvor mye treffene spriker rundt det midterste. */
    spreadMs: number;
}

export interface LevelProgress {
    level: number;
    bestScore: number;
    attempts: number;
}

export const NOTE_BEATS: Record<NoteValue | RestValue, number> = {
    '2n': 2,
    '4n': 1,
    '4n.': 1.5,
    '8n': 0.5,
    '4r': 1,
    '8r': 0.5,
};
