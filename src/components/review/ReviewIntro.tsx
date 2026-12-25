import React from 'react';
import { Check } from 'lucide-react';
import { Button } from '../ui/Button';
import { Stats } from '../ui/Stats';
import { ToolHeader } from '../ui/ToolPage';
import type { DailyGamePick, SessionExercise } from '../../types/review';

interface ReviewIntroProps {
    streak: number;
    dueCount: number;
    doneToday: boolean;
    ready: boolean;
    onStart: () => void;
    // Deterministisk forhåndsvisning av dagens økt («dagens meny»)
    preview?: SessionExercise[];
    game?: DailyGamePick | null;
}

export const ReviewIntro: React.FC<ReviewIntroProps> = ({
    streak,
    dueCount,
    doneToday,
    ready,
    onStart,
    preview = [],
    game = null,
}) => {
    const conceptCount = preview.filter((e) => e.item.type === 'concept').length;
    const timelineCount = preview.filter((e) => e.item.type === 'timeline').length;
    const quizCount = preview.filter((e) => e.item.type === 'quiz').length;
    const gameMinutes = game?.estimatedSeconds
        ? Math.max(1, Math.round(game.estimatedSeconds / 60))
        : 2;
    const totalMinutes = game && !doneToday ? 5 + gameMinutes : 5;
    const menu = [
        conceptCount > 0 && `${conceptCount} begreper`,
        timelineCount > 0 && `${timelineCount} årstall`,
        quizCount > 0 && `${quizCount} quizspørsmål`,
        game && !doneToday && `spillet ${game.title}`,
    ].filter(Boolean);
    const image = preview.find((e) => e.imageSrc)?.imageSrc;

    return (
        <div className="flex flex-col gap-8">
            <ToolHeader
                title="Dagens økt"
                text="Hjernen glemmer det du ikke bruker. Her får du igjen det du har lært, akkurat når du trenger det."
                image={image ?? '/images/oving/flashcards.webp'}
            />
            <Stats
                items={[
                    { value: streak, label: streak === 1 ? 'dag på rad' : 'dager på rad' },
                    { value: dueCount, label: 'klare for deg' },
                    { value: `${totalMinutes} min`, label: 'tar det omtrent' },
                ]}
            />
            {ready && menu.length > 0 && (
                <p className="text-lg text-blekk">
                    <strong>I dag:</strong> {menu.join(', ')}.
                </p>
            )}
            {doneToday && (
                <p className="flex items-center gap-2 font-bold text-blekk">
                    <Check aria-hidden className="h-5 w-5" />
                    Du har gjort dagens økt. Bra jobbet!
                </p>
            )}
            <div>
                <Button onClick={onStart} disabled={!ready}>
                    {!ready ? 'Laster inn ...' : doneToday ? 'Ta en runde til' : 'Start økta'}
                </Button>
            </div>
        </div>
    );
};
