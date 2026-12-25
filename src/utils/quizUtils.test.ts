import { describe, expect, it } from 'vitest';
import type { ContentBlock, QuizQuestion } from '../types';
import { getLessonQuestions } from './quizUtils';

const q = (question: string): QuizQuestion => ({ question, options: ['a', 'b'], correctAnswer: 0 });
const quizBlock = (questions: unknown) =>
    ({ type: 'component', name: 'Quiz', props: { questions } }) as ContentBlock;

describe('getLessonQuestions', () => {
    it('finner spørsmål både på toppnivå og i Quiz-komponenter', () => {
        const found = getLessonQuestions({
            quiz: [q('øverst')],
            content: [{ type: 'text', content: 'x' }, quizBlock([q('i teksten')])],
        });
        expect(found.map((x) => x.question)).toEqual(['øverst', 'i teksten']);
    });

    it('hopper over ødelagte spørsmål og tåler at alt mangler', () => {
        expect(getLessonQuestions({})).toEqual([]);
        expect(
            getLessonQuestions({ content: [quizBlock(undefined), quizBlock([{ question: 'x' }])] })
        ).toEqual([]);
    });
});
