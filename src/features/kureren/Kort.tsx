import type { ReactNode } from 'react';
import { trykk } from './trykk';

interface Props {
    tittel: string;
    children: ReactNode;
    knapp: string;
    onKnapp: () => void;
    /** En mindre knapp ved siden av. */
    andre?: { tekst: string; onKlikk: () => void };
}

export function Kort({ tittel, children, knapp, onKnapp, andre }: Props) {
    return (
        <div className="absolute inset-0 z-20 grid place-items-center overflow-y-auto bg-black/60 p-4">
            <div
                role="dialog"
                aria-modal="true"
                aria-label={tittel}
                className="flex w-full max-w-lg flex-col gap-3 rounded-flate bg-white p-5 text-center text-lg leading-snug text-blekk"
            >
                <h1 className="text-2xl font-extrabold">{tittel}</h1>
                {children}
                <div className="mt-1 flex flex-wrap justify-center gap-3">
                    {andre && (
                        <button
                            type="button"
                            {...trykk(andre.onKlikk)}
                            className="min-h-12 rounded-full bg-pille px-6 font-bold"
                        >
                            {andre.tekst}
                        </button>
                    )}
                    <button
                        type="button"
                        autoFocus
                        {...trykk(onKnapp)}
                        className="min-h-12 rounded-full bg-aksent px-8 font-bold text-white"
                    >
                        {knapp}
                    </button>
                </div>
            </div>
        </div>
    );
}
