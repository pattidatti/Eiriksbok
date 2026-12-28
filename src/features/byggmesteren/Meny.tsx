import { useState } from 'react';
import { Check, Play, X } from 'lucide-react';
import type { Brett } from './brett';
import { ALLE } from './alle';
import { Knapp } from './Knapp';
import { PROVEN } from './brett';
import { erLydPaa, settLyd } from './lyd';
import { SKOLEN } from './skolen';
import { STILER, type Stil } from './stiler';
import type { Klart } from './lagring';

interface Props {
    klart: Klart;
    onSpill: (nr: number) => void;
    onUt?: () => void;
    stil: Stil;
    /** Åpner galleriet. Bare til eieren har valgt stil. */
    onStil: () => void;
}

export function Meny({ klart, onSpill, onUt, stil, onStil }: Props) {
    const [lyd, setLyd] = useState(erLydPaa);
    const uklart = ALLE.findIndex((b) => klart[b.id] === undefined);
    const neste = uklart < 0 ? ALLE.length - 1 : uklart;

    const rad = (brett: Brett[], fra: number) => (
        <ol className="m-0 grid list-none grid-cols-1 gap-2 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {brett.map((b, i) => {
                const nr = fra + i;
                const ferdig = klart[b.id] !== undefined;
                return (
                    <li key={b.id}>
                        <button
                            type="button"
                            onClick={() => onSpill(nr)}
                            aria-current={nr === neste ? 'step' : undefined}
                            className={`focus-ring flex min-h-16 w-full items-center gap-3 rounded-flate px-4 py-2 text-left ${nr === neste ? 'bg-blekk text-white' : 'bg-side text-blekk'}`}
                        >
                            <span
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-bold ${nr === neste ? 'bg-side text-blekk' : 'bg-pille'}`}
                            >
                                {ferdig ? (
                                    <Check size={20} aria-label="Klart" />
                                ) : nr === neste ? (
                                    <Play size={18} aria-hidden />
                                ) : (
                                    nr + 1
                                )}
                            </span>
                            <span>
                                <span className="block font-bold">{b.navn}</span>
                                <span className="block text-sm leading-snug">{b.maal}</span>
                            </span>
                        </button>
                    </li>
                );
            })}
        </ol>
    );

    return (
        <div className="h-full overflow-y-auto bg-pille px-4 py-5 text-blekk">
            <div className="mx-auto max-w-5xl">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <h1 className="m-0 text-3xl font-bold">Byggmesteren</h1>
                        <p className="mt-1 mb-0 text-base">
                            Bygg i stein. Ta bort stillaset. Står det?
                        </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                        <Knapp
                            className="bg-side"
                            onClick={() => {
                                settLyd(!lyd);
                                setLyd(!lyd);
                            }}
                        >
                            Lyd {lyd ? 'på' : 'av'}
                        </Knapp>
                        {onUt && (
                            <Knapp className="bg-side" onClick={onUt}>
                                <X size={20} aria-hidden /> Ut
                            </Knapp>
                        )}
                    </div>
                </div>
                <Knapp className="mt-4 bg-side" onClick={onStil}>
                    Stil: {stil.navn}. Se alle {STILER.length}
                </Knapp>
                <h2 className="mt-6 mb-2 text-xl font-bold">Byggeskolen</h2>
                {rad(SKOLEN, 0)}
                <h2 className="mt-6 mb-2 text-xl font-bold">De store byggene</h2>
                {rad(PROVEN, SKOLEN.length)}
            </div>
        </div>
    );
}
