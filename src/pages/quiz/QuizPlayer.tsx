import { useState, useEffect, useRef } from 'react';
import { Button } from '../../components/ui/Button';
import { ANSWER_COLORS, TRUE_FALSE_COLORS } from './answerTiles';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '../../lib/firebase';
import { ref, onValue, update, runTransaction, push, set, get } from 'firebase/database';
import {
    Trophy,
    CheckCircle,
    XCircle,
    Clock,
    Heart,
    ThumbsUp,
    Flame,
    Rocket,
    ArrowRight,
} from 'lucide-react';
import { useQuizAudio } from '../../hooks/useQuizAudio';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import type { QuizQuestion } from '../../types';
import { useProgressStore } from '../../features/progress/useProgressStore';
import type {
    BattleQuestion,
    PlayerAnswer,
    PublicQuestion,
    QuizRoundResult,
} from '../../types/quiz';

// Korrekthetssjekk delt mellom «anbefalt lesing»-rapporten og XP-registreringen
const isAnswerCorrect = (
    q: { correctAnswer?: unknown; options?: string[]; answer?: string | string[] },
    myAns: unknown
): boolean => {
    if (!myAns) return false;
    if (typeof q.correctAnswer === 'number') {
        return !!q.options && q.options[q.correctAnswer] === myAns;
    }
    if (q.answer) {
        if (Array.isArray(q.answer)) return JSON.stringify(myAns) === JSON.stringify(q.answer);
        return myAns === q.answer;
    }
    return false;
};

