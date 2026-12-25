import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { EthicalDilemma, Verdict } from '../../../../data/ethics/types';
import { ethicalSystems } from '../../../../data/ethics/ethicalSystems';
import { Button } from '../../../ui/Button';

interface DilemmaEngineProps {
    dilemma: EthicalDilemma;
    onChoice: (dilemmaId: string, choiceId: string) => void;
    onNext: () => void;
    selectedChoiceId?: string;
    mode: 'explorer' | 'mastery';
    targetSystemId: string | null;
}

const VERDICT: Record<Verdict, { label: string; dot: string }> = {
    accept: { label: 'Ja', dot: 'bg-emerald-500' },
    reject: { label: 'Nei', dot: 'bg-rose-500' },
    complex: { label: 'Vanskelig å si', dot: 'bg-amber-400' },
    nuanced: { label: 'Kommer an på', dot: 'bg-aksent' },
};

export const DilemmaEngine: React.FC<DilemmaEngineProps> = ({
    dilemma,
    onChoice,
    onNext,
    selectedChoiceId,
    mode,
    targetSystemId,
}) => {
    const [expandedSystem, setExpandedSystem] = useState<string | null>(null);
    const targetSystem =
        mode === 'mastery' ? ethicalSystems.find((s) => s.id === targetSystemId) : undefined;

    // Auto-expand target system in mastery mode when a choice is made. Justeres
    // under render i stedet for i en effect, så panelet er åpent allerede i det
    // bildet svaret vises — ikke ett bilde etterpå.
    const [prevChoiceId, setPrevChoiceId] = useState(selectedChoiceId);
    if (selectedChoiceId !== prevChoiceId) {
        setPrevChoiceId(selectedChoiceId);
        if (mode === 'mastery' && targetSystemId && selectedChoiceId) {
            setExpandedSystem(targetSystemId);
        }
    }

    const selected = dilemma.choices.find((c) => c.id === selectedChoiceId);
    const responseOf = (systemId: string) =>
        selected?.responses.find((r) => r.systemId === systemId);
    const targetResponse = targetSystem && responseOf(targetSystem.id);
    const correct = targetResponse?.verdict === 'accept';

    // Den du spiller som, står øverst.
    const systems = targetSystem
        ? [targetSystem, ...ethicalSystems.filter((s) => s !== targetSystem)]
        : ethicalSystems;

    return (
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Situasjonen og valgene */}
            <div className="flex flex-col gap-5 lg:col-span-7">
                <img
                    src={dilemma.image}
                    alt=""
                    className="aspect-[5/2] w-full rounded-flate object-cover"
                />
                <h2 className="text-dor text-blekk">{dilemma.title}</h2>
                <p className="text-lg text-blekk">{dilemma.scenario}</p>

                {targetSystem && !selected && (
                    <div className="rounded-rad bg-band p-4 text-blekk">
                        <p className="font-bold">Du skal tenke som {targetSystem.name}. Husk:</p>
                        <ul className="mt-1 flex list-disc flex-col gap-1 pl-5">
                            {targetSystem.keyPrinciples.map((principle) => (
                                <li key={principle}>{principle}</li>
                            ))}
                        </ul>
                    </div>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {dilemma.choices.map((choice) => {
                        const isSelected = choice.id === selectedChoiceId;
                        return (
                            <button
                                key={choice.id}
                                type="button"
                                onClick={() => onChoice(dilemma.id, choice.id)}
                                disabled={!!selectedChoiceId}
                                aria-pressed={isSelected}
                                className={`pressable focus-ring rounded-rad p-5 text-left transition-colors ${
                                    isSelected
                                        ? 'bg-blekk text-white'
                                        : 'bg-band text-blekk enabled:hover:bg-valgt disabled:opacity-60'
                                }`}
                            >
                                <span className="block text-kort">{choice.label}</span>
                                {choice.description && (
                                    <span
                                        className={`block text-under ${isSelected ? 'text-himmel' : 'text-dempet'}`}
                                    >
                                        {choice.description}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Hva de andre ville sagt */}
            <div className="lg:col-span-5">
                {!selected ? (
                    <p className="rounded-flate bg-band p-6 text-lg text-dempet">
                        Velg først. Så ser du hva de andre mener om valget ditt.
                    </p>
                ) : (
                    <div className="flex flex-col gap-5">
                        {targetSystem && targetResponse && (
                            <div
                                role="status"
                                className={`rounded-rad p-5 text-blekk ${correct ? 'bg-emerald-100' : 'bg-rose-100'}`}
                            >
                                <p className="text-kort">
                                    {correct ? 'Riktig!' : 'Ikke helt.'} {targetSystem.name} ville{' '}
                                    {correct ? 'sagt ja til dette' : 'ikke sagt et klart ja'}.
                                </p>
                                <p className="mt-1">{targetResponse.explanation}</p>
                            </div>
                        )}

                        <div>
                            <h3 className="mb-2 text-seksjon text-blekk">
                                Ville de gjort som deg?
                            </h3>
                            <ul className="border-t border-linje">
                                {systems.map((system) => {
                                    const response = responseOf(system.id);
                                    if (!response) return null;
                                    const isExpanded = expandedSystem === system.id;
                                    return (
                                        <li key={system.id} className="border-b border-linje">
                                            <button
                                                type="button"
                                                aria-expanded={isExpanded}
                                                onClick={() =>
                                                    setExpandedSystem(isExpanded ? null : system.id)
                                                }
                                                className="focus-ring group flex min-h-12 w-full items-center gap-3 rounded py-2 text-left text-blekk"
                                            >
                                                <span className="min-w-0 flex-1 font-bold group-hover:underline">
                                                    {system.name}
                                                </span>
                                                <span className="flex shrink-0 items-center gap-2 text-under">
                                                    <span
                                                        aria-hidden
                                                        className={`h-2.5 w-2.5 rounded-full ${VERDICT[response.verdict].dot}`}
                                                    />
                                                    {VERDICT[response.verdict].label}
                                                </span>
                                                <ChevronDown
                                                    aria-hidden
                                                    className={`h-5 w-5 shrink-0 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                                                />
                                            </button>
                                            {isExpanded && (
                                                <div className="pb-4">
                                                    <p className="text-blekk">
                                                        {response.explanation}
                                                    </p>
                                                    <p className="mt-2 flex flex-wrap justify-between gap-x-4 text-under text-dempet">
                                                        {system.origin}
                                                        <a
                                                            href={system.articleLink}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="font-bold text-aksent hover:underline"
                                                        >
                                                            Les mer
                                                        </a>
                                                    </p>
                                                </div>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                        <div>
                            <Button onClick={onNext}>Gå videre</Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
