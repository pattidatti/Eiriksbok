import React, { useEffect, useMemo, useState } from 'react';
import { useAllProgress } from '../components/content/interactive/detective/useDetectiveProgress';
import { Choices } from '../components/ui/Choices';
import { PictureCard, PICTURE_GRID } from '../components/ui/PictureCard';
import { ToolPage } from '../components/ui/ToolPage';

interface CaseIndexEntry {
    id: string;
    title: string;
    description: string;
    image?: string;
    period?: string;
    location?: string;
    difficulty?: 'Lett' | 'Middels' | 'Høy';
    estimatedTime?: string;
    theme?: string;
    epoch?: 'oldtid' | 'middelalder' | 'tidlig-moderne' | 'moderne' | 'samtid';
    totalEvidence?: number;
    schemaVersion?: number;
}

interface IndexFile {
    cases: CaseIndexEntry[];
}

const EPOCH_LABEL: Record<NonNullable<CaseIndexEntry['epoch']>, string> = {
    oldtid: 'Oldtid',
    middelalder: 'Middelalder',
    'tidlig-moderne': 'Tidlig moderne',
    moderne: 'Moderne',
    samtid: 'Samtid',
};

const DIFFICULTY_ORDER: Record<NonNullable<CaseIndexEntry['difficulty']>, number> = {
    Lett: 0,
    Middels: 1,
    Høy: 2,
};

type EpochFilter = 'alle' | NonNullable<CaseIndexEntry['epoch']>;
type DifficultyFilter = 'alle' | NonNullable<CaseIndexEntry['difficulty']>;

export const DetectiveHubPage: React.FC = () => {
    const [cases, setCases] = useState<CaseIndexEntry[]>([]);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [epoch, setEpoch] = useState<EpochFilter>('alle');
    const [difficulty, setDifficulty] = useState<DifficultyFilter>('alle');
    const progress = useAllProgress();

    useEffect(() => {
        const base = import.meta.env.BASE_URL.replace(/\/$/, '');
        const url = `${base}/content/interactive/detective/_index.json`;
        fetch(url)
            .then(async (r) => {
                if (!r.ok) throw new Error('Klarte ikke å laste sak-indeks.');
                const data = (await r.json()) as IndexFile;
                setCases(data.cases ?? []);
            })
            .catch((err) => setLoadError(err.message));
    }, []);

    const epochs = useMemo(() => {
        const set = new Set<string>();
        cases.forEach((c) => c.epoch && set.add(c.epoch));
        return Array.from(set) as Array<NonNullable<CaseIndexEntry['epoch']>>;
    }, [cases]);

    const filtered = useMemo(() => {
        return cases
            .filter((c) => epoch === 'alle' || c.epoch === epoch)
            .filter((c) => difficulty === 'alle' || c.difficulty === difficulty)
            .sort((a, b) => {
                const aDone = progress[a.id]?.completed ? 1 : 0;
                const bDone = progress[b.id]?.completed ? 1 : 0;
                if (aDone !== bDone) return aDone - bDone;
                const aD = DIFFICULTY_ORDER[a.difficulty ?? 'Middels'];
                const bD = DIFFICULTY_ORDER[b.difficulty ?? 'Middels'];
                if (aD !== bD) return aD - bD;
                return a.title.localeCompare(b.title, 'no');
            });
    }, [cases, epoch, difficulty, progress]);

    const completedCount = useMemo(
        () => cases.filter((c) => progress[c.id]?.completed).length,
        [cases, progress]
    );

    const statusOf = (id: string): string | undefined => {
        const saved = progress[id];
        if (saved?.completed) return saved.stars ? `Løst ${'★'.repeat(saved.stars)}` : 'Løst';
        return saved?.foundClues?.length ? 'Påbegynt' : undefined;
    };

    return (
        <ToolPage
            to="/oving/detektiv"
            text="Finn spor, les kilder og løs gåter fra virkeligheten."
            header={
                completedCount > 0 && (
                    <p className="font-bold text-blekk">
                        Du har løst {completedCount} av {cases.length} saker.
                    </p>
                )
            }
        >
            {cases.length > 0 && (
                <div className="flex flex-wrap gap-x-12 gap-y-5">
                    <Choices
                        label="Når skjedde det?"
                        value={epoch}
                        onChange={setEpoch}
                        options={[
                            { id: 'alle', label: 'Alle tider' },
                            ...epochs.map((e) => ({ id: e, label: EPOCH_LABEL[e] })),
                        ]}
                    />
                    <Choices
                        label="Hvor vanskelig?"
                        value={difficulty}
                        onChange={setDifficulty}
                        options={[
                            { id: 'alle', label: 'Alle' },
                            { id: 'Lett', label: 'Lett' },
                            { id: 'Middels', label: 'Middels' },
                            { id: 'Høy', label: 'Vanskelig' },
                        ]}
                    />
                </div>
            )}

            {loadError ? (
                <p role="alert" className="font-bold text-blekk">
                    Fikk ikke tak i sakene. Last siden på nytt.
                </p>
            ) : cases.length === 0 ? (
                <p className="text-dempet">Henter saker ...</p>
            ) : filtered.length === 0 ? (
                <p className="text-dempet">Ingen saker passer. Prøv et annet valg.</p>
            ) : (
                <div className={PICTURE_GRID}>
                    {filtered.map((c) => (
                        <PictureCard
                            key={c.id}
                            as="h2"
                            to={`/oving/detektiv/${c.id}`}
                            title={c.title}
                            subtitle={c.description}
                            meta={[
                                c.period,
                                c.difficulty === 'Høy' ? 'Vanskelig' : c.difficulty,
                                c.estimatedTime,
                            ]
                                .filter(Boolean)
                                .join(' · ')}
                            image={c.image}
                            badge={statusOf(c.id)}
                        />
                    ))}
                </div>
            )}
        </ToolPage>
    );
};
