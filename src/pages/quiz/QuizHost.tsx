import { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '../../lib/firebase';
import { ref, onValue, update, remove, set, onChildAdded } from 'firebase/database';
import { useManifest } from '../../hooks/useManifest';
import { fetchLesson } from '../../utils/contentLoader';
import { Button } from '../../components/ui/Button';
import { Choices, SelectField } from '../../components/ui/Choices';
import { PageTitle } from '../../components/ui/Headings';
import { ANSWER_COLORS, TRUE_FALSE_COLORS } from './answerTiles';
import { useQuizAudio } from '../../hooks/useQuizAudio';
import { signInAnonymously } from 'firebase/auth';
import { visVert } from '../../lib/adresse';
import { auth } from '../../lib/firebase';

import type {
    BattleQuestion,
    FloatingEmoji,
    LessonRef,
    QuizPlayerWithId,
    QuizRoom,
    QuizRoundResult,
} from '../../types/quiz';

export function QuizHost() {
    const { pin } = useParams();
    const navigate = useNavigate();
    const { data: manifest } = useManifest();
    const { playSound } = useQuizAudio();

    const [roomData, setRoomData] = useState<QuizRoom | null>(null);
    const [players, setPlayers] = useState<QuizPlayerWithId[]>([]);
    const [privateQuestions, setPrivateQuestions] = useState<BattleQuestion[]>([]); // Full questions with answers
    const [debugStatus, setDebugStatus] = useState<string>('');

    // Setup State
    const [isSetup, setIsSetup] = useState(true);
    const [selectedSubject, setSelectedSubject] = useState<string>('all');
    const [selectedTopic, setSelectedTopic] = useState<string>('all');
    const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);

    // Lobby State
    const [balloonSize, setBalloonSize] = useState(0);
    const [floatingEmojis, setFloatingEmojis] = useState<FloatingEmoji[]>([]);
    const [reactionCounts, setReactionCounts] = useState<Record<string, number>>({
        '👍': 0,
        '❤️': 0,
        '🔥': 0,
        '🚀': 0,
    });
    const [flyingBalloonStatus, setFlyingBalloonStatus] = useState<
        'IDLE' | 'FLYING_OUT' | 'VISITING' | 'RETURNING'
    >('IDLE');

    const [cooldownTimer, setCooldownTimer] = useState(0);

    // Timer- og lobby-effektene under kaller disse to. De lages på nytt ved hver
    // render, så en dep på dem ville startet nedtellingen på nytt hele tiden.
    // I stedet holder vi alltid den ferskeste utgaven i en ref og kaller derfra.
    const revealResultRef = useRef<() => void>(() => {});
    const startBalloonJourneyRef = useRef<() => void>(() => {});

    // Refs for stale closure fix
    const playersRef = useRef(players);
    useEffect(() => {
        playersRef.current = players;
    }, [players]);

    // Game State
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(-1);
    const [showResult, setShowResult] = useState(false); // Result of current question
    const [showLeaderboard, setShowLeaderboard] = useState(false);

    // Sync Room Data
    useEffect(() => {
        if (!pin) return;
        const roomRef = ref(db, `rooms/${pin}`);
        const privateRef = ref(db, `quiz-data/${pin}/questions`);

        // Reset balloon on load (if host refreshes)
        set(ref(db, `rooms/${pin}/lobby/balloonSize`), 0);

        // Lobby Minigame Listeners
        const reactionsRef = ref(db, `rooms/${pin}/reactions`);

        const unsubscribe = onValue(roomRef, (snapshot) => {
            const data = snapshot.val() as QuizRoom | null;
            if (data) {
                // Play sound throttled
                setRoomData(data);
                if (data.players) {
                    setPlayers(Object.entries(data.players).map(([id, p]) => ({ ...p, id })));
                }

                // Sync local state with remote state
                if (data.questions) setIsSetup(false);
                setCurrentQuestionIndex(data.currentQuestion);
                setShowResult(data.showResult);
            } else {
                // Room deleted
                navigate('/quiz-battle/admin-999');
            }
        });

        const unsubscribePrivate = onValue(privateRef, (snapshot) => {
            if (snapshot.exists()) {
                setPrivateQuestions(snapshot.val());
            }
        });

        const unsubscribeBalloonWatch = onValue(
            ref(db, `rooms/${pin}/lobby/balloonSize`),
            (snapshot) => {
                const val = snapshot.val() || 0;
                if (val >= 100 && flyingBalloonStatus === 'IDLE') {
                    startBalloonJourneyRef.current();
                }
                setBalloonSize(val);
            }
        );

        const unsubscribeReactions = onChildAdded(reactionsRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const id = snapshot.key || Date.now();

                // Track counts
                setReactionCounts((prev) => ({
                    ...prev,
                    [data.emoji]: (prev[data.emoji] || 0) + 1,
                }));

                // Add to floating emojis
                setFloatingEmojis((prev) => [
                    ...prev,
                    { id, emoji: data.emoji, x: Math.random() * 80 + 10 },
                ]);

                // Cleanup floating emoji
                setTimeout(() => {
                    setFloatingEmojis((prev) => prev.filter((e) => e.id !== id));
                }, 3000);

                // Remove from firebase to keep it clean (and act as event stream)
                remove(ref(db, `rooms/${pin}/reactions/${snapshot.key}`));
            }
        });

        return () => {
            unsubscribe();
            unsubscribePrivate();
            unsubscribeBalloonWatch();
            unsubscribeReactions();
        };
    }, [pin, navigate, playSound, flyingBalloonStatus]);

    // Auto-advance Logic
    const [optionsVisible, setOptionsVisible] = useState(false);

    useEffect(() => {
        // Svarene skjules mens spørsmålet leses, men må stå når fasiten vises.
        setOptionsVisible(showResult);
        if (currentQuestionIndex !== -1 && !showResult && !showLeaderboard) {
            const t = setTimeout(() => setOptionsVisible(true), 4000); // 4s delay
            return () => clearTimeout(t);
        }
    }, [currentQuestionIndex, showResult, showLeaderboard]);

    useEffect(() => {
        if (
            !roomData ||
            roomData.status !== 'PLAYING' ||
            showResult ||
            showLeaderboard ||
            currentQuestionIndex === -1
        )
            return;

        // Count answers
        let answeredCount = 0;
        players.forEach((p) => {
            if (p.answers && p.answers[currentQuestionIndex] !== undefined) {
                answeredCount++;
            }
        });

        if (players.length > 0 && answeredCount === players.length) {
            // All players answered!
            const timer = setTimeout(() => {
                revealResultRef.current();
            }, 4000);
            return () => clearTimeout(timer);
        }
    }, [roomData, players, currentQuestionIndex, showResult, showLeaderboard, pin]);

    // Data Filtering
    const subjects = useMemo(
        () => (manifest?.subjects ?? []).map(({ id, title }) => ({ id, label: title })),
        [manifest]
    );
    const topics = useMemo(
        () =>
            (manifest?.subjects.find((s) => s.id === selectedSubject)?.topics ?? []).map(
                ({ id, title }) => ({ id, label: title })
            ),
        [manifest, selectedSubject]
    );

    // Timer Logic
    const [timer, setTimer] = useState(30);

    useEffect(() => {
        let interval: ReturnType<typeof setInterval> | undefined;
        if (
            roomData?.status === 'PLAYING' &&
            !showResult &&
            !showLeaderboard &&
            currentQuestionIndex !== -1
        ) {
            interval = setInterval(() => {
                setTimer((prev) => {
                    if (prev <= 5 && prev > 1) {
                        playSound('timer_warn');
                    }
                    if (prev <= 1) {
                        // Auto-skip logic
                        clearInterval(interval);
                        // Trigger next step via Firebase
                        playSound('timer_end');
                        revealResultRef.current();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        } else {
            setTimer(30); // Reset when not in question
        }
        return () => clearInterval(interval);
    }, [roomData?.status, showResult, showLeaderboard, currentQuestionIndex, pin, playSound]);

    // Cooldown Timer
    useEffect(() => {
        let interval: ReturnType<typeof setInterval> | undefined;
        if (cooldownTimer > 0) {
            interval = setInterval(() => {
                setCooldownTimer((prev) => prev - 1);
            }, 1000);
        } else if (cooldownTimer === 0 && flyingBalloonStatus === 'RETURNING') {
            // Reset after cooldown
            setFlyingBalloonStatus('IDLE');
            set(ref(db, `rooms/${pin}/lobby/balloonSize`), 0);
            set(ref(db, `rooms/${pin}/lobby/isLocked`), false);
        }
        return () => clearInterval(interval);
    }, [cooldownTimer, flyingBalloonStatus, pin]);

    // BALLOON JOURNEY LOGIC
    const startBalloonJourney = () => {
        setFlyingBalloonStatus('FLYING_OUT');
        set(ref(db, `rooms/${pin}/lobby/isLocked`), true); // Lock pumping
        playSound('whoosh');

        // 1. Fly Out Animation (Host)
        setTimeout(() => {
            setFlyingBalloonStatus('VISITING');
            visitNextPlayer(0);
        }, 2000);
    };

    const visitNextPlayer = (index: number) => {
        const currentPlayers = playersRef.current;
        if (index >= currentPlayers.length) {
            // All visited, return home
            set(ref(db, `rooms/${pin}/lobby/visitingPlayerId`), null);
            setFlyingBalloonStatus('RETURNING');
            setCooldownTimer(5); // Start 5s cooldown
            playSound('whoosh');
            return;
        }

        const currentPlayer = currentPlayers[index];
        if (currentPlayer) {
            // Tell Firebase who is being visited
            set(ref(db, `rooms/${pin}/lobby/visitingPlayerId`), currentPlayer.id);
        }

        // Next player in 2 seconds (fly time)
        setTimeout(() => {
            visitNextPlayer(index + 1);
        }, 2000);
    };

    const resetGame = async () => {
        // Reset everything to handle "Play Again" flow if needed
        // For now just standard start
        update(ref(db, `rooms/${pin}`), {
            currentQuestion: 0,
            status: 'PLAYING',
            questionStartTime: Date.now(),
        });
    };

    const startGameSetup = async () => {
        setDebugStatus('Gjør klart...');
        console.log(
            'startGameSetup clicked. Pin:',
            pin,
            'Manifest:',
            manifest ? 'Loaded' : 'Missing'
        );

        if (!pin) {
            setDebugStatus('Mangler PIN!');
            alert('Feil: Mangler PIN-kode for rommet.');
            return;
        }
        if (!manifest) {
            setDebugStatus('Mangler manifest!');
            alert(
                'Feil: Innholdsoversikten (manifest) er ikke lastet inn ennå. Prøv å laste siden på nytt.'
            );
            return;
        }
        setIsLoadingQuestions(true);

        try {
            setDebugStatus('Henter artiklene...');

            // Ensure auth
            try {
                await signInAnonymously(auth);
            } catch (authError) {
                console.warn('Anonymous auth failed, trying to proceed anyway:', authError);
            }

            // 1. Fetch Questions
            const lessonsToFetch: LessonRef[] = [];

            console.log('Starting game setup...');
            manifest.subjects.forEach((subject) => {
                if (selectedSubject !== 'all' && subject.id !== selectedSubject) return;

                subject.topics.forEach((topic) => {
                    if (selectedTopic !== 'all' && topic.id !== selectedTopic) return;

                    // Add topic lessons
                    topic.lessons?.forEach((lesson) => {
                        lessonsToFetch.push({
                            subjectId: subject.id,
                            topicId: topic.id,
                            lessonId: lesson.id,
                        });
                    });

                    // Add subtopic lessons (SAFE ACCESS)
                    topic.subTopics?.forEach((subTopic) => {
                        subTopic.lessons?.forEach((lesson) => {
                            lessonsToFetch.push({
                                subjectId: subject.id,
                                topicId: topic.id,
                                subTopicId: subTopic.id,
                                lessonId: lesson.id,
                            });
                        });
                    });
                });
            });

            console.log('Lessons to fetch:', lessonsToFetch);

            if (lessonsToFetch.length === 0) {
                alert('Fant ingen leksjoner med valgte filtre!');
                setIsLoadingQuestions(false);
                setDebugStatus('Ingen leksjoner funnet.');
                return;
            }

            setDebugStatus(`Leter i ${lessonsToFetch.length} artikler...`);
            const results = await Promise.all(
                lessonsToFetch.map((l) =>
                    fetchLesson(l.subjectId, l.topicId, l.lessonId, l.subTopicId).catch(() => null)
                )
            );
            let allQuestions: BattleQuestion[] = [];

            setDebugStatus('Finner spørsmål...');
            results.forEach((lesson, index) => {
                if (!lesson) return;
                const meta = lessonsToFetch[index];

                if (lesson?.quiz && Array.isArray(lesson.quiz)) {
                    // Shuffle Options for each question
                    const textQuestions = lesson.quiz.map((q) => {
                        // Create a copy of options with original indices
                        const optionsWithIndex = q.options.map((opt, i) => ({ opt, i }));

                        // Shuffle the options
                        optionsWithIndex.sort(() => Math.random() - 0.5);

                        // Map back to string array
                        const shuffledOptions = optionsWithIndex.map((o) => o.opt);

                        // Find where the correct answer moved
                        let newCorrectAnswer = q.correctAnswer;
                        if (typeof q.correctAnswer === 'number') {
                            const newIndex = optionsWithIndex.findIndex(
                                (o) => o.i === q.correctAnswer
                            );
                            newCorrectAnswer = newIndex;
                        }

                        return {
                            ...q,
                            sourceTitle: lesson.title,
                            sourceSubjectId: meta.subjectId,
                            sourceTopicId: meta.topicId,
                            sourceLessonId: meta.lessonId,
                            sourceSubTopicId: meta.subTopicId || null,
                            options: shuffledOptions,
                            correctAnswer: newCorrectAnswer,
                        };
                    });

                    allQuestions.push(...textQuestions);
                }
            });

            setDebugStatus(`Fant ${allQuestions.length} spørsmål. Blander dem...`);

            // Shuffle and limit
            allQuestions = allQuestions.sort(() => Math.random() - 0.5).slice(0, 15);

            if (allQuestions.length === 0) {
                alert('Fant ingen spørsmål i de valgte leksjonene!');
                setIsLoadingQuestions(false);
                setDebugStatus('Ingen spørsmål funnet.');
                return;
            }

            // 2. Save to Firebase
            setDebugStatus('Gjør klart rommet...');
            const updates: Record<string, unknown> = {};

            // Public Questions (Sanitized)
            const publicQuestions = allQuestions.map((q) => {
                const { correctAnswer, answer, ...rest } = q; // Remove answer keys
                return rest;
            });

            // Store Private Questions separately
            updates[`quiz-data/${pin}/questions`] = allQuestions;

            // Store Public Data
            updates[`rooms/${pin}/questions`] = publicQuestions;
            updates[`rooms/${pin}/status`] = 'LOBBY';
            updates[`rooms/${pin}/currentQuestion`] = -1;
            updates[`rooms/${pin}/showResult`] = false;
            updates[`rooms/${pin}/currentResult`] = null; // Clear old results
            updates[`rooms/${pin}/lobby/balloonSize`] = 0; // Reset balloon
            updates[`rooms/${pin}/lobby/isLocked`] = false;
            updates[`rooms/${pin}/questionStartTime`] = 0;

            await update(ref(db), updates);
            setDebugStatus('');
            setIsSetup(false);
        } catch (e) {
            console.error(e);
            const message = e instanceof Error ? e.message : String(e);
            setDebugStatus('Feil: ' + message);

            // Helpful Error Message for Firebase Permissions
            if (message.includes('PERMISSION_DENIED')) {
                alert(
                    'FEIL: Kunne ikke opprette rom. Firebase-tilgang nektet.\n\nÅrsak: Sikkerhetsreglene i Firebase Console har sannsynligvis utløpt.\n\nLøsning: Gå til Firebase Console -> Realtime Database -> Rules og oppdater reglene.'
                );
            } else {
                alert('Feil ved henting av spørsmål: ' + message);
            }
        } finally {
            setIsLoadingQuestions(false);
        }
    };

    const nextStep = async () => {
        // Use privateQuestions for length check if available, else fallback
        const questions = privateQuestions.length > 0 ? privateQuestions : roomData?.questions;
        if (!questions) return;

        const total = questions.length;

        if (showLeaderboard) {
            // Was showing leaderboard, move to next question
            const nextIdx = currentQuestionIndex + 1;
            if (nextIdx >= total) {
                // End game
                update(ref(db, `rooms/${pin}`), { status: 'FINISHED' });
            } else {
                update(ref(db, `rooms/${pin}`), {
                    currentQuestion: nextIdx,
                    showResult: false,
                    currentResult: null, // Reset result
                    questionStartTime: Date.now(), // Start timer for scoring
                });
                setShowLeaderboard(false);
            }
        } else if (showResult) {
            // Was showing result, move to leaderboard
            setShowLeaderboard(true);
        } else {
            // Was showing question, reveal result
            playSound('reveal');
            revealResult();
        }
    };

    function revealResult() {
        const q = privateQuestions[currentQuestionIndex];
        if (!q) return;

        // Construct result object
        const result: QuizRoundResult = {
            correctAnswer: q.correctAnswer,
        };

        // Only add answer string if it exists (Firebase crashes on undefined)
        if (q.answer !== undefined) {
            result.answer = q.answer;
        }

        update(ref(db, `rooms/${pin}`), {
            showResult: true,
            currentResult: result,
        });
    }

    // Hold ref-ene oppdatert etter render, ikke under - se kommentaren der de
    // deklareres.
    useEffect(() => {
        revealResultRef.current = revealResult;
        startBalloonJourneyRef.current = startBalloonJourney;
    });

    // Renders
    if (!roomData)
        return <div className="py-24 text-center text-xl text-dempet">Henter rommet...</div>;

    // 1. Setup Screen
    if (isSetup) {
        return (
            <div className="flex flex-col gap-8 pt-1 pb-18">
                <PageTitle text="Velg hva quizen skal handle om. Du får opptil 15 tilfeldige spørsmål.">
                    {`Rom ${pin}`}
                </PageTitle>
                <Choices
                    label="Velg fag"
                    value={selectedSubject}
                    onChange={(id) => {
                        setSelectedSubject(id);
                        setSelectedTopic('all');
                    }}
                    options={[{ id: 'all', label: 'Alle fag' }, ...subjects]}
                />
                {selectedSubject !== 'all' && (
                    <SelectField
                        label="Velg emne"
                        value={selectedTopic}
                        onChange={setSelectedTopic}
                        options={[{ id: 'all', label: 'Alle emner' }, ...topics]}
                    />
                )}
                <div className="flex flex-wrap items-center gap-4">
                    <Button onClick={startGameSetup} disabled={isLoadingQuestions}>
                        {isLoadingQuestions ? 'Henter spørsmål...' : 'Gjør klart spillet'}
                    </Button>
                    {debugStatus && (
                        <p role="status" className="text-dempet">
                            {debugStatus}
                        </p>
                    )}
                </div>
            </div>
        );
    }

    // 2. Lobby Screen (Waiting to start 1st question)
    if (currentQuestionIndex === -1 && roomData.status !== 'FINISHED') {
        return (
            <div className="relative flex min-h-[calc(100dvh-9rem)] flex-col items-center gap-8 overflow-hidden pt-2 pb-10">
                {/* Floating Emojis Layer */}
                {floatingEmojis.map((e) => (
                    <motion.div
                        key={e.id}
                        initial={{ y: '100vh', opacity: 1 }}
                        animate={{ y: '-10vh', opacity: 0 }}
                        transition={{ duration: 3, ease: 'easeOut' }}
                        className="absolute text-6xl pointer-events-none"
                        style={{ left: `${e.x}%` }}
                    >
                        {e.emoji}
                    </motion.div>
                ))}

                <div className="z-10 text-center">
                    <h1 className="text-2xl text-dempet">
                        Gå til{' '}
                        <span className="font-bold text-blekk">{visVert()}/quiz-battle</span> og
                        skriv koden
                    </h1>
                    <div className="my-3 text-9xl leading-none font-extrabold tracking-wide text-blekk tabular-nums">
                        {pin}
                    </div>
                    <div className="mb-5 flex items-baseline justify-center gap-2 text-2xl font-bold text-blekk">
                        {players.length === 1
                            ? '1 spiller er inne'
                            : `${players.length} spillere er inne`}
                    </div>

                    {/* Emoji Counters (Moved here) */}
                    <div className="flex justify-center gap-8">
                        {Object.entries(reactionCounts).map(([emoji, count]) => (
                            <div key={emoji} className="flex flex-col items-center">
                                <span className="text-2xl mb-1">{emoji}</span>
                                <span className="text-xl font-bold text-blekk">{count}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="z-10 flex w-full max-w-5xl flex-wrap justify-center gap-3">
                    {players.map((p, i) => (
                        <div
                            key={i}
                            className="rounded-full bg-pille px-6 py-3 text-xl font-bold text-blekk"
                        >
                            {p.name}
                        </div>
                    ))}
                </div>

                {/* Balloon Minigame Display */}
                <div className="z-10 flex min-h-44 flex-1 items-center justify-center">
                    <div className="relative">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={flyingBalloonStatus} // Force re-mount to reset initial position
                                animate={{
                                    scale:
                                        flyingBalloonStatus === 'IDLE' ? 1 + balloonSize / 50 : 1,
                                    x:
                                        flyingBalloonStatus === 'FLYING_OUT' ||
                                        flyingBalloonStatus === 'VISITING'
                                            ? '100vw'
                                            : 0,
                                    y:
                                        flyingBalloonStatus === 'FLYING_OUT' ||
                                        flyingBalloonStatus === 'VISITING'
                                            ? -200
                                            : 0,
                                    opacity: cooldownTimer > 0 ? 0.5 : 1,
                                }}
                                initial={
                                    flyingBalloonStatus === 'RETURNING'
                                        ? { x: '-100vw', y: 0 }
                                        : flyingBalloonStatus === 'FLYING_OUT'
                                          ? { x: 0, y: 0 }
                                          : flyingBalloonStatus === 'VISITING'
                                            ? { x: '100vw', y: -200 }
                                            : {}
                                }
                                transition={{ duration: 1.5, type: 'spring' }}
                                exit={{ opacity: 0, transition: { duration: 0 } }}
                                className="text-9xl cursor-pointer select-none transition-transform"
                            >
                                🎈
                            </motion.div>
                        </AnimatePresence>
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white font-bold text-2xl">
                            {cooldownTimer > 0 ? (
                                <span className="text-6xl">{cooldownTimer}</span>
                            ) : flyingBalloonStatus === 'IDLE' ? (
                                `${Math.min(100, balloonSize)}%`
                            ) : (
                                ''
                            )}
                        </div>
                    </div>
                </div>

                <Button className="z-10 min-h-16 px-10 text-2xl!" onClick={resetGame}>
                    Start spillet
                </Button>
            </div>
        );
    }

    // 3. Finished Screen
    if (roomData.status === 'FINISHED') {
        const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
        return (
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col gap-9 pt-4 pb-18"
            >
                <h1 className="text-center text-tittel text-blekk">Resultatene</h1>
                <div className="mx-auto w-full max-w-3xl space-y-3">
                    {sortedPlayers.map((p, i) => (
                        <motion.div
                            key={i}
                            initial={{ x: -100, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: i * 0.2, type: 'spring' }}
                            className={`flex items-center justify-between rounded-flate px-7 py-5 text-blekk ${
                                i === 0 ? 'bg-gul' : 'bg-band'
                            }`}
                        >
                            <span className="flex items-center text-2xl font-bold">
                                <span className="mr-4 inline-block w-10">{i + 1}.</span>
                                {p.name}
                                {i === 0 && <span className="ml-4 text-4xl">👑</span>}
                                {(p.streak ?? 0) > 2 && (
                                    <span className="ml-2 text-2xl animate-pulse">🔥</span>
                                )}
                            </span>
                            <span className="text-3xl font-extrabold tabular-nums">{p.score}</span>
                        </motion.div>
                    ))}
                </div>
                <div className="flex justify-center gap-3">
                    <Button onClick={resetGame}>Spill igjen</Button>
                    <Button variant="rolig" to="/quiz-battle/admin-999">
                        Avslutt
                    </Button>
                </div>
            </motion.div>
        );
    }

    // 4. Gameplay Screen
    // Use privateQuestions for Host visualization (so we see the answers)
    const question =
        privateQuestions[currentQuestionIndex] || roomData.questions?.[currentQuestionIndex];
    if (!question)
        return <div className="py-24 text-center text-xl text-dempet">Henter spørsmålet...</div>;

    if (showLeaderboard) {
        const sortedPlayers = [...players].sort((a, b) => b.score - a.score).slice(0, 5);
        return (
            <div className="flex flex-col gap-9 pt-4 pb-18">
                <h1 className="text-center text-tittel text-blekk">Topp fem</h1>
                <div className="mx-auto w-full max-w-3xl space-y-3">
                    <AnimatePresence>
                        {sortedPlayers.map((p, i) => (
                            <motion.div
                                layout
                                key={p.id || i}
                                initial={{ opacity: 0, y: 50, scale: 0.3 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
                                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                                className="flex items-center justify-between rounded-flate bg-band px-7 py-5"
                            >
                                <span className="text-2xl font-bold text-blekk">
                                    <span className="mr-4 inline-block w-8">{i + 1}.</span>
                                    {p.name}
                                </span>
                                <div className="flex items-center gap-4">
                                    <span className="text-3xl font-extrabold text-blekk tabular-nums">
                                        {p.score}
                                    </span>
                                    {(p.streak ?? 0) > 2 && (
                                        <div className="text-lg font-bold text-blekk">
                                            🔥 {p.streak} på rad
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
                <div className="flex justify-center">
                    <Button onClick={nextStep}>Neste spørsmål</Button>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-[calc(100dvh-9rem)] w-full flex-col gap-6 pb-8">
            {/* Top Bar */}
            <div className="flex w-full items-center justify-between gap-4">
                <div className="text-lg text-dempet">Kode {pin}</div>
                <div className="text-xl font-bold text-blekk">
                    Spørsmål {currentQuestionIndex + 1} av{' '}
                    {privateQuestions.length || roomData.questions?.length || 0}
                </div>

                {/* Timer */}
                <div
                    className={`
                    flex h-18 w-18 items-center justify-center rounded-full text-3xl font-extrabold tabular-nums transition-all duration-300
                    ${timer <= 5 ? 'scale-115 bg-red-600 text-white' : 'bg-gul text-blekk'}
                `}
                >
                    {timer}
                </div>

                <Button variant="rolig" onClick={nextStep}>
                    {showResult ? 'Neste' : 'Vis svaret'}
                </Button>
            </div>

            {/* Content - Full Screen / Immersive */}
            <div className="flex-1 flex flex-col items-center justify-center w-full relative z-10">
                <AnimatePresence mode="wait">
                    <motion.h2
                        key={question.question}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mx-auto mb-10 max-w-5xl text-center text-4xl leading-tight font-extrabold text-balance text-blekk lg:text-5xl"
                    >
                        {question.question}
                    </motion.h2>
                </AnimatePresence>

                {question.type === 'sorting' ? (
                    <div
                        className={`flex flex-col gap-4 w-full max-w-2xl transition-opacity duration-500 ${optionsVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                    >
                        <div className="mb-2 text-center text-lg text-dempet">
                            Riktig rekkefølge
                        </div>
                        {question.options.map((opt: string, i: number) => {
                            // Correct order is just the initial order in privateQuestions because we store the answer-key as index order?
                            // Wait, our logic for sorting shuffle was: options shuffled.
                            // But for result display, we want to show the correct order.
                            // Ideally, `question` here is the *original* strict ordered question from privateQuestions.
                            // YES, privateQuestions has the original order (or should have).

                            // BUT, wait. In startGameSetup we shuffle options.
                            // For sorting, the "Correct Answer" is defined by the order in the JSON file.
                            // So `privateQuestions[index]` actually has keys shuffled?
                            // Let's check startGameSetup.

                            return (
                                <div
                                    key={i}
                                    className="flex items-center gap-6 animate-in slide-in-from-left fade-in duration-500"
                                    style={{ animationDelay: `${i * 100}ms` }}
                                >
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blekk text-2xl font-bold text-white">
                                        {i + 1}
                                    </div>
                                    <div className="flex-1 rounded-rad bg-band p-5 text-2xl font-bold text-blekk">
                                        {opt}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : question.type === 'boolean' ? (
                    <div
                        className={`flex gap-8 transition-opacity duration-500 ${optionsVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                    >
                        {['Sant', 'Usant'].map((opt) => {
                            const isCorrect = opt === question.answer;
                            return (
                                <div
                                    key={opt}
                                    className={`
                                     flex h-56 w-80 items-center justify-center rounded-flate transition-all duration-500
                                     ${
                                         showResult
                                             ? isCorrect
                                                 ? 'z-10 scale-105 bg-green-700 text-white'
                                                 : 'scale-90 bg-pille text-blekk opacity-40'
                                             : TRUE_FALSE_COLORS[opt]
                                     }
                                 `}
                                >
                                    <span className="text-5xl font-extrabold">{opt}</span>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div
                        className={`grid grid-cols-2 gap-5 min-h-[42vh] w-full flex-1 transition-opacity duration-500 ${optionsVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                    >
                        {question.options.map((opt: string, i: number) => {
                            const isCorrect =
                                i === question.correctAnswer || opt === question.answer;
                            const showColor = showResult;

                            return (
                                <motion.div
                                    layout
                                    key={i}
                                    className={`
                                    ${
                                        showColor
                                            ? isCorrect
                                                ? 'z-10 scale-102 bg-green-700 text-white'
                                                : 'scale-95 bg-pille text-blekk opacity-40'
                                            : ANSWER_COLORS[i % 4]
                                    }
                                    flex items-center justify-center rounded-flate p-6
                                    text-center text-2xl font-bold transition-all duration-500 lg:text-3xl
                                    cursor-default select-none
                                `}
                                >
                                    <span className="leading-tight">{opt}</span>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
