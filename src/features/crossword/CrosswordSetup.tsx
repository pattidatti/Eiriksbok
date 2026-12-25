// Startskjermen: dagens kryssord øverst, så vanskelighetsgrad og hva
// kryssordet skal handle om.

import { useMemo } from 'react';
import { Button } from '../../components/ui/Button';
import { Choices } from '../../components/ui/Choices';
import { ToolPage } from '../../components/ui/ToolPage';
import type { BankEntry, ContentFilter, Difficulty, PuzzleFilters } from './types';
import { DIFFICULTIES } from './types';
import { filterBank } from './wordBank';
import { SUBJECT_LABELS } from './subjects';

const CONTENT_OPTIONS: { id: ContentFilter; label: string }[] = [
    { id: 'blandet', label: 'Alt' },
    { id: 'begreper', label: 'Begreper' },
    { id: 'personer', label: 'Personer' },
];

const ALL = 'alle';

// Under dette blir brettet for tynt til å bli et kryssord
const MIN_WORDS = 14;

// Et fag må ha så mange ord for å kunne velges i det hele tatt ...
const MIN_SUBJECT_WORDS = 25;
// ... og under dette sier vi ærlig fra om at brettene kommer til å ligne.
const THIN_SUBJECT_WORDS = 80;

interface SetupProps {
    entries: BankEntry[];
    eras: { key: string; label: string }[];
    // Artikkelstier eleven har lest ferdig, fra progresjonssystemet
    readArticles: Set<string>;
    difficulty: Difficulty;
    filters: PuzzleFilters;
    // Har eleven alt løst dagens kryssord?
    dailySolved: boolean;
    // Kort beskrivelse av et påbegynt brett, eller null om det ikke finnes noe
    resumeLabel: string | null;
    onDaily: () => void;
    onResume: () => void;
    onDifficulty: (value: Difficulty) => void;
    onFilters: (value: PuzzleFilters) => void;
    onStart: () => void;
}

