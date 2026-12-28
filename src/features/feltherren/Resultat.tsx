// Når slaget er over: en plate på bordet med stjerner, én setning om hvorfor, og én stor knapp.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Check, Film, Home, Lightbulb, Medal, RotateCcw, X } from 'lucide-react';
import { Stjerner } from './bord';
import type { Dom } from './dom';
import { LYD } from './lyd';
import type { SlagData } from './slagene';

/** Øvelsene i leiren eleven er i. */
export interface Framdrift {
    leir: string;
    klart: boolean[];
    /** Den eleven nettopp spilte. */
    nr: number;
}

interface Props {
    vant: boolean;
    tekst: string;
    /** Bare i de store slagene. */
    slag?: { dom: Dom; data: SlagData };
    /** Den nye graden, hvis eleven ble forfremmet. */
    grad?: string;
    framdrift?: Framdrift;
    onIgjen: () => void;
    /** Se slaget om igjen. */
    onSe: () => void;
    onTriks: () => void;
    onNeste: () => void;
    onMeny: () => void;
}

export function Resultat({
    vant,
    tekst,
    slag,
    grad,
    framdrift,
    onIgjen,
    onSe,
    onTriks,
    onNeste,
    onMeny,
}: Props) {
    const [historie, setHistorie] = useState(false);
    const antall = slag?.dom.stjerner ?? 0;
    useEffect(() => {
        const ventere = Array.from({ length: antall }, (_, i) =>
            setTimeout(() => LYD.stjerne(i), 450 + i * 330)
        );
        return () => ventere.forEach(clearTimeout);
    }, [antall]);
    const lenke = slag?.data.historie?.lenke;
    return (
        <div
            className={`absolute inset-0 z-20 flex justify-center p-3 ${slag ? 'items-center bg-black/35' : 'items-end pb-10 max-lg:pb-3'}`}
        >
            <div
                role="dialog"
                aria-label={vant ? 'Du vant' : 'Ikke denne gangen'}
                className="fh-plate fh-lite max-h-full w-full max-w-xl overflow-y-auto px-7 py-5 text-center"
            >
                {historie ? (
                    <div className="flex flex-col gap-3 text-left text-lg leading-snug">
                        <h2 className="text-2xl font-extrabold">Det som skjedde på ekte</h2>
                        {slag!.data.historie!.tekst.map((t) => (
                            <p key={t}>{t}</p>
                        ))}
                        {lenke && (
                            <Link to={lenke.til} className="font-bold underline">
                                {lenke.tekst}
                            </Link>
                        )}
                        <button
                            type="button"
                            className="fh-knapp fh-tre self-center"
                            onClick={() => setHistorie(false)}
                        >
                            Tilbake
                        </button>
                    </div>
                ) : (
                    <>
                        {slag && vant && <Stjerner antall={antall} stor />}
                        <h2 className="mt-1 text-4xl font-extrabold">
                            {vant ? (slag ? 'Seier!' : 'Bra!') : slag ? 'De vant' : 'Nesten!'}
                        </h2>
                        <p className="mt-2 text-xl leading-snug font-semibold">{tekst}</p>
                        {framdrift && vant && (
                            <p
                                className="fh-framdrift"
                                aria-label={`${framdrift.klart.filter(Boolean).length} av ${framdrift.klart.length} øvelser klart i ${framdrift.leir}`}
                            >
                                {framdrift.klart.map((klart, i) => (
                                    <i
                                        key={i}
                                        className={`${klart ? 'klar' : ''} ${i === framdrift.nr ? 'naa' : ''}`}
                                    >
                                        {klart && <Check size={18} strokeWidth={4} />}
                                    </i>
                                ))}
                            </p>
                        )}
                        {grad && (
                            <p className="fh-forfremmet">
                                <Medal size={26} /> Du er nå {grad.toLowerCase()}!
                            </p>
                        )}
                        {slag && vant && (
                            <ul className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-1 text-base font-bold">
                                {(
                                    [
                                        [true, 'Vant slaget'],
                                        [slag.dom.halvIgjen, 'Halve hæren igjen'],
                                        [slag.dom.maalNaadd, slag.data.maal.tekst],
                                    ] as const
                                ).map(([ok, t]) => (
                                    <li
                                        key={t}
                                        className={`flex items-center gap-1 ${ok ? '' : 'opacity-60'}`}
                                    >
                                        {ok ? (
                                            <Check
                                                size={19}
                                                strokeWidth={3.5}
                                                aria-label="Klart:"
                                            />
                                        ) : (
                                            <X size={19} strokeWidth={3} aria-label="Ikke klart:" />
                                        )}
                                        {t}
                                    </li>
                                ))}
                            </ul>
                        )}
                        <div className="mt-5 flex items-center justify-center gap-4">
                            <button
                                type="button"
                                aria-label="Til kartet"
                                title="Til kartet"
                                className="fh-rund"
                                onClick={onMeny}
                            >
                                <Home size={22} />
                            </button>
                            {!vant && slag?.data.triks && (
                                <button type="button" className="fh-rund" onClick={onTriks}>
                                    <Lightbulb size={22} /> Vis et triks
                                </button>
                            )}
                            {vant && (
                                <button
                                    type="button"
                                    aria-label="Spill igjen"
                                    title="Spill igjen"
                                    className="fh-rund"
                                    onClick={onIgjen}
                                >
                                    <RotateCcw size={22} />
                                </button>
                            )}
                            <button
                                type="button"
                                autoFocus
                                className="fh-knapp"
                                onClick={vant ? onNeste : onIgjen}
                            >
                                {vant ? 'Neste' : 'Prøv igjen'}
                            </button>
                        </div>
                        {slag && (
                            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-7 *:inline-flex *:min-h-10 *:cursor-pointer *:items-center *:gap-2 *:font-bold *:underline">
                                <button type="button" onClick={onSe}>
                                    <Film size={19} /> Se slaget om igjen
                                </button>
                                {slag.data.historie && (
                                    <button type="button" onClick={() => setHistorie(true)}>
                                        <BookOpen size={19} /> Hva skjedde på ekte?
                                    </button>
                                )}
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
