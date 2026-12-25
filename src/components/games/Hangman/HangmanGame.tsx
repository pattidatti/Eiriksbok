import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HangmanFigure } from './HangmanFigure';
import { WordDisplay } from './WordDisplay';
import { Button } from '../../ui/Button';
import { Keyboard } from './Keyboard';

type GameStatus = 'playing' | 'won' | 'lost';

type WordData = {
    term: string;
    definition: string;
    subject?: string;
    topic?: string;
};

type HangmanGameProps = {
    words: WordData[];
    onExit: () => void;
};

export const HangmanGame = ({ words, onExit }: HangmanGameProps) => {
    const [currentWordIndex, setCurrentWordIndex] = useState(0);
    const [shuffledWords, setShuffledWords] = useState<WordData[]>([]);
    const [guessedLetters, setGuessedLetters] = useState<string[]>([]);
    const [gameStatus, setGameStatus] = useState<GameStatus>('playing');
    const MAX_WRONG_GUESSES = 10;

    // Shuffle words on mount
    useEffect(() => {
        const shuffled = [...words].sort(() => Math.random() - 0.5);
        setShuffledWords(shuffled);
        setCurrentWordIndex(0);
        setGuessedLetters([]);
        setGameStatus('playing');
    }, [words]);

    const currentWordData = shuffledWords[currentWordIndex];
    const wordToGuess = currentWordData?.term.toUpperCase() || '';

    const wrongGuesses = guessedLetters.filter((letter) => !wordToGuess.includes(letter)).length;

    const isWinner = wordToGuess
        .split('')
        .filter((char) => ![' ', '-', ':', ','].includes(char))
        .every((letter) => guessedLetters.includes(letter));

    // Check win/loss condition
    useEffect(() => {
        if (gameStatus !== 'playing') return;

        if (wrongGuesses >= MAX_WRONG_GUESSES) {
            setGameStatus('lost');
        } else if (isWinner && wordToGuess) {
            setGameStatus('won');
        }
    }, [guessedLetters, wrongGuesses, isWinner, gameStatus, wordToGuess]);

    // Log Game Result
    useEffect(() => {
        if (gameStatus === 'won' || gameStatus === 'lost') {
            import('../../../lib/firebase').then(({ db }) => {
                import('firebase/database').then(({ ref, push, serverTimestamp }) => {
                    const gameRef = ref(db, 'analytics/games/hangman');
                    push(gameRef, {
                        outcome: gameStatus,
                        timestamp: serverTimestamp(),
                        word: wordToGuess,
                    });
                });
            });
            // «Min læring»: bare seier teller som fullført runde
            if (gameStatus === 'won') {
                import('../../../features/progress/useProgressStore').then(
                    ({ useProgressStore }) => {
                        useProgressStore.getState().recordActivity({
                            kind: 'practice-game',
                            activityId: `hengemann/${wordToGuess.toLowerCase()}`,
                            title: 'Hengemann',
                        });
                    }
                );
            }
        }
    }, [gameStatus, wordToGuess]);

    const handleGuess = useCallback(
        (letter: string) => {
            if (gameStatus !== 'playing' || guessedLetters.includes(letter)) return;
            setGuessedLetters((prev) => [...prev, letter]);
        },
        [gameStatus, guessedLetters]
    );

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const char = e.key.toUpperCase();
            if (/^[A-ZÆØÅ]$/.test(char)) {
                handleGuess(char);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleGuess]);

    const handleNextWord = () => {
        setGuessedLetters([]);
        setGameStatus('playing');

        if (currentWordIndex < shuffledWords.length - 1) {
            setCurrentWordIndex((prev) => prev + 1);
        } else {
            // Loop or finish? Let's reshuffle loop for now
            const shuffled = [...words].sort(() => Math.random() - 0.5);
            setShuffledWords(shuffled);
            setCurrentWordIndex(0);
        }
    };

    if (!currentWordData) return <p className="text-dempet">Henter ord ...</p>;

    return (
        <div className="flex flex-col items-center w-full mx-auto max-w-4xl">
            <div className="mb-4 flex w-full items-center justify-between">
                <Button variant="rolig" size="liten" onClick={onExit}>
                    Velg andre ord
                </Button>
                <div className="text-under font-bold text-dempet">
                    Ord {currentWordIndex + 1} av {shuffledWords.length}
                </div>
            </div>

            <div className="flex flex-col md:flex-row items-center justify-center w-full gap-8 mb-8">
                <HangmanFigure wrongGuesses={wrongGuesses} />

                <div className="flex-1 flex flex-col items-center">
                    <WordDisplay
                        key={currentWordIndex}
                        wordToGuess={currentWordData.term}
                        guessedLetters={guessedLetters}
                        reveal={gameStatus === 'lost'}
                    />

                    <AnimatePresence>
                        {gameStatus !== 'playing' && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mt-4 max-w-lg rounded-flate bg-band p-6 text-center"
                            >
                                <h2 className="mb-2 text-seksjon text-blekk">
                                    {gameStatus === 'won' ? 'Riktig!' : 'Ikke denne gangen.'}
                                </h2>
                                <p className="mb-4 text-lg text-blekk">
                                    {currentWordData.definition}
                                </p>
                                <Button onClick={handleNextWord} autoFocus>
                                    Neste ord
                                </Button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            <Keyboard
                activeLetters={guessedLetters.filter((l) => wordToGuess.includes(l))}
                inactiveLetters={guessedLetters.filter((l) => !wordToGuess.includes(l))}
                addGuessedLetter={handleGuess}
                disabled={gameStatus !== 'playing'}
            />
        </div>
    );
};
