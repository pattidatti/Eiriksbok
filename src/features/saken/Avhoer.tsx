// Avhøret: den ene gangen i hver sak eleven leser litt lengre. Teksten deles i korte avsnitt, og
// eleven leter etter svar på ett spørsmål om gangen. Har artikkelen film, kan den brukes i stedet.
import { useState } from 'react';
import { Check, Film, Square, Volume2 } from 'lucide-react';
import { useStepSounds } from '../../hooks/useStepSounds';
import { lenke } from './adresser';
import { Svar, Videre } from './deler';
import type { Skjerm } from './typer';
import { useOpplesing } from './useOpplesing';

export function Avhoer({
    skjerm,
    onFerdig,
}: {
    skjerm: Extract<Skjerm, { type: 'avhoer' }>;
    onFerdig: () => void;
}) {
    const lyd = useStepSounds();
    const [nr, setNr] = useState(0);
    const [valgt, setValgt] = useState<number | null>(null);
    const { leser, utenStemme, start, stopp } = useOpplesing(skjerm.avsnitt);
    const sp = skjerm.spoersmaal[nr];
    const riktig = valgt === sp.avsnitt;
    const siste = nr === skjerm.spoersmaal.length - 1;
    return (
        <div className="absolute inset-0 flex flex-col bg-[#17294d] pt-18 text-white">
            <div className="mx-auto w-full max-w-4xl shrink-0 px-4 pb-3 sm:px-8">
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    <p className="font-bold text-himmel">{skjerm.oppdrag}</p>
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={leser === null ? () => void start() : stopp}
                            className="focus-ring inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 font-bold text-blekk"
                        >
                            {leser === null ? (
                                <Volume2 className="h-5 w-5" />
                            ) : (
                                <Square className="h-5 w-5 fill-current" />
                            )}
                            {leser === null ? 'Hør teksten' : 'Stopp'}
                        </button>
                        {skjerm.artikkel.film && (
                            <a
                                href={lenke(skjerm.artikkel.film)}
                                target="_blank"
                                rel="noreferrer"
                                className="focus-ring inline-flex min-h-11 items-center gap-2 rounded-full bg-white/15 px-4 font-bold text-white no-underline hover:bg-white/25"
                            >
                                <Film className="h-5 w-5" /> Se filmen
                            </a>
                        )}
                    </div>
                </div>
                {utenStemme && (
                    <p className="mt-1 font-semibold text-himmel">
                        Denne maskinen har ingen norsk stemme. Les teksten, eller se filmen.
                    </p>
                )}
                <h2 className="mt-1 text-[clamp(1.25rem,1rem+1.2vw,1.9rem)] leading-tight font-extrabold text-balance">
                    {sp.tekst}
                </h2>
                <div
                    role="img"
                    aria-label={`Spørsmål ${nr + 1} av ${skjerm.spoersmaal.length}`}
                    className="mt-2 flex gap-1.5"
                >
                    {skjerm.spoersmaal.map((s, i) => (
                        <span
                            key={s.tekst}
                            className={`flex h-6 w-6 items-center justify-center rounded-full ${i < nr || (i === nr && riktig) ? 'bg-gul text-blekk' : 'border-2 border-white/40'}`}
                        >
                            {(i < nr || (i === nr && riktig)) && (
                                <Check className="h-4 w-4" strokeWidth={4} />
                            )}
                        </span>
                    ))}
                </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto bg-[#fffaf0] text-blekk">
                <div className="mx-auto flex max-w-3xl flex-col gap-1 px-3 py-4 sm:px-6">
                    {skjerm.avsnitt.map((a, i) => (
                        <button
                            key={a}
                            type="button"
                            onClick={() => {
                                if (riktig) return;
                                stopp();
                                lyd.play(i === sp.avsnitt ? 'correct' : 'incorrect');
                                setValgt(i);
                            }}
                            className={`focus-ring rounded-xl px-3 py-2.5 text-left text-lg leading-relaxed transition-colors ${
                                valgt === i
                                    ? riktig
                                        ? 'bg-[#bfeac8]'
                                        : 'bg-[#ffe1d8]'
                                    : leser === i
                                      ? 'bg-gul/50'
                                      : riktig
                                        ? 'opacity-60'
                                        : 'hover:bg-gul/30'
                            }`}
                        >
                            {a}
                        </button>
                    ))}
                </div>
            </div>
            <div className="mx-auto flex min-h-26 w-full max-w-4xl shrink-0 flex-col justify-center px-4 py-3 sm:px-8">
                {valgt === null ? (
                    <p className="text-lg font-bold">Trykk på avsnittet der du finner svaret.</p>
                ) : (
                    <Svar
                        tekst={riktig ? sp.svar : 'Ikke der. Let etter et annet avsnitt.'}
                        bra={riktig}
                    >
                        {riktig && (
                            <Videre
                                onClick={() => {
                                    if (siste) return onFerdig();
                                    setNr(nr + 1);
                                    setValgt(null);
                                }}
                            >
                                {siste ? 'Videre' : 'Neste spørsmål'}
                            </Videre>
                        )}
                    </Svar>
                )}
            </div>
        </div>
    );
}
