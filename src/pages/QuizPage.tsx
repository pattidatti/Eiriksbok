import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Quiz } from '../components/Quiz';
import { PageSkeleton } from '../components/Skeleton';
import { Button } from '../components/ui/Button';
import { Choices, SelectField } from '../components/ui/Choices';
import { ToolPage } from '../components/ui/ToolPage';
import { useManifest } from '../hooks/useManifest';
import type { QuizQuestion } from '../types';
import { fetchLesson } from '../utils/contentLoader';
import { getLessonQuestions } from '../utils/quizUtils';

const ALL = 'all';
const QUIZ_LENGTH = 20;
// Vi henter artikler puljevis til det er nok spørsmål å trekke fra. Å hente alle
// artiklene i boka for 20 spørsmål ville tatt over 10 MB.
const BATCH = 20;
const ENOUGH = QUIZ_LENGTH * 3;

const shuffle = <T,>(items: T[]): T[] => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
};

interface LessonRef {
    subjectId: string;
    topicId: string;
    subTopicId?: string;
    lessonId: string;
}

const questionsFrom = async (ref: LessonRef): Promise<QuizQuestion[]> => {
    try {
        const lesson = await fetchLesson(ref.subjectId, ref.topicId, ref.lessonId, ref.subTopicId);
        if (!lesson) return [];
        const sourceUrl = `/${[ref.subjectId, ref.topicId, ref.subTopicId, ref.lessonId]
            .filter(Boolean)
            .join('/')}`;
        return getLessonQuestions(lesson).map((q) => ({
            ...q,
            sourceUrl,
            sourceTitle: lesson.title,
        }));
    } catch {
        return []; // Artikkelen mangler eller er ødelagt - hopp over
    }
};

export const QuizPage: React.FC = () => {
    const { data: manifest, isLoading: isManifestLoading } = useManifest();
    // Valgene bor i adressen, så en lenke rett til et fag eller emne virker.
    const [params, setParams] = useSearchParams();
    const [questions, setQuestions] = useState<QuizQuestion[] | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const topicParam = params.get('topic');
    const subjects = manifest?.subjects ?? [];
    const subject =
        subjects.find((s) => s.id === params.get('subject')) ??
        subjects.find((s) => s.topics.some((t) => t.id === topicParam));
    const topic = subject?.topics.find((t) => t.id === topicParam);

    const choose = (subjectId: string, topicId: string) => {
        setError(null);
        const next: Record<string, string> = {};
        if (subjectId !== ALL) next.subject = subjectId;
        if (topicId !== ALL) next.topic = topicId;
        setParams(next, { replace: true, preventScrollReset: true });
    };

    const lessonsInChoice = (): LessonRef[] => {
        const refs: LessonRef[] = [];
        for (const s of manifest?.subjects ?? []) {
            if (subject && s.id !== subject.id) continue;
            for (const t of s.topics) {
                if (topic && t.id !== topic.id) continue;
                const base = { subjectId: s.id, topicId: t.id };
                for (const l of t.lessons ?? []) refs.push({ ...base, lessonId: l.id });
                for (const sub of t.subTopics ?? []) {
                    for (const l of sub.lessons ?? []) {
                        if (l.id) refs.push({ ...base, subTopicId: sub.id, lessonId: l.id });
                    }
                }
            }
        }
        return refs;
    };

    const start = async () => {
        setIsLoading(true);
        setError(null);
        const queue = shuffle(lessonsInChoice());
        const pool: QuizQuestion[] = [];
        while (queue.length > 0 && pool.length < ENOUGH) {
            const found = await Promise.all(queue.splice(0, BATCH).map(questionsFrom));
            pool.push(...found.flat());
        }
        if (pool.length === 0) {
            setError('Her er det ingen spørsmål ennå. Velg et annet emne.');
        } else {
            setQuestions(shuffle(pool).slice(0, QUIZ_LENGTH));
        }
        setIsLoading(false);
    };

    if (isManifestLoading) return <PageSkeleton />;

    if (questions) {
        return (
            <div className="mx-auto flex max-w-3xl flex-col gap-5 pt-4 pb-18">
                <div>
                    <Button variant="rolig" size="liten" onClick={() => setQuestions(null)}>
                        Velg noe annet
                    </Button>
                </div>
                <h1 className="sr-only">Quiz</h1>
                <Quiz questions={questions} />
            </div>
        );
    }

    return (
        <ToolPage to="/oving/quiz" text="Velg fag og emne, eller bland alt sammen.">
            <Choices
                label="Velg fag"
                value={subject?.id ?? ALL}
                onChange={(id) => choose(id, ALL)}
                options={[
                    { id: ALL, label: 'Alle fag' },
                    ...subjects.map((s) => ({ id: s.id, label: s.title })),
                ]}
            />
            {subject && (
                <SelectField
                    label="Velg emne"
                    value={topic?.id ?? ALL}
                    onChange={(id) => choose(subject.id, id)}
                    options={[
                        { id: ALL, label: `Alt i ${subject.title}` },
                        ...subject.topics.map((t) => ({ id: t.id, label: t.title })),
                    ]}
                />
            )}
            {error && (
                <p role="alert" className="font-bold text-blekk">
                    {error}
                </p>
            )}
            <div>
                <Button onClick={start} disabled={isLoading}>
                    {isLoading ? 'Lager quiz ...' : 'Start quiz'}
                </Button>
            </div>
        </ToolPage>
    );
};
