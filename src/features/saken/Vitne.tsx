// Vitnet: et utdrag av artikkelen. Eleven velger selv å lese, høre eller se film, og trykker
// på setningen som er beviset. Alle tre veiene fører til samme sted.
import { useEffect, useRef, useState } from 'react';
import { BookOpen, Film, Square, Volume2 } from 'lucide-react';
import { useStepSounds } from '../../hooks/useStepSounds';
import { lagNettleserStemme, ventPaStemmer } from '../auditoriet/stemme';
import { bildeUrl, lenke } from './adresser';
import { Svar, Videre } from './deler';
import type { Skjerm } from './typer';

const vei =
    'pressable focus-ring inline-flex min-h-12 items-center gap-2 rounded-full px-5 font-bold no-underline';

export function Vitne({
    skjerm,
    onFerdig,
}: {
    skjerm: Extract<Skjerm, { type: 'vitne' }>;
    onFerdig: () => void;
}) {
    const lyd = useStepSounds();
    const [valgt, setValgt] = useState<number | null>(null);
    const [leser, setLeser] = useState<number | null>(null);
    const [utenStemme, setUtenStemme] = useState(false);
    const stans = useRef<() => void>(() => {});
    useEffect(() => () => stans.current(), []);

    const bevis = valgt !== null && !!skjerm.setninger[valgt].bevis;

    const stopp = () => {
        stans.current();
        setLeser(null);
    };
    const hoer = async () => {
        await ventPaStemmer();
        const stemme = lagNettleserStemme();
        if (!stemme) return setUtenStemme(true);
        const si = (i: number) => {
            if (i >= skjerm.setninger.length) return setLeser(null);
            setLeser(i);
            stans.current = stemme.si(skjerm.setninger[i].tekst, { onSlutt: () => si(i + 1) });
        };
        si(0);
    };
    const velg = (i: number) => {
        if (bevis) return;
        stopp();
        lyd.play(skjerm.setninger[i].bevis ? 'correct' : 'incorrect');
        setValgt(i);
    };

    return (
        <div className="absolute inset-0 overflow-y-auto bg-[#17294d]">
            <img
                src={bildeUrl(skjerm.bilde)}
                alt=""
                className="absolute inset-x-0 top-0 h-56 w-full object-cover opacity-35 lg:inset-y-0 lg:right-auto lg:h-full lg:w-3/5 lg:[mask-image:linear-gradient(to_right,black_45%,transparent)]"
            />
            <div className="relative mx-auto grid min-h-full max-w-6xl content-center gap-5 px-4 pt-20 pb-6 sm:px-8 lg:grid-cols-[2fr_3fr] lg:items-center lg:gap-10">
                <div className="flex flex-col gap-4 text-white">
                    <h2 className="text-[clamp(1.35rem,1rem+1.5vw,2.1rem)] leading-tight font-extrabold text-balance">
                        {skjerm.oppdrag}
                    </h2>
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={leser === null ? () => void hoer() : stopp}
                            className={`${vei} bg-white text-blekk`}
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
                                className={`${vei} bg-white/15 text-white hover:bg-white/25`}
                            >
                                <Film className="h-5 w-5" /> Se filmen
                            </a>
                        )}
                        <a
                            href={lenke(skjerm.artikkel.url)}
                            target="_blank"
                            rel="noreferrer"
                            className={`${vei} bg-white/15 text-white hover:bg-white/25`}
                        >
                            <BookOpen className="h-5 w-5" /> Les hele artikkelen
                        </a>
                    </div>
                    {utenStemme && (
                        <p className="font-semibold text-himmel">
                            Denne maskinen har ingen norsk stemme. Les teksten, eller se filmen.
                        </p>
                    )}
                </div>
                <div className="flex flex-col gap-3">
                    <div className="rounded-flate bg-[#fffaf0] p-3 text-blekk sm:p-5">
                        <p className="px-2 pb-1 text-under text-dempet">
                            Fra artikkelen «{skjerm.artikkel.tittel}»
                        </p>
                        {skjerm.setninger.map((s, i) => (
                            <button
                                key={s.tekst}
                                type="button"
                                onClick={() => velg(i)}
                                className={`focus-ring block w-full rounded-xl px-2 py-2 text-left text-lg leading-snug transition-colors sm:text-xl ${
                                    valgt === i
                                        ? s.bevis
                                            ? 'bg-[#bfeac8] font-bold'
                                            : 'bg-[#ffe1d8]'
                                        : leser === i
                                          ? 'bg-gul/60'
                                          : bevis
                                            ? 'opacity-60'
                                            : 'hover:bg-gul/35'
                                }`}
                            >
                                {s.tekst}
                            </button>
                        ))}
                    </div>
                    <div className="min-h-[5.5rem]">
                        {valgt !== null && (
                            <Svar tekst={skjerm.setninger[valgt].svar} bra={bevis}>
                                {bevis && <Videre onClick={onFerdig} />}
                            </Svar>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
