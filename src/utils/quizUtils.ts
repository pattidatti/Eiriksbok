import type { QuizQuestion } from '../types';

// Innholds-JSON peker ut riktig svar på flere måter: correctAnswer, correctIndex eller
// correct (vanligvis indeks), eller answer (vanligvis teksten, noen ganger indeksen).
// Alle quiz-konsumenter skal gå gjennom denne, ellers markeres alt som feil
// i artikler som bruker en annen variant enn komponenten forventer.
export const getQuizCorrectAnswer = (q: QuizQuestion): string => {
    const { correct } = q as { correct?: unknown };
    const verdier: unknown[] = [q.correctAnswer, q.correctIndex, correct, q.answer];
    const index = verdier.find((v): v is number => typeof v === 'number');
    if (index !== undefined && q.options[index] !== undefined) return q.options[index];
    return verdier.find((v): v is string => typeof v === 'string') ?? '';
};
