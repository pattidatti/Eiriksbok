import type { KeyboardEvent } from 'react';
import { ensureAudioReady } from '../audio/rhythmTransport';
import { playHit, type DrumId } from '../audio/drumKit';
import { DRUMS, type Rhythm } from './rhythms';

interface DrumGridProps {
    rhythm: Rhythm;
    /** Ruta som høres nå. */
    step: number | null;
    onToggle: (drum: DrumId, step: number) => void;
    /** Hvilke trommer som vises. Alle hvis den mangler. */
    drums?: DrumId[];
    /** Trommene eleven kan endre. Alle hvis den mangler. */
    editable?: DrumId[];
    /** Ruter som er merket som feil. */
    wrong?: (drum: DrumId, step: number) => boolean;
}

const ARROWS: Record<string, [number, number]> = {
    ArrowRight: [0, 1],
    ArrowLeft: [0, -1],
    ArrowDown: [1, 0],
    ArrowUp: [-1, 0],
};

/** Én takt som ruter: en rad per tromme, tid mot høyre. Piltastene flytter mellom rutene. */
export function DrumGrid({ rhythm, step, onToggle, drums, editable, wrong }: DrumGridProps) {
    const { beats, perBeat, hits } = rhythm;
    const rows = DRUMS.filter(({ id }) => !drums || drums.includes(id));
    const canEdit = (id: DrumId) => !editable || editable.includes(id);
    const firstEditable = rows.findIndex(({ id }) => canEdit(id));

    const moveFocus = (e: KeyboardEvent<HTMLDivElement>) => {
        const arrow = ARROWS[e.key];
        const { row, col } = (e.target as HTMLElement).dataset;
        if (!arrow || row === undefined || col === undefined) return;
        e.preventDefault();
        e.currentTarget
            .querySelector<HTMLElement>(
                `[data-row="${Number(row) + arrow[0]}"][data-col="${Number(col) + arrow[1]}"]:enabled`
            )
            ?.focus();
    };

    const toggle = (id: DrumId, at: number) => {
        if (step === null && !hits[id].includes(at)) {
            void ensureAudioReady().then(() => playHit(id));
        }
        onToggle(id, at);
    };

    return (
        <div
            role="group"
            aria-label="Rutenett for trommene"
            data-testid="trommer"
            onKeyDown={moveFocus}
            className="flex flex-col gap-1.5 select-none"
        >
            <div className="flex gap-2 sm:gap-3" aria-hidden="true">
                <span className="w-24 shrink-0 sm:w-32" />
                {Array.from({ length: beats }, (_, beat) => (
                    <span key={beat} className="flex flex-1 gap-1">
                        {Array.from({ length: perBeat }, (_, i) => {
                            const on = step === beat * perBeat + i;
                            return (
                                <span
                                    key={i}
                                    className={`flex-1 rounded-full text-center text-base leading-7 font-extrabold ${
                                        on ? 'bg-blekk text-white' : 'text-blekk'
                                    }`}
                                >
                                    {i === 0 ? beat + 1 : '\u00a0'}
                                </span>
                            );
                        })}
                    </span>
                ))}
            </div>
            {rows.map(({ id, name, color }, row) => (
                <div key={id} className="flex items-center gap-2 sm:gap-3">
                    <span
                        className={`w-24 shrink-0 text-sm leading-tight font-bold sm:w-32 sm:text-base ${
                            canEdit(id) ? 'text-blekk' : 'text-dempet'
                        }`}
                    >
                        {name}
                    </span>
                    {Array.from({ length: beats }, (_, beat) => (
                        <span key={beat} className="flex flex-1 gap-1">
                            {Array.from({ length: perBeat }, (_, i) => {
                                const at = beat * perBeat + i;
                                const on = hits[id].includes(at);
                                const bad = wrong?.(id, at);
                                return (
                                    <button
                                        key={i}
                                        type="button"
                                        data-row={row}
                                        data-col={at}
                                        disabled={!canEdit(id)}
                                        aria-pressed={on}
                                        aria-label={`${name}, slag ${beat + 1}, rute ${i + 1}${bad ? ', feil' : ''}`}
                                        tabIndex={row === firstEditable && at === 0 ? 0 : -1}
                                        onClick={() => toggle(id, at)}
                                        className={`focus-ring h-10 min-w-0 flex-1 rounded-lg transition-transform sm:h-11 ${
                                            on
                                                ? `${color} ${step === at ? 'scale-110' : ''}`
                                                : i === 0
                                                  ? 'bg-valgt'
                                                  : 'bg-side'
                                        } ${canEdit(id) ? 'cursor-pointer hover:brightness-95' : 'opacity-50'} ${
                                            bad ? 'ring-3 ring-rose-600' : ''
                                        }`}
                                    />
                                );
                            })}
                        </span>
                    ))}
                </div>
            ))}
        </div>
    );
}