export const CrosswordSetup = ({
    entries,
    eras,
    readArticles,
    difficulty,
    filters,
    dailySolved,
    resumeLabel,
    onDaily,
    onResume,
    onDifficulty,
    onFilters,
    onStart,
}: SetupProps) => {
    const preset = DIFFICULTIES.find((item) => item.id === difficulty) || DIFFICULTIES[0];

    // Hvor mange ord har hvert fag? Tallet står på knappen, så eleven ser hva
    // eleven får. Ord uten fag faller ut så snart et fag er valgt.
    const subjects = useMemo(() => {
        const counts: Record<string, number> = {};
        entries.forEach((entry) => {
            if (entry.subject) counts[entry.subject] = (counts[entry.subject] || 0) + 1;
        });
        return Object.keys(SUBJECT_LABELS)
            .map((subject) => ({ id: subject, count: counts[subject] || 0 }))
            .filter((subject) => subject.count >= MIN_SUBJECT_WORDS);
    }, [entries]);

    const thinSubject = useMemo(() => {
        if (!filters.subject) return null;
        const chosen = subjects.find((subject) => subject.id === filters.subject);
        return chosen && chosen.count < THIN_SUBJECT_WORDS ? chosen : null;
    }, [filters.subject, subjects]);

    const available = useMemo(() => {
        const pool = filterBank(entries, filters, readArticles);
        return pool.filter(
            (entry) =>
                entry.answer.length >= preset.minLength &&
                entry.answer.length <= Math.min(preset.maxLength, preset.maxSize)
        ).length;
    }, [entries, filters, preset, readArticles]);

    // Hvor mye har eleven å gå på i lest-modus? Vi teller ord, ikke artikler:
    // det er ordene som skal fylle rutene.
    const readWordCount = useMemo(
        () =>
            readArticles.size === 0
                ? 0
                : entries.filter((entry) => entry.articles?.some((path) => readArticles.has(path)))
                      .length,
        [entries, readArticles]
    );
    const hasReadEnough = readWordCount >= MIN_WORDS;
    // Er lest-modus alt på (for eksempel fra en delt lenke), skal eleven alltid
    // få skru den av igjen. Ellers står eleven fast med et brett som ikke bygges.
    const readToggleDisabled = !hasReadEnough && !filters.onlyRead;

    const canStart = available >= MIN_WORDS;
    // Tidsrom gjelder bare personer. Før viste vi det også for «Alt», og da så
    // filteret ut til å virke uten å gjøre det.
    const showEras = filters.content === 'personer';

    return (
        <ToolPage
            to="/oving/kryssord"
            text="Ordene er hentet fra begrepene og personene i boka."
            fullWidth
            header={
                <div className="flex flex-wrap items-center gap-2.5">
                    <Button onClick={onDaily}>
                        {dailySolved ? 'Se dagens kryssord' : 'Dagens kryssord'}
                    </Button>
                    {resumeLabel && (
                        <Button variant="lys" onClick={onResume}>
                            Fortsett der du slapp
                        </Button>
                    )}
                </div>
            }
        >
            <p className="-mt-4 text-under text-dempet">
                {dailySolved
                    ? 'Du har løst dagens kryssord. I morgen kommer det et nytt.'
                    : 'Alle får det samme dagens kryssord. Det kommer et nytt hver dag.'}
                {resumeLabel && ` Du har et brett du ikke ble ferdig med: ${resumeLabel}.`}
            </p>

            <section className="flex flex-col gap-6">
                <h2 className="text-seksjon text-blekk">Lag ditt eget</h2>
                <Choices
                    label="Hvor vanskelig?"
                    value={difficulty}
                    onChange={onDifficulty}
                    options={DIFFICULTIES.map((item) => ({
                        id: item.id,
                        label: item.label,
                        hint: `${item.targetWords} ord`,
                    }))}
                />
                <Choices
                    label="Velg fag"
                    value={filters.subject ?? ALL}
                    onChange={(id) => onFilters({ ...filters, subject: id === ALL ? null : id })}
                    options={[
                        { id: ALL, label: 'Alle fag' },
                        ...subjects.map((subject) => ({
                            id: subject.id,
                            label: SUBJECT_LABELS[subject.id],
                            count: subject.count,
                        })),
                    ]}
                >
                    {thinSubject && (
                        <p className="mt-2 text-under text-dempet">
                            {SUBJECT_LABELS[thinSubject.id]} har bare {thinSubject.count} ord. Da
                            blir brettene ganske like. Velg «Alle fag» for mer variasjon.
                        </p>
                    )}
                </Choices>
                <Choices
                    label="Hva skal det handle om?"
                    value={filters.content}
                    onChange={(id) =>
                        onFilters({
                            ...filters,
                            content: id,
                            // Tidsrom gjelder bare personer. Bytter eleven bort,
                            // nullstiller vi det, så et usynlig filter ikke henger igjen.
                            era: id === 'personer' ? filters.era : null,
                        })
                    }
                    options={CONTENT_OPTIONS}
                />
                {showEras && (
                    <Choices
                        label="Når levde de?"
                        value={filters.era ?? ALL}
                        onChange={(id) => onFilters({ ...filters, era: id === ALL ? null : id })}
                        options={[
                            { id: ALL, label: 'Hele historien' },
                            ...eras.map((era) => ({ id: era.key, label: era.label })),
                        ]}
                    />
                )}
                <Choices
                    label="Hvilke artikler?"
                    value={filters.onlyRead ? 'lest' : ALL}
                    onChange={(id) => onFilters({ ...filters, onlyRead: id === 'lest' })}
                    options={[
                        { id: ALL, label: 'Hele boka' },
                        { id: 'lest', label: 'Bare det du har lest', disabled: readToggleDisabled },
                    ]}
                >
                    <p className="mt-2 text-under text-dempet">
                        {readArticles.size === 0
                            ? 'Du har ikke lest ferdig noen artikler ennå. Les én, så lager vi kryssord av ordene i den.'
                            : hasReadEnough
                              ? `Artiklene du har lest, gir ${readWordCount} ord å velge mellom.`
                              : `Du har lest ${readArticles.size} ${readArticles.size === 1 ? 'artikkel' : 'artikler'}, og det gir bare ${readWordCount} ord. Les én til.`}
                    </p>
                </Choices>
            </section>

            {/* Klebrig bunn: knappen skal være innenfor rekkevidde på en
                Chromebook uansett hvor mange valg som er åpne. */}
            <div className="sticky bottom-0 -mb-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-linje bg-side py-3.5">
                <Button disabled={!canStart} onClick={onStart}>
                    Lag kryssordet
                </Button>
                <p aria-live="polite" className="text-under text-dempet">
                    {canStart
                        ? `${available} ord passer til valget ditt`
                        : filters.onlyRead
                          ? `Bare ${available} ord passer. Velg en lettere grad, eller les en artikkel til.`
                          : `Bare ${available} ord passer. Velg flere fag eller en lettere grad.`}
                </p>
            </div>
        </ToolPage>
    );
};
