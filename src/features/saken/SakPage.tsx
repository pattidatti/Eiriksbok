// Saken (`/test/saken`): prøveversjon av en ny form på læringsstiene. Hele skjermen, én ting om
// gangen. Hvorfor den er slik: docs/LEARNING_PATH_SAKEN.md
import { useEffect, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { ArrowLeft, Map as Kartikon, X } from 'lucide-react';
import { useStepSounds } from '../../hooks/useStepSounds';
import { useLayout } from '../../context/LayoutContext';
import { Sporikon, Sporkort } from './deler';
import { Dommen } from './Dommen';
import { Kart } from './Kart';
import { EMNER } from './emner';
import { Emnekart } from './Emnekart';
import { SkjermVis } from './Skjermer';
import type { Sak } from './typer';
import './saken.css';

interface Sted {
    /** 'kart', 'aapning', et stopp eller 'dommen'. */
    hvor: string;
    nr: number;
}
interface Lagret extends Sted {
    ferdig: string[];
    spor: string[];
}
const START: Lagret = { hvor: 'kart', nr: 0, ferdig: [], spor: [] };
const noekkel = (sak: Sak) => `laermeg-sak-${sak.id}`;

function les(sak: Sak): Lagret {
    try {
        return { ...START, ...JSON.parse(localStorage.getItem(noekkel(sak)) ?? '{}') };
    } catch {
        return START;
    }
}

function lagre(sak: Sak, stilling: Lagret) {
    try {
        localStorage.setItem(noekkel(sak), JSON.stringify(stilling));
    } catch {
        // Uten lagring virker saken likevel, den husker bare ikke til neste gang.
    }
}

const nyttSpor = (liste: string[], id: string) => (liste.includes(id) ? liste : [...liste, id]);

export function SakPage() {
    const { setHideHeader } = useLayout();
    useEffect(() => {
        setHideHeader(true);
        return () => setHideHeader(false);
    }, [setHideHeader]);
    const [sak, setSak] = useState<Sak | null>(null);
    return sak ? (
        <SakVis sak={sak} onUt={() => setSak(null)} />
    ) : (
        <div className="fixed inset-0 z-50">
            <Emnekart erLoest={(s) => les(s).ferdig.includes('dommen')} onSak={setSak} />
        </div>
    );
}

function SakVis({ sak, onUt }: { sak: Sak; onUt: () => void }) {
    const lyd = useStepSounds();
    const [stilling, setStilling] = useState(() => les(sak));
    const [visSpor, setVisSpor] = useState(false);
    const { hvor, nr, ferdig, spor } = stilling;

    useEffect(() => lagre(sak, stilling), [sak, stilling]);

    const stopp = sak.stopp.find((s) => s.id === hvor);
    const skjermer = hvor === 'aapning' ? sak.aapning : stopp?.skjermer;
    const skjerm = skjermer?.[nr];
    const gaaTil = (neste: Partial<Lagret>) => {
        lyd.play('select');
        setVisSpor(false);
        setStilling({ ...stilling, ...neste });
    };

    const videre = () => {
        const faatt = skjerm?.type === 'laert' ? nyttSpor(spor, skjerm.spor) : spor;
        if (skjermer && nr + 1 < skjermer.length) return gaaTil({ nr: nr + 1, spor: faatt });
        // Åpningen går rett inn i det første stoppet. Ellers ser eleven kartet mellom stoppene.
        if (hvor === 'aapning') return gaaTil({ hvor: sak.stopp[0].id, nr: 0 });
        gaaTil({ hvor: 'kart', nr: 0, spor: faatt, ferdig: nyttSpor(ferdig, hvor) });
    };
    // Lagres her, for saken lukkes før den rekker å gjøre det selv.
    const loest = () => {
        lagre(sak, { ...stilling, hvor: 'kart', nr: 0, ferdig: nyttSpor(ferdig, 'dommen') });
        onUt();
    };
    const saker = EMNER.find((e) => e.saker.some((s) => s.sak === sak))?.saker ?? [];
    const neste = saker[saker.findIndex((s) => s.sak === sak) + 1]?.tittel;
    const tilbake = () => gaaTil(nr > 0 ? { nr: nr - 1 } : { hvor: 'kart' });

    return (
        <MotionConfig reducedMotion="user">
            <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950">
                <AnimatePresence mode="wait" initial={false}>
                    <motion.main
                        key={`${hvor}-${nr}`}
                        className="absolute inset-0"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.22 }}
                    >
                        {skjerm ? (
                            <SkjermVis skjerm={skjerm} spor={sak.spor} onFerdig={videre} />
                        ) : hvor === 'dommen' ? (
                            <Dommen sak={sak} neste={neste} onFerdig={loest} />
                        ) : (
                            <Kart
                                sak={sak}
                                ferdig={ferdig}
                                onVelg={(id) => gaaTil({ hvor: id, nr: 0 })}
                            />
                        )}
                    </motion.main>
                </AnimatePresence>

                <header
                    className={`pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-2 p-3 text-white sm:px-5 *:pointer-events-auto ${skjerm?.type === 'vitne' ? 'max-lg:bg-[#17294d]' : ''}`}
                >
                    {hvor === 'kart' ? (
                        <button
                            type="button"
                            onClick={onUt}
                            className="focus-ring inline-flex h-12 items-center gap-2 rounded-full bg-slate-950/70 px-4 font-bold hover:bg-slate-950"
                        >
                            <ArrowLeft className="h-5 w-5" /> Alle sakene
                        </button>
                    ) : (
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                aria-label="Til kartet"
                                title="Til kartet"
                                onClick={() => gaaTil({ hvor: 'kart', nr: 0 })}
                                className="focus-ring flex h-12 w-12 items-center justify-center rounded-full bg-slate-950/70 hover:bg-slate-950"
                            >
                                <Kartikon className="h-5 w-5" />
                            </button>
                            {nr > 0 && (
                                <button
                                    type="button"
                                    aria-label="Ett skritt tilbake"
                                    title="Ett skritt tilbake"
                                    onClick={tilbake}
                                    className="focus-ring flex h-12 w-12 items-center justify-center rounded-full bg-slate-950/70 hover:bg-slate-950"
                                >
                                    <ArrowLeft className="h-5 w-5" />
                                </button>
                            )}
                        </div>
                    )}
                    {stopp && (
                        <div
                            role="img"
                            aria-label={`Skjerm ${nr + 1} av ${stopp.skjermer.length}`}
                            className="flex gap-1.5 rounded-full bg-slate-950/70 px-3 py-3 sm:px-4"
                        >
                            {stopp.skjermer.map((_, i) => (
                                <i
                                    key={i}
                                    className={`h-2.5 rounded-full transition-all ${i === nr ? 'w-7 bg-gul' : i < nr ? 'w-2.5 bg-gul' : 'w-2.5 bg-white/35'}`}
                                />
                            ))}
                        </div>
                    )}
                    <button
                        type="button"
                        aria-label={`Sporene dine: ${spor.length} av ${sak.spor.length}`}
                        aria-expanded={visSpor}
                        onClick={() => setVisSpor(!visSpor)}
                        className="focus-ring flex h-12 items-center gap-1.5 rounded-full bg-slate-950/70 px-3 hover:bg-slate-950"
                    >
                        {visSpor ? (
                            <X className="h-6 w-6" />
                        ) : (
                            <>
                                <span className="px-1 font-extrabold whitespace-nowrap sm:hidden">
                                    Spor {spor.length}/{sak.spor.length}
                                </span>
                                <span className="hidden gap-1.5 sm:flex">
                                    {sak.spor.map((s) => (
                                        <span
                                            key={s.id}
                                            className={`flex h-7 w-7 items-center justify-center rounded-full ${
                                                spor.includes(s.id)
                                                    ? 'bg-gul text-blekk'
                                                    : 'border-2 border-dashed border-white/40'
                                            }`}
                                        >
                                            {spor.includes(s.id) && (
                                                <Sporikon id={s.id} className="h-4 w-4" />
                                            )}
                                        </span>
                                    ))}
                                </span>
                            </>
                        )}
                    </button>
                </header>
                {visSpor && (
                    <div className="absolute top-17 right-3 z-20 flex w-[min(24rem,calc(100vw-1.5rem))] flex-col gap-2 rounded-flate bg-slate-950 p-4 text-white sm:right-5">
                        <h2 className="text-lg font-extrabold">Sporene dine</h2>
                        {spor.length === 0 && <p>Ingen ennå. Du får ett på hvert sted.</p>}
                        {sak.spor
                            .filter((s) => spor.includes(s.id))
                            .map((s) => (
                                <Sporkort key={s.id} spor={s} />
                            ))}
                        {ferdig.length > 0 && (
                            <button
                                type="button"
                                onClick={() => gaaTil(START)}
                                className="focus-ring min-h-11 self-start rounded font-bold text-himmel underline"
                            >
                                Start saken på nytt
                            </button>
                        )}
                    </div>
                )}
            </div>
        </MotionConfig>
    );
}
