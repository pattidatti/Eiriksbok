import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import { DAILY_QUESTIONS } from '../../data/dailyQuestions';
import { useReviewStore } from '../../stores/useReviewStore';
import { todayLocal } from '../../utils/reviewScheduler';
import { Button } from '../ui/Button';
import { SplitBanner } from '../ui/SplitBanner';

const MS_PER_DAY = 86_400_000;

/** Blikkfanget på Øving: ett spørsmål om et bilde, og veien inn til dagens økt. */
export function DailyQuestion() {
    const today = todayLocal();
    const doneToday = useReviewStore((s) => s.hasSessionToday(today));
    const dueCount = useReviewStore((s) => s.dueCount(today));
    const [picked, setPicked] = useState<number | null>(null);

    const day = Math.floor(Date.parse(today) / MS_PER_DAY);
    const q = DAILY_QUESTIONS[day % DAILY_QUESTIONS.length];
    const solved = picked === q.correct;

    return (
        <SplitBanner label="Dagens spørsmål" image={q.image} alt={q.alt} height="hoy" imageFirst>
            <h2 className="mb-2.5 text-seksjon">{q.question}</h2>
            <ul className="flex w-full flex-col gap-2.5">
                {q.answers.map((answer, i) => {
                    const chosen = i === picked;
                    const right = chosen && solved;
                    return (
                        <li key={answer}>
                            <button
                                type="button"
                                onClick={() => setPicked(i)}
                                disabled={solved && !chosen}
                                aria-pressed={chosen}
                                className={`pressable flex min-h-12 w-full items-center justify-between gap-3 rounded-full border-2 px-5 py-2 text-left font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gul ${
                                    right
                                        ? 'border-himmel bg-himmel text-blekk'
                                        : chosen
                                          ? 'border-white bg-white text-blekk'
                                          : 'border-slate-400 enabled:hover:border-white disabled:opacity-60'
                                }`}
                            >
                                {answer}
                                {chosen &&
                                    (right ? (
                                        <Check aria-hidden size={20} strokeWidth={3} />
                                    ) : (
                                        <X aria-hidden size={20} strokeWidth={3} />
                                    ))}
                            </button>
                        </li>
                    );
                })}
            </ul>
            <p role="status" className="mt-1.5 empty:hidden">
                {picked !== null && !solved && 'Ikke helt. Prøv igjen!'}
                {solved && (
                    <>
                        Riktig! {q.explanation}{' '}
                        <Link to={q.article} className="font-bold text-white underline">
                            Les mer
                        </Link>
                    </>
                )}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                <Button to="/oving/dagens-okt" variant="gul">
                    {doneToday ? 'Ta en bonusrunde' : 'Start dagens økt'}
                </Button>
                {dueCount > 0 && !doneToday && (
                    <span className="text-under">
                        {dueCount === 1 ? '1 ting' : `${dueCount} ting`} å repetere
                    </span>
                )}
            </div>
        </SplitBanner>
    );
}
