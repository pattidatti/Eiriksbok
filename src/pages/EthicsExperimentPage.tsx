import React, { useState, type ReactNode } from 'react';
import { dilemmas } from '../data/ethics/dilemmas';
import { ethicalSystems } from '../data/ethics/ethicalSystems';
import { DilemmaEngine } from '../components/content/interactive/ethics/DilemmaEngine';
import { MoralCompass } from '../components/content/interactive/ethics/MoralCompass';
import { MasteryResults } from '../components/content/interactive/ethics/MasteryResults';
import { Button } from '../components/ui/Button';
import { Section } from '../components/ui/Headings';
import { ProgressBar } from '../components/ui/Stats';
import { ToolPage } from '../components/ui/ToolPage';
import { useProgressStore } from '../features/progress/useProgressStore';

export const EthicsExperimentPage: React.FC = () => {
    const [step, setStep] = useState<
        'intro' | 'system-select' | 'theory-briefing' | 'experiment' | 'result'
    >('intro');
    const [mode, setMode] = useState<'explorer' | 'mastery'>('explorer');
    const [selectedSystemId, setSelectedSystemId] = useState<string | null>(null);
    const [currentDilemmaIndex, setCurrentDilemmaIndex] = useState(0);
    const [choices, setChoices] = useState<Record<string, string>>({});
    const [score, setScore] = useState(0);

    const handleChoice = (dilemmaId: string, choiceId: string) => {
        setChoices((prev) => ({ ...prev, [dilemmaId]: choiceId }));

        // Mastery mode scoring
        if (mode === 'mastery' && selectedSystemId) {
            const dilemma = dilemmas.find((d) => d.id === dilemmaId);
            const choice = dilemma?.choices.find((c) => c.id === choiceId);
            const response = choice?.responses.find((r) => r.systemId === selectedSystemId);
            if (response?.verdict === 'accept') {
                setScore((prev) => prev + 1);
            }
        }
    };

    const handleNext = () => {
        if (currentDilemmaIndex < dilemmas.length - 1) {
            setCurrentDilemmaIndex((prev) => prev + 1);
        } else {
            // «Min læring»: eksperimentet er fullført. Id per etisk system
            // gjør at det lønner seg å prøve alle; utforskermodus er uscoret.
            useProgressStore.getState().recordActivity({
                kind: 'philosophy-quest',
                activityId:
                    mode === 'mastery' && selectedSystemId
                        ? `etikk/${selectedSystemId}`
                        : 'etikk/utforsker',
                subjectId: 'krle',
                title: 'Etikk-eksperimentet',
                score: mode === 'mastery' ? score / dilemmas.length : undefined,
            });
            setStep('result');
        }
    };

    const startExplorer = () => {
        setMode('explorer');
        setSelectedSystemId(null);
        setStep('experiment');
    };

    const startMastery = (systemId: string) => {
        setMode('mastery');
        setSelectedSystemId(systemId);
        setStep('theory-briefing');
    };

    const reset = () => {
        setChoices({});
        setScore(0);
        setCurrentDilemmaIndex(0);
        setStep('intro');
    };

    const system = ethicalSystems.find((s) => s.id === selectedSystemId);

    if (step === 'intro') {
        return (
            <ToolPage
                to="/oving/etikk"
                text="Du får vanskelige valg uten fasit. Etterpå ser du hva Kant, Bibelen, Koranen og andre ville sagt."
                fullWidth
            >
                <div className="grid gap-4 md:grid-cols-2">
                    <Way
                        title="Velg det du selv mener"
                        text="Det finnes ingen riktige eller gale svar. Til slutt ser du hvilke tenkere du ligner mest på."
                    >
                        <Button onClick={startExplorer}>Start</Button>
                    </Way>
                    <Way
                        title="Tenk som en annen"
                        text="Velg en måte å tenke på, for eksempel pliktetikk. Klarer du å svare slik de ville gjort?"
                    >
                        <Button variant="lys" onClick={() => setStep('system-select')}>
                            Velg tenkemåte
                        </Button>
                    </Way>
                </div>
            </ToolPage>
        );
    }

    return (
        <div className="mx-auto max-w-side px-4 pt-6 pb-18 sm:px-6">
            <h1 className="sr-only">Etikk-eksperimentet</h1>

            {step === 'system-select' && (
                <div className="flex flex-col gap-6">
                    <div>
                        <Button variant="rolig" size="liten" onClick={() => setStep('intro')}>
                            Tilbake
                        </Button>
                    </div>
                    <Section title="Hvem vil du tenke som?">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            {ethicalSystems.map((s) => (
                                <button
                                    key={s.id}
                                    type="button"
                                    onClick={() => startMastery(s.id)}
                                    className="pressable focus-ring rounded-rad bg-band p-4 text-left text-blekk transition-colors hover:bg-valgt"
                                >
                                    <span className="block text-kort">{s.name}</span>
                                    <span className="block text-under text-dempet">
                                        {s.category === 'religious' ? 'Religion' : 'Filosofi'}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </Section>
                </div>
            )}

            {step === 'theory-briefing' && system && (
                <div className="flex max-w-3xl flex-col gap-6">
                    <div>
                        <Button
                            variant="rolig"
                            size="liten"
                            onClick={() => setStep('system-select')}
                        >
                            Velg en annen
                        </Button>
                    </div>
                    <div>
                        <h2 className="text-tittel text-blekk">{system.name}</h2>
                        <p className="mt-1 text-dempet">{system.origin}</p>
                    </div>
                    <p className="text-lg text-blekk">{system.description}</p>
                    <blockquote className="rounded-flate bg-band p-5 text-lg font-bold text-blekk">
                        «{system.motto}»
                    </blockquote>
                    <Section title="Husk dette">
                        <ul className="flex list-disc flex-col gap-2 pl-5 text-lg text-blekk">
                            {system.keyPrinciples.map((principle) => (
                                <li key={principle}>{principle}</li>
                            ))}
                        </ul>
                        <p className="text-lg text-dempet">{system.strategy}</p>
                    </Section>
                    <div>
                        <Button onClick={() => setStep('experiment')}>Jeg er klar</Button>
                    </div>
                </div>
            )}

            {step === 'experiment' && (
                <div className="flex flex-col gap-6">
                    <div className="flex items-center gap-4">
                        <div className="flex-1">
                            <ProgressBar
                                value={(currentDilemmaIndex + 1) / dilemmas.length}
                                label="Hvor langt du er kommet"
                            />
                        </div>
                        <p className="font-bold text-blekk tabular-nums">
                            {currentDilemmaIndex + 1} av {dilemmas.length}
                        </p>
                    </div>
                    <DilemmaEngine
                        dilemma={dilemmas[currentDilemmaIndex]}
                        onChoice={handleChoice}
                        onNext={handleNext}
                        selectedChoiceId={choices[dilemmas[currentDilemmaIndex].id]}
                        mode={mode}
                        targetSystemId={selectedSystemId}
                    />
                </div>
            )}

            {step === 'result' &&
                (mode === 'mastery' && selectedSystemId ? (
                    <MasteryResults
                        score={score}
                        total={dilemmas.length}
                        systemId={selectedSystemId}
                        onReset={reset}
                    />
                ) : (
                    <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
                        <div className="flex aspect-square items-center justify-center rounded-flate bg-band p-6 lg:p-10">
                            <MoralCompass choices={choices} />
                        </div>
                        <div className="flex flex-col gap-6">
                            <div>
                                <h2 className="text-tittel text-blekk">Slik tenker du</h2>
                                <p className="mt-3 text-lg text-dempet">
                                    Figuren viser hvem du var mest enig med i de {dilemmas.length}{' '}
                                    valgene. Virkeligheten er mer sammensatt, så se på det som en
                                    pekepinn.
                                </p>
                            </div>
                            <div>
                                <Button onClick={reset}>Prøv igjen</Button>
                            </div>
                            <div>
                                <h3 className="mb-2.5 font-bold text-blekk">Les mer om</h3>
                                <div className="flex flex-wrap gap-2">
                                    {ethicalSystems.slice(0, 6).map((s) => (
                                        <Button
                                            key={s.id}
                                            to={s.articleLink}
                                            variant="rolig"
                                            size="liten"
                                        >
                                            {s.name}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
        </div>
    );
};

function Way({ title, text, children }: { title: string; text: string; children: ReactNode }) {
    return (
        <section className="flex flex-col items-start gap-2 rounded-flate bg-band p-6">
            <h2 className="text-seksjon text-blekk">{title}</h2>
            <p className="mb-3 text-dempet">{text}</p>
            <div className="mt-auto">{children}</div>
        </section>
    );
}
