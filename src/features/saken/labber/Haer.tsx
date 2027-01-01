// Lab: vinn hæren. Eleven er general og må få soldatene over på sin side før marsjen.
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Flag } from 'lucide-react';
import { useStepSounds } from '../../../hooks/useStepSounds';
import { Labramme, Svar, Videre } from '../deler';
import { Figur } from '../Figur';
import { GAVER, lojale, NOK, SOLDATER } from '../regler';

const ROMA = '#5d7fb8';
const DEG = '#c8452f';
/** De blir ikke med i rekkefølge, men litt her og der. */
const TUR = Array.from({ length: SOLDATER }, (_, i) => (i * 17 + 5) % SOLDATER);

export function Haer({ onFerdig }: { onFerdig: () => void }) {
    const lyd = useStepSounds();
    const [gitt, setGitt] = useState<string[]>([]);
    const [melding, setMelding] = useState<string | null>(null);
    const [marsj, setMarsj] = useState<'nei' | 'ja' | null>(null);
    const dine = lojale(gitt);

    const gi = (id: string) => {
        const gave = GAVER.find((g) => g.id === id)!;
        lyd.play(gave.gir > 5 ? 'correct' : 'pick');
        setGitt([...gitt, id]);
        setMelding(gave.svar);
        setMarsj(null);
    };
    const gaa = () => {
        const ja = dine >= NOK;
        lyd.play(ja ? 'complete' : 'incorrect');
        setMarsj(ja ? 'ja' : 'nei');
        setMelding(
            ja
                ? 'De går! Soldatene marsjerer mot sin egen by, fordi du ba dem om det.'
                : `Bare ${dine} av ${SOLDATER} blir med. Resten roper: «Hva har du gjort for oss?»`
        );
    };

    return (
        <Labramme
            oppgave="Få soldatene over på din side. Så marsjerer du mot Roma."
            bunn={
                melding && (
                    <Svar tekst={melding} bra={marsj === 'ja'}>
                        {marsj === 'ja' && <Videre onClick={onFerdig} />}
                    </Svar>
                )
            }
        >
            <div className="grid items-center gap-4 lg:grid-cols-[1fr_17rem]">
                <div className="overflow-hidden rounded-flate">
                    <svg
                        viewBox="0 0 640 330"
                        className="block max-h-[50vh] w-full"
                        role="img"
                        aria-label={`${dine} av ${SOLDATER} soldater følger deg`}
                    >
                        <rect width="640" height="330" fill="#f3cf97" />
                        <path d="M0 86 Q170 40 330 78 T640 60 V330 H0Z" fill="#b9a45f" />
                        <path d="M0 112 Q200 84 420 106 T640 96 V330 H0Z" fill="#98a552" />
                        <g
                            transform="translate(548 76)"
                            fill="#fffaf0"
                            stroke="#8a744a"
                            strokeWidth="2.5"
                        >
                            <path d="M-44 0 V-30 H-30 V-48 H-8 V-26 L8 -44 L24 -26 V0Z" />
                            <path d="M-70 4 V-14 H64 V4Z" fill="#c0603a" />
                        </g>
                        <text
                            x="548"
                            y="102"
                            textAnchor="middle"
                            fontWeight="800"
                            fontSize="17"
                            fill="#10203f"
                        >
                            Roma
                        </text>
                        <motion.g
                            initial={false}
                            animate={
                                marsj === 'ja'
                                    ? { x: 190, y: -138, scale: 0.3 }
                                    : { x: 0, y: 0, scale: 1 }
                            }
                            transition={{ duration: marsj === 'ja' ? 2.6 : 0.4, ease: 'easeInOut' }}
                        >
                            {TUR.map((tur, i) => {
                                const rad = Math.floor(i / 10);
                                const med = tur < dine;
                                return (
                                    <motion.g
                                        key={i}
                                        initial={false}
                                        animate={
                                            marsj === 'nei' && !med
                                                ? { rotate: [0, -7, 7, -7, 0] }
                                                : { y: med ? [0, -9, 0] : 0 }
                                        }
                                        transition={{ duration: 0.5, delay: (tur % 9) * 0.04 }}
                                    >
                                        <g
                                            transform={`translate(${52 + (i % 10) * 58 + (rad % 2) * 14} ${182 + rad * 45}) scale(0.66)`}
                                        >
                                            <Figur
                                                drakt="#8a4b36"
                                                hode="hjelm"
                                                skjold={med ? DEG : ROMA}
                                            />
                                        </g>
                                    </motion.g>
                                );
                            })}
                        </motion.g>
                    </svg>
                    <div className="flex items-center justify-between gap-3 bg-blekk px-4 py-2 font-bold">
                        <span className="flex items-center gap-2">
                            <i className="h-4 w-4 rounded" style={{ background: DEG }} /> Følger
                            deg: {dine}
                        </span>
                        <span className="flex items-center gap-2">
                            <i className="h-4 w-4 rounded" style={{ background: ROMA }} /> Følger
                            Roma: {SOLDATER - dine}
                        </span>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
                    {GAVER.map((g) => {
                        const brukt = gitt.includes(g.id);
                        return (
                            <button
                                key={g.id}
                                type="button"
                                disabled={brukt || marsj === 'ja'}
                                onClick={() => gi(g.id)}
                                className="pressable focus-ring flex min-h-13 items-center justify-between gap-2 rounded-bilde bg-white px-4 py-2 text-left leading-tight font-bold text-blekk hover:bg-pille disabled:bg-white/20 disabled:text-white"
                            >
                                {g.navn}
                                {brukt && <Check className="h-5 w-5 shrink-0" strokeWidth={3} />}
                            </button>
                        );
                    })}
                    <button
                        type="button"
                        disabled={marsj === 'ja'}
                        onClick={gaa}
                        className="pressable focus-ring col-span-2 inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-gul px-5 text-lg font-extrabold text-blekk disabled:opacity-40 lg:col-span-1"
                    >
                        <Flag className="h-5 w-5" strokeWidth={3} />
                        Marsjer mot Roma
                    </button>
                </div>
            </div>
        </Labramme>
    );
}
