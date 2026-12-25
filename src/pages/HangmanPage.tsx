import { useEffect, useState } from 'react';
import { HangmanGame } from '../components/games/Hangman/HangmanGame';
import { Button } from '../components/ui/Button';
import { Choices } from '../components/ui/Choices';
import { ToolPage } from '../components/ui/ToolPage';
import { useManifest } from '../hooks/useManifest';

type Concept = {
    id?: string;
    term: string;
    definition: string;
    subject?: string;
    topic?: string;
};

const ALL = 'alle';

export const HangmanPage = () => {
    const { data: manifest } = useManifest();
    const [concepts, setConcepts] = useState<Concept[]>([]);
    const [subject, setSubject] = useState(ALL);
    const [isPlaying, setIsPlaying] = useState(false);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        fetch('/data/glossary.json')
            .then((res) => res.json())
            .then((entries: Record<string, unknown>[]) => {
                const words = entries.map((entry) => ({
                    ...entry,
                    definition: (entry.definition || entry.description || '') as string,
                })) as Concept[];
                setConcepts(
                    words.filter(
                        (entry) => entry.definition && /^[a-zA-ZæøåÆØÅ \-:,]+$/.test(entry.term)
                    )
                );
            })
            .catch(() => setFailed(true));
    }, []);

    const countOf = (id: string) => concepts.filter((c) => c.subject === id).length;
    const words = subject === ALL ? concepts : concepts.filter((c) => c.subject === subject);

    if (isPlaying) {
        return (
            <div className="pt-4 pb-18">
                <h1 className="sr-only">Hengemann</h1>
                <HangmanGame words={words} onExit={() => setIsPlaying(false)} />
            </div>
        );
    }

    return (
        <ToolPage to="/oving/hengemann" text="Gjett ordet før tegningen er ferdig.">
            <Choices
                label="Hvilke ord vil du ha?"
                value={subject}
                onChange={setSubject}
                options={[
                    { id: ALL, label: 'Alle fag', count: concepts.length },
                    ...(manifest?.subjects ?? [])
                        .filter((s) => countOf(s.id) > 0)
                        .map((s) => ({ id: s.id, label: s.title, count: countOf(s.id) })),
                ]}
            />
            {failed && (
                <p role="alert" className="font-bold text-blekk">
                    Fikk ikke tak i ordene. Last siden på nytt.
                </p>
            )}
            <div>
                <Button onClick={() => setIsPlaying(true)} disabled={words.length === 0}>
                    Start spillet
                </Button>
            </div>
        </ToolPage>
    );
};

export default HangmanPage;
