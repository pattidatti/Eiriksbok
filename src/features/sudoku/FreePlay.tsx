import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { NAMES } from './explain';
import { hintCount, loadGame, newGame, saveGame, type Game, type SavedGame } from './game';
import { LESSON_FOR } from './lessons';
import { deal, FEW_HINTS, nextLevel, READY_AFTER, type Level } from './levels';
import { Solve } from './Solve';
import { TECHNIQUES } from './solver';

interface FreePlayProps {
    level: Level;
    saved?: SavedGame;
    /** Så mange brett eleven har klart med lite hjelp på dette nivået. */
    good: number;
    showErrors: boolean;
    onSave: (game: SavedGame | null) => void;
    onSolved: (fewHints: boolean) => void;
    onClose: () => void;
    muted: boolean;
    onMute: () => void;
}

const ASK: Record<Level['id'], string> = {
    rolig: 'Finn en rad, kolonne eller boks som nesten er full, og begynn der.',
    lett: 'Velg et tall det er mange av, og bruk streker. Er du usikker, trykker du på Hint.',
    middels: 'Let med streker først. Så ser du etter ruter der bare ett tall passer.',
    vanskelig: 'Ta det som er lett først. Stopper det opp, skriver du notater med blyanten.',
    ekspert: 'Her trenger du alle knepene. Ta pauser når du vil, brettet blir lagret.',
};

/** Knepet eleven fikk flest hint om, hvis det var flere enn ett. */
const hardest = ({ hints }: Game) =>
    TECHNIQUES.filter((technique) => (hints[technique] ?? 0) >= 2).sort(
        (a, b) => hints[b]! - hints[a]!
    )[0];

export function FreePlay(props: FreePlayProps) {
    const { level, saved, good, showErrors, onSave, onSolved, onClose, muted, onMute } = props;
    const [round, setRound] = useState(() => ({
        id: 0,
        start: loadGame(saved) ?? newGame(deal(level.id)),
    }));
    const again = () => setRound({ id: round.id + 1, start: newGame(deal(level.id)) });

    const done = (game: Game) => {
        const hints = hintCount(game);
        const up = nextLevel(level);
        // `good` er alt oppdatert med dette brettet.
        const ready = up !== undefined && hints <= FEW_HINTS && good >= READY_AFTER;
        const train = hints > FEW_HINTS ? hardest(game) : undefined;
        const how =
            hints === 0
                ? 'Helt uten hint!'
                : hints <= FEW_HINTS
                  ? `Med bare ${hints} hint.`
                  : `Du brukte ${hints} hint, og nå har du sett hvordan de virker.`;
        const then = ready
            ? `Du er klar for «${up.name}».`
            : train
              ? `Vil du øve litt mer på «${NAMES[train]}»?`
              : 'Ta gjerne et til.';
        const stay = (
            <Button className="w-full" variant={ready || train ? 'rolig' : 'mork'} onClick={again}>
                Nytt brett
            </Button>
        );
        return {
            title: 'Du løste den!',
            text: `${how} ${then}`,
            actions: (
                <>
                    {ready && (
                        <Button className="w-full" to={`?brett=${up.id}`}>
                            Prøv {up.name.toLowerCase()}
                        </Button>
                    )}
                    {train && (
                        <Button className="w-full" to={`?leksjon=${LESSON_FOR[train]}`}>
                            Øv på {NAMES[train].toLowerCase()}
                        </Button>
                    )}
                    {stay}
                    {!ready && !train && (
                        <Button className="w-full" variant="rolig" onClick={onClose}>
                            Til oversikten
                        </Button>
                    )}
                </>
            ),
        };
    };

    return (
        <Solve
            key={round.id}
            start={round.start}
            title={`Sudoku: ${level.name}`}
            ask={ASK[level.id]}
            pencil
            showErrors={showErrors}
            onChange={(game) => onSave(saveGame(game))}
            onSolved={(game) => {
                onSave(null);
                onSolved(hintCount(game) <= FEW_HINTS);
            }}
            done={done}
            onClose={onClose}
            muted={muted}
            onMute={onMute}
        />
    );
}
