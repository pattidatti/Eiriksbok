// De faste skjermene: scene, valg, bruk et spor, og det du lærte.
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useStepSounds } from '../../hooks/useStepSounds';
import { lenke } from './adresser';
import { Scene, Sporkort, Stor, Svar, Tid, Videre } from './deler';
import { Gaard } from './labber/Gaard';
import { Haer } from './labber/Haer';
import { Makt } from './labber/Makt';
import type { Skjerm, Spor } from './typer';
import { Vitne } from './Vitne';

const LABBER = { makt: Makt, gaard: Gaard, haer: Haer };

interface Props<T extends Skjerm['type']> {
    skjerm: Extract<Skjerm, { type: T }>;
    spor: Spor[];
    onFerdig: () => void;
}

export function SkjermVis({ skjerm, spor, onFerdig }: Props<Skjerm['type']>) {
    switch (skjerm.type) {
        case 'scene':
            return (
                <Scene bilde={skjerm.bilde} utsnitt={skjerm.utsnitt}>
                    {skjerm.tid && <Tid>{skjerm.tid}</Tid>}
                    <Stor>{skjerm.tekst}</Stor>
                    <Videre onClick={onFerdig}>{skjerm.knapp}</Videre>
                </Scene>
            );
        case 'lab': {
            const Lab = LABBER[skjerm.navn];
            return <Lab onFerdig={onFerdig} />;
        }
        case 'valg':
            return <ValgSkjerm skjerm={skjerm} spor={spor} onFerdig={onFerdig} />;
        case 'bruk':
            return <BrukSkjerm skjerm={skjerm} spor={spor} onFerdig={onFerdig} />;
        case 'laert':
            return <LaertSkjerm skjerm={skjerm} spor={spor} onFerdig={onFerdig} />;
        case 'vitne':
            return <Vitne skjerm={skjerm} onFerdig={onFerdig} />;
    }
}

function ValgSkjerm({ skjerm, onFerdig }: Props<'valg'>) {
    const lyd = useStepSounds();
    const [proevd, setProevd] = useState<number[]>([]);
    const siste = skjerm.valg[proevd[proevd.length - 1]];
    return (
        <Scene bilde={skjerm.bilde} utsnitt={skjerm.utsnitt}>
            {skjerm.tid && <Tid>{skjerm.tid}</Tid>}
            <Stor>{skjerm.tekst}</Stor>
            {!siste?.videre && (
                <div className="grid gap-2 sm:grid-cols-3">
                    {skjerm.valg.map((v, i) => (
                        <button
                            key={v.tekst}
                            type="button"
                            disabled={proevd.includes(i)}
                            onClick={() => {
                                lyd.play(v.videre ? 'advance' : 'select');
                                setProevd([...proevd, i]);
                            }}
                            className="pressable focus-ring min-h-14 rounded-bilde bg-white px-5 py-3 text-left text-lg leading-tight font-bold text-blekk hover:bg-gul disabled:opacity-40"
                        >
                            {v.tekst}
                        </button>
                    ))}
                </div>
            )}
            {siste && (
                <Svar tekst={siste.svar}>{siste.videre && <Videre onClick={onFerdig} />}</Svar>
            )}
        </Scene>
    );
}

function BrukSkjerm({ skjerm, spor, onFerdig }: Props<'bruk'>) {
    const lyd = useStepSounds();
    const [brukt, setBrukt] = useState<string[]>([]);
    const siste = brukt[brukt.length - 1];
    const riktig = siste === skjerm.riktig;
    return (
        <Scene bilde={skjerm.bilde} utsnitt={skjerm.utsnitt}>
            <Stor>{skjerm.tekst}</Stor>
            {!riktig && (
                <div className="grid gap-2 sm:grid-cols-3">
                    {spor
                        .filter((s) => s.id in skjerm.svar)
                        .map((s) => (
                            <Sporkort
                                key={s.id}
                                spor={s}
                                brukt={brukt.includes(s.id)}
                                onClick={() => {
                                    lyd.play(s.id === skjerm.riktig ? 'correct' : 'incorrect');
                                    setBrukt([...brukt, s.id]);
                                }}
                            />
                        ))}
                </div>
            )}
            {siste && (
                <Svar tekst={skjerm.svar[siste]} bra={riktig}>
                    {riktig && <Videre onClick={onFerdig} />}
                </Svar>
            )}
        </Scene>
    );
}

function LaertSkjerm({ skjerm, spor, onFerdig }: Props<'laert'>) {
    const nytt = spor.find((s) => s.id === skjerm.spor)!;
    return (
        <Scene bilde={skjerm.bilde} utsnitt={skjerm.utsnitt} dempet>
            <div className="my-auto grid items-center gap-7 lg:grid-cols-[3fr_2fr] lg:gap-12">
                <div className="flex flex-col gap-4">
                    <Stor>{skjerm.tekst}</Stor>
                    <p className="max-w-2xl text-lg leading-relaxed text-white/90 sm:text-xl">
                        {skjerm.ekte}
                    </p>
                    {skjerm.mer && (
                        <a
                            href={lenke(skjerm.mer.url)}
                            target="_blank"
                            rel="noreferrer"
                            className="focus-ring max-w-2xl self-start rounded py-2 font-bold text-himmel underline underline-offset-4 hover:text-white"
                        >
                            {skjerm.mer.tekst}
                        </a>
                    )}
                </div>
                <motion.div
                    initial={{ opacity: 0, y: 60, rotate: -7 }}
                    animate={{ opacity: 1, y: 0, rotate: -2 }}
                    transition={{ type: 'spring', stiffness: 150, damping: 13, delay: 0.5 }}
                >
                    <p className="mb-2 font-extrabold text-gul">Nytt spor!</p>
                    <Sporkort spor={nytt} />
                </motion.div>
            </div>
            <Videre onClick={onFerdig}>Ta med sporet</Videre>
        </Scene>
    );
}