export function QuizPlayer() {
    const { pin } = useParams();
    const navigate = useNavigate();
    const { playSound } = useQuizAudio();

    // Local State
    const [status, setStatus] = useState<string>('LOBBY');
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(-1);
    const [showResult, setShowResult] = useState(false);
    const [myName, setMyName] = useState('');
    const [myScore, setMyScore] = useState(0);
    const [myStreak, setMyStreak] = useState(0);
    const [lastPoints, setLastPoints] = useState<number>(0);
    const [isVisitingMe, setIsVisitingMe] = useState(false);

    const [isLobbyLocked, setIsLobbyLocked] = useState(false);
    const [hasAnswered, setHasAnswered] = useState(false);
    const [selectedOption, setSelectedOption] = useState<string | string[] | null>(null);
    const [sortingOrder, setSortingOrder] = useState<string[]>([]);
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
    const [serverResult, setServerResult] = useState<QuizRoundResult | null>(null);
    const [answerTime, setAnswerTime] = useState<number>(0);
    const [scoreProcessed, setScoreProcessed] = useState(false);

    // Lobby Juice
    const [localEmojis, setLocalEmojis] = useState<
        { id: number; emoji: string; x: number; y: number }[]
    >([]);
    const [bgHue, setBgHue] = useState(0);

    const [questionStartTime, setQuestionStartTime] = useState<number>(0);

    const [allQuestions, setAllQuestions] = useState<PublicQuestion[]>([]);
    const [privateQuestions, setPrivateQuestions] = useState<BattleQuestion[]>([]);
    const [myAnswers, setMyAnswers] = useState<Record<string, PlayerAnswer>>({}); // To store answer history from DB

    useEffect(() => {
        const playerId = sessionStorage.getItem('quiz_player_id');
        if (!playerId || !pin) {
            navigate('/quiz-battle');
            return;
        }

        // Listen to Room Status
        const roomRef = ref(db, `rooms/${pin}`);
        const unsubscribe = onValue(roomRef, (snapshot) => {
            const data = snapshot.val();
            if (!data) {
                navigate('/quiz-battle');
                return;
            }

            setStatus(data.status);
            setCurrentQuestionIndex(data.currentQuestion);
            setShowResult(data.showResult);
            if (data.questions) setAllQuestions(data.questions);
            if (data.questionStartTime) setQuestionStartTime(data.questionStartTime);
            if (data.currentResult) setServerResult(data.currentResult);
            else setServerResult(null);

            // Get my own data
            const myData = data.players?.[playerId];
            if (myData) {
                setMyName(myData.name);
                setMyScore(myData.score);
                setMyStreak(myData.streak || 0);
                if (myData.answers) {
                    setMyAnswers(myData.answers);
                }

                // Restore Answer State if exists
                if (
                    data.currentQuestion !== -1 &&
                    myData.answers &&
                    myData.answers[data.currentQuestion]
                ) {
                    const savedAnswer = myData.answers[data.currentQuestion];
                    if (savedAnswer && !hasAnswered) {
                        setSelectedOption(savedAnswer);
                        setHasAnswered(true);
                        // Restore time if available
                        if (myData.answerTimes && myData.answerTimes[data.currentQuestion]) {
                            setAnswerTime(myData.answerTimes[data.currentQuestion]);
                        }
                    }
                }
            }
        });

        // Balloon Journey Listener
        const visitRef = ref(db, `rooms/${pin}/lobby/visitingPlayerId`);
        const unsubscribeVisit = onValue(visitRef, (snapshot) => {
            const visitingId = snapshot.val();
            const myId = sessionStorage.getItem('quiz_player_id');
            if (visitingId && visitingId === myId) {
                setIsVisitingMe(true);
                playSound('whoosh');
                setTimeout(() => setIsVisitingMe(false), 2000);
            }
        });

        // Lobby Lock Listener
        const lockRef = ref(db, `rooms/${pin}/lobby/isLocked`);
        const unsubscribeLock = onValue(lockRef, (snapshot) => {
            setIsLobbyLocked(snapshot.val() || false);
        });

        return () => {
            unsubscribe();
            unsubscribeVisit();
            unsubscribeLock();
        };
    }, [pin, navigate, playSound, hasAnswered]);

    // Fetch Private Questions on Finish for Report
    const [reportReady, setReportReady] = useState(false);
    useEffect(() => {
        if (status === 'FINISHED' && pin) {
            get(ref(db, `quiz-data/${pin}/questions`))
                .then((snap) => {
                    if (snap.exists()) {
                        setPrivateQuestions(snap.val());
                    }
                })
                .finally(() => setReportReady(true));
        }
    }, [status, pin]);

    // «Min læring»: registrer runden én gang når spillet er ferdig, med
    // andel riktige som score der fasiten finnes
    const progressRecorded = useRef(false);
    useEffect(() => {
        if (status !== 'FINISHED' || !reportReady || !pin || progressRecorded.current) return;
        progressRecorded.current = true;
        const total = privateQuestions.length;
        const correct = privateQuestions.filter((q, i) => isAnswerCorrect(q, myAnswers[i])).length;
        useProgressStore.getState().recordActivity({
            kind: 'quiz-completed',
            activityId: `quiz-battle/${pin}`,
            title: 'Quiz Battle',
            score: total > 0 ? correct / total : undefined,
        });
    }, [status, reportReady, pin, privateQuestions, myAnswers]);

    // Handle Question Change
    useEffect(() => {
        setHasAnswered(false);
        setSelectedOption(null);
        setSortingOrder([]);
        setIsCorrect(null);
        setServerResult(null);
        setScoreProcessed(false);
        setAnswerTime(0);
    }, [currentQuestionIndex]);

    // Handle Result Reveal & Score Calculation
    useEffect(() => {
        // If we haven't answered, we can't be correct.
        if (!showResult || !serverResult || scoreProcessed) return;

        // If we didn't answer, we don't calculate score, just mark processed
        if (!hasAnswered || !selectedOption) {
            setScoreProcessed(true);
            setIsCorrect(false); // Or null? treating as wrong for now.
            setMyStreak(0);
            return;
        }

        setScoreProcessed(true);

        // Check Correctness
        let isAnswerCorrect = false;
        if (typeof serverResult.correctAnswer === 'number') {
            // If answer is index, we need to map to our options.
            // NOTE: QuizHost shuffles options. Ensure indices match.
            // Assuming allQuestions[currentQuestionIndex] has the SAME shuffled order as Host
            // which it should if sync worked.
            const q = allQuestions[currentQuestionIndex];
            if (q && q.options) {
                const correctOptionText = q.options[serverResult.correctAnswer];
                isAnswerCorrect = selectedOption === correctOptionText;
            }
        } else if (serverResult.answer) {
            if (Array.isArray(serverResult.answer)) {
                // Sorting Check (Arrays must match exactly)
                isAnswerCorrect =
                    JSON.stringify(selectedOption) === JSON.stringify(serverResult.answer);
            } else {
                isAnswerCorrect = selectedOption === serverResult.answer;
            }
        }

        setIsCorrect(isAnswerCorrect);

        if (isAnswerCorrect) {
            playSound('correct');
            // Speed Calculation
            const now = answerTime; // Use stored answer time
            const elapsed = now - questionStartTime;
            const duration = 30000; // 30s
            const timeLeft = Math.max(0, duration - elapsed);

            const speedRatio = timeLeft / duration;
            // Base score: Linear from 30 (instant) down to 1 (last second)
            const baseScore = 1 + Math.round(29 * speedRatio);

            // Streak Calculation
            const newStreak = myStreak + 1;
            let multiplier = 1 + (newStreak > 1 ? (newStreak - 1) * 0.1 : 0);
            if (multiplier > 2) multiplier = 2; // Cap at 2x

            // Final score with multiplier
            const points = Math.floor(baseScore * multiplier);

            const newScore = myScore + points;

            setLastPoints(points);

            // Update Firebase
            const playerId = sessionStorage.getItem('quiz_player_id');
            if (playerId && pin) {
                update(ref(db, `rooms/${pin}/players/${playerId}`), {
                    score: newScore,
                    streak: newStreak,
                });
            }

            // Optimistic update
            setMyScore(newScore);
            setMyStreak(newStreak);
        } else {
            playSound('wrong');
            // Reset Streak
            const playerId = sessionStorage.getItem('quiz_player_id');
            if (playerId && pin) {
                update(ref(db, `rooms/${pin}/players/${playerId}`), { streak: 0 });
            }
            setMyStreak(0);
        }
    }, [
        showResult,
        hasAnswered,
        serverResult,
        scoreProcessed,
        allQuestions,
        currentQuestionIndex,
        selectedOption,
        answerTime,
        questionStartTime,
        myScore,
        myStreak,
        pin,
        playSound,
    ]);

    const submitAnswer = async (option: string | string[]) => {
        if (hasAnswered || showResult) return;

        const playerId = sessionStorage.getItem('quiz_player_id');
        if (!playerId) return;

        // eslint-disable-next-line react-hooks/purity -- event handler, not render path
        const now = Date.now();
        setAnswerTime(now);
        setSelectedOption(option);
        setHasAnswered(true);
        playSound('click');

        const updates: Record<string, unknown> = {};
        updates[`rooms/${pin}/players/${playerId}/answers/${currentQuestionIndex}`] = option;
        updates[`rooms/${pin}/players/${playerId}/answerTimes/${currentQuestionIndex}`] = now;
        updates[`rooms/${pin}/players/${playerId}/lastAnswer`] = option;

        await update(ref(db), updates);
    };

    // --- RENDER ---

    if (status === 'LOBBY' || currentQuestionIndex === -1) {
        return (
            <div
                className="flex min-h-[calc(100dvh-9rem)] flex-col items-center justify-start overflow-hidden rounded-flate p-6 pt-10 text-center transition-colors duration-300"
                style={{ backgroundColor: `hsl(${220 + bgHue}, 90%, 95%)` }}
            >
                {/* Local Floating Emojis */}
                <AnimatePresence>
                    {localEmojis.map((emoji) => (
                        <motion.div
                            key={emoji.id}
                            initial={{ x: emoji.x, y: emoji.y, opacity: 1, scale: 0.5 }}
                            animate={{ y: -100, opacity: 0, scale: 1.5 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 1 }}
                            className="fixed text-4xl pointer-events-none z-50"
                        >
                            {emoji.emoji}
                        </motion.div>
                    ))}
                </AnimatePresence>

                <div className="mb-5">
                    <Clock className="h-16 w-16 text-aksent" />
                </div>
                <h1 className="mb-3 text-tittel text-blekk">Du er inne!</h1>
                <p className="mx-auto mb-7 max-w-md text-xl text-dempet">
                    Læreren starter snart spillet.
                </p>

                <div className="mb-8 w-full max-w-sm rounded-flate bg-side p-5">
                    <div className="text-dempet">Du heter</div>
                    <div className="text-dor break-words text-blekk">{myName}</div>
                </div>

                <div className="mb-6 text-dempet">Kode {pin}</div>

                {/* Minigame Controls */}
                <div className="w-full max-w-sm">
                    <button
                        disabled={isLobbyLocked}
                        onClick={() => {
                            if (isLobbyLocked) return;
                            const lobbyRef = ref(db, `rooms/${pin}/lobby/balloonSize`);
                            runTransaction(lobbyRef, (current) => (current || 0) + 5);
                            playSound('click');
                        }}
                        className={`focus-ring mb-5 flex w-full items-center justify-center gap-4 rounded-flate py-5 text-2xl font-bold text-white transition-transform ${isLobbyLocked ? 'cursor-not-allowed bg-dempet opacity-60' : 'bg-red-600 active:scale-95'}`}
                    >
                        <span className="text-4xl">🎈</span>{' '}
                        {isLobbyLocked ? 'Venter...' : 'Pump ballongen!'}
                    </button>

                    <div className="grid grid-cols-4 gap-4">
                        {[
                            { emoji: '👍', icon: ThumbsUp, color: 'text-blue-500 bg-blue-50' },
                            { emoji: '❤️', icon: Heart, color: 'text-red-500 bg-red-50' },
                            { emoji: '🔥', icon: Flame, color: 'text-orange-500 bg-orange-50' },
                            { emoji: '🚀', icon: Rocket, color: 'text-purple-500 bg-purple-50' },
                        ].map((item, i) => (
                            <motion.button
                                key={i}
                                whileTap={{ scale: 0.8 }}
                                onClick={() => {
                                    const reactionRef = ref(db, `rooms/${pin}/reactions`);
                                    const newRef = push(reactionRef);
                                    set(newRef, { emoji: item.emoji, timestamp: Date.now() });

                                    // Local Juice
                                    setBgHue((prev) => (prev + 10) % 360);
                                    const id = Date.now() + Math.random();
                                    const btnRect = (
                                        document.activeElement as HTMLElement
                                    )?.getBoundingClientRect();
                                    const startX = btnRect
                                        ? btnRect.left + btnRect.width / 2
                                        : window.innerWidth / 2;
                                    const startY = btnRect ? btnRect.top : window.innerHeight / 2;

                                    setLocalEmojis((prev) => [
                                        ...prev,
                                        {
                                            id,
                                            emoji: item.emoji,
                                            x: startX - 20 + Math.random() * 40,
                                            y: startY,
                                        },
                                    ]);

                                    // Cleanup emoji after 1s
                                    setTimeout(() => {
                                        setLocalEmojis((prev) => prev.filter((e) => e.id !== id));
                                    }, 1000);

                                    // Also pump the balloon slightly if NOT locked
                                    if (!isLobbyLocked) {
                                        const lobbyRef = ref(db, `rooms/${pin}/lobby/balloonSize`);
                                        runTransaction(lobbyRef, (current) => (current || 0) + 1);
                                    }

                                    playSound('join');
                                }}
                                className={`${item.color} focus-ring flex items-center justify-center rounded-rad p-4`}
                            >
                                <item.icon className="w-8 h-8" />
                            </motion.button>
                        ))}
                    </div>
                </div>

                {/* Balloon Journey Overlay (Lobby) */}
                <AnimatePresence>
                    {isVisitingMe && (
                        <motion.div
                            initial={{ x: '-100vw', y: 0, scale: 0.5 }}
                            animate={{ x: '100vw', y: -200, scale: 1.5, rotate: 10 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 1.5, ease: 'easeInOut' }}
                            className="fixed top-1/2 left-0 z-[100] text-9xl pointer-events-none"
                        >
                            🎈
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        );
    }

    if (status === 'FINISHED') {
        const hasPrivateData = privateQuestions.length > 0;

        return (
            <div className="mx-auto flex max-w-xl flex-col items-center gap-6 pt-6 pb-18 text-center">
                <Trophy className="h-16 w-16 text-amber-500" />
                <h1 className="text-tittel text-blekk">Spillet er ferdig</h1>

                <p className="text-xl text-dempet">
                    Du fikk{' '}
                    <span className="block text-8xl font-extrabold text-blekk tabular-nums">
                        {myScore}
                    </span>{' '}
                    poeng
                </p>

                {/* Study Recommendations */}
                {hasPrivateData && (
                    <div className="w-full rounded-flate bg-band p-5 text-left sm:p-6">
                        <h2 className="mb-2 text-kort text-blekk">Les mer om det du bommet på</h2>
                        <div className="divide-y divide-linje">
                            {(() => {
                                const wrongLinks: { link: string; title?: string }[] = [];
                                privateQuestions.forEach((q, i) => {
                                    const isCorrect = isAnswerCorrect(q, myAnswers[i]);

                                    if (!isCorrect) {
                                        if (
                                            q.sourceLessonId &&
                                            q.sourceSubjectId &&
                                            q.sourceTopicId
                                        ) {
                                            // Deduplicate
                                            const link = `/${q.sourceSubjectId}/${q.sourceTopicId}/${q.sourceSubTopicId ? `${q.sourceSubTopicId}/` : ''}${q.sourceLessonId}`;
                                            const title = q.sourceTitle;
                                            if (!wrongLinks.find((l) => l.link === link)) {
                                                wrongLinks.push({ link, title });
                                            }
                                        }
                                    }
                                });

                                if (wrongLinks.length === 0)
                                    return (
                                        <p className="font-bold">
                                            Du hadde alt riktig. Imponerende!
                                        </p>
                                    );

                                return wrongLinks.map((l, idx) => (
                                    <a
                                        key={idx}
                                        href={l.link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="focus-ring block rounded py-3 text-blekk no-underline hover:underline"
                                    >
                                        <div className="flex justify-between items-center">
                                            <span className="font-bold">{l.title}</span>
                                            <ArrowRight className="h-5 w-5 shrink-0" />
                                        </div>
                                    </a>
                                ));
                            })()}
                        </div>
                    </div>
                )}
                {!hasPrivateData && <p className="text-dempet">Henter svarene dine...</p>}

                <Button onClick={() => navigate('/quiz-battle')}>Spill igjen</Button>
            </div>
        );
    }

    // GAMEPLAY
    const currentQ: QuizQuestion = allQuestions[currentQuestionIndex];
    if (!currentQ)
        return <div className="py-24 text-center text-xl text-dempet">Henter spørsmålet...</div>;

    // Initial Sort Order Setup
    if (currentQ.type === 'sorting' && sortingOrder.length === 0 && !hasAnswered) {
        setSortingOrder([...currentQ.options]); // Start with shuffled options
    }

    if (showResult) {
        const currentMultiplier = Math.min(2, 1 + (myStreak > 1 ? (myStreak - 1) * 0.1 : 0));

        return (
            <AnimatePresence>
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`flex min-h-[calc(100dvh-9rem)] flex-col items-center justify-center rounded-flate p-6 text-center ${isCorrect ? 'bg-green-50' : 'bg-red-50'} transition-colors duration-500`}
                >
                    {isCorrect ? (
                        <>
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: 'spring' }}
                            >
                                <CheckCircle className="mb-6 h-28 w-28 text-green-700" />
                            </motion.div>
                            <h1 className="mb-3 text-tittel text-green-900">Riktig!</h1>
                            <p className="mb-2 text-4xl font-bold text-green-900">
                                +{lastPoints} poeng
                            </p>
                            {myStreak > 1 && (
                                <div className="text-2xl font-bold text-green-900">
                                    🔥 {myStreak} på rad! ({currentMultiplier.toFixed(1)}x)
                                </div>
                            )}
                        </>
                    ) : (
                        <>
                            <motion.div
                                initial={{ x: -50 }}
                                animate={{ x: 0 }}
                                transition={{ type: 'spring', stiffness: 500, damping: 10 }}
                            >
                                <XCircle className="mb-6 h-28 w-28 text-red-600" />
                            </motion.div>
                            <h1 className="mb-3 text-tittel text-red-900">
                                {hasAnswered ? 'Ikke riktig' : 'For sent!'}
                            </h1>
                            <p className="text-2xl text-red-900">
                                {hasAnswered
                                    ? 'Du får en ny sjanse på neste spørsmål.'
                                    : 'Du rakk ikke å svare.'}
                            </p>
                        </>
                    )}
                    <div className="mt-12 text-lg text-dempet">
                        Se på storskjermen for poengene.
                    </div>
                </motion.div>
            </AnimatePresence>
        );
    }

    return (
        <div className="relative flex min-h-[calc(100dvh-9rem)] flex-col gap-5 pb-6">
            {/* Header - Transparent & HUGE */}
            <div className="flex items-end justify-between border-b border-linje pb-3">
                <div className="flex flex-col">
                    <span className="text-dempet">Spørsmål</span>
                    <span className="text-tittel text-blekk tabular-nums">
                        {currentQuestionIndex + 1}
                    </span>
                </div>
                <div className="flex flex-col items-end">
                    <span className="text-dempet">Poeng</span>
                    <span className="text-tittel text-blekk tabular-nums">{myScore}</span>
                </div>
            </div>

            {/* Question Type Rendering */}
            {currentQ.type === 'sorting' ? (
                <div className="flex-1 flex flex-col items-center justify-center max-w-2xl mx-auto w-full">
                    <p className="mb-4 text-center text-lg font-bold text-blekk">
                        Dra kortene i riktig rekkefølge
                    </p>

                    <Reorder.Group
                        axis="y"
                        values={sortingOrder}
                        onReorder={setSortingOrder}
                        className="w-full space-y-3"
                    >
                        {sortingOrder.map((item) => (
                            <Reorder.Item key={item} value={item}>
                                <div className="flex touch-none items-center gap-4 rounded-rad border-2 border-linje bg-side p-5 transition-transform active:scale-105">
                                    <div className="text-dempet">☰</div>
                                    <span className="text-xl font-bold text-blekk">{item}</span>
                                </div>
                            </Reorder.Item>
                        ))}
                    </Reorder.Group>

                    {!hasAnswered && (
                        <Button className="mt-6 w-full" onClick={() => submitAnswer(sortingOrder)}>
                            Send svaret
                        </Button>
                    )}
                </div>
            ) : currentQ.type === 'boolean' ? (
                <div className="flex-1 content-center grid grid-cols-2 gap-4">
                    {['Sant', 'Usant'].map((opt) => (
                        <button
                            key={opt}
                            onClick={() => submitAnswer(opt)}
                            disabled={hasAnswered}
                            className={`
                                focus-ring flex h-56 items-center justify-center rounded-flate text-4xl font-extrabold transition-all
                                ${TRUE_FALSE_COLORS[opt]}
                                ${hasAnswered && selectedOption !== opt ? 'scale-95 opacity-30 grayscale' : ''}
                                ${hasAnswered && selectedOption === opt ? 'z-10 ring-6 ring-blekk ring-offset-4' : 'active:scale-95'}
                            `}
                        >
                            {opt}
                        </button>
                    ))}
                </div>
            ) : (
                // STANDARD MULTIPLE CHOICE
                <div className="flex-1 content-center grid grid-cols-2 gap-4">
                    {currentQ.options.map((opt: string, i: number) => {
                        return (
                            <button
                                key={i}
                                onClick={() => submitAnswer(opt)}
                                disabled={hasAnswered}
                                className={`
                                    focus-ring flex h-44 items-center justify-center rounded-flate p-4 text-xl leading-tight font-bold transition-all md:text-3xl
                                    ${ANSWER_COLORS[i % 4]}
                                    ${hasAnswered && selectedOption !== opt ? 'scale-95 opacity-30 grayscale' : ''}
                                    ${hasAnswered && selectedOption === opt ? 'z-10 ring-6 ring-blekk ring-offset-4' : 'active:scale-95'}
                                `}
                            >
                                <span className="line-clamp-5">{opt}</span>
                            </button>
                        );
                    })}
                </div>
            )}

            {hasAnswered && (
                <div
                    role="status"
                    className="absolute inset-0 z-20 flex items-center justify-center"
                >
                    <div className="rounded-flate bg-blekk px-9 py-7 text-center text-3xl font-extrabold text-white">
                        Svaret er sendt!
                        <p className="mt-2 text-lg font-medium">Følg med på storskjermen.</p>
                    </div>
                </div>
            )}

            {/* Balloon Journey Overlay */}
            <AnimatePresence>
                {isVisitingMe && (
                    <motion.div
                        initial={{ x: '-100vw', y: 0, scale: 0.5 }}
                        animate={{ x: '100vw', y: -200, scale: 1.5, rotate: 10 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1.5, ease: 'easeInOut' }}
                        className="fixed top-1/2 left-0 z-[100] text-9xl pointer-events-none"
                    >
                        🎈
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
