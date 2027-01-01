// Lab: fordel makten. Eleven deler ut ti biter makt, lar det gå ett år og ser hva som skjer.
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Hourglass, Minus, Plus } from 'lucide-react';
import { useStepSounds } from '../../../hooks/useStepSounds';
import { Labramme, Svar, Videre } from '../deler';
import { Figur } from '../Figur';
import { ettAar, MAKT, type Aar, type Fordeling, type Makthaver } from '../regler';

const HVEM: {
    id: Makthaver;
    navn: string;
    hvem: string;
    drakt: string;
    kant: string;
    hode: 'haar' | 'krans' | 'skaut';
}[] = [
    {
        id: 'konsul1',
        navn: 'Konsul',
        hvem: 'leder i ett år',
        drakt: '#f4ead6',
        kant: '#8d2f6b',
        hode: 'haar',
    },
    {
        id: 'konsul2',
        navn: 'Konsul',
        hvem: 'leder i ett år',
        drakt: '#f4ead6',
        kant: '#8d2f6b',
        hode: 'haar',
    },
    {
        id: 'senat',
        navn: 'Senatet',
        hvem: 'rike menn',
        drakt: '#fff',
        kant: '#c8452f',
        hode: 'krans',
    },
    {
        id: 'folk',
        navn: 'Folket',
        hvem: 'bønder og soldater',
        drakt: '#a8764a',
        kant: '#7d5330',
        hode: 'skaut',
    },
];
const TOM: Fordeling = { konsul1: 0, konsul2: 0, senat: 0, folk: 0 };
/** Høyden på én bit makt i tegningen. */
const BIT = 15;

export function Makt({ onFerdig }: { onFerdig: () => void }) {
    const lyd = useStepSounds();
    const [f, setF] = useState(TOM);
    const [aar, setAar] = useState<Aar | null>(null);
    const igjen = MAKT - Object.values(f).reduce((a, b) => a + b, 0);

    const gi = (id: Makthaver, n: number) => {
        if (aar?.holdt || (n > 0 ? igjen === 0 : f[id] === 0)) return;
        lyd.play(n > 0 ? 'pick' : 'drop');
        setF({ ...f, [id]: f[id] + n });
        setAar(null);
    };
    const proev = () => {
        const svar = ettAar(f);
        lyd.play(svar.holdt ? 'complete' : 'incorrect');
        setAar(svar);
    };

    return (
        <Labramme
            oppgave="Del ut makten. Hvem skal få bestemme i Roma?"
            bunn={
                aar ? (
                    <Svar tekst={aar.tekst} bra={aar.holdt}>
                        {aar.holdt ? (
                            <Videre onClick={onFerdig} />
                        ) : (
                            <span className="shrink-0 font-bold text-dempet">
                                Flytt på makten og prøv igjen
                            </span>
                        )}
                    </Svar>
                ) : igjen > 0 ? (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                        <span className="text-lg font-bold">Makt igjen: {igjen}</span>
                        <span className="flex flex-wrap gap-1" aria-hidden="true">
                            {Array.from({ length: igjen }, (_, i) => (
                                <span
                                    key={i}
                                    className="h-6 w-6 rounded-full border-2 border-[#b98500] bg-gul"
                                />
                            ))}
                        </span>
                    </div>
                ) : (
                    <button
                        type="button"
                        onClick={proev}
                        className="pressable focus-ring inline-flex min-h-14 items-center gap-2 self-start rounded-full bg-gul px-8 text-lg font-extrabold text-blekk"
                    >
                        <Hourglass className="h-5 w-5" strokeWidth={3} />
                        La det gå ett år
                    </button>
                )
            }
        >
            <div className="grid grid-cols-4 items-end gap-1.5 sm:gap-4">
                {HVEM.map((h, i) => {
                    const paaTopp = aar?.hvem === h.id;
                    const hoyde = f[h.id] * BIT;
                    return (
                        <div key={h.id} className="flex flex-col items-center">
                            <button
                                type="button"
                                onClick={() => gi(h.id, 1)}
                                aria-label={`Gi makt til ${h.navn.toLowerCase()} ${i < 2 ? i + 1 : ''}. Har ${f[h.id]}`}
                                className="focus-ring relative w-full cursor-pointer rounded-bilde hover:bg-white/5"
                            >
                                <svg
                                    viewBox="0 0 120 262"
                                    className="mx-auto block h-[min(46vh,22rem)] w-full"
                                    aria-hidden="true"
                                >
                                    {Array.from({ length: f[h.id] }, (_, n) => (
                                        <motion.rect
                                            key={n}
                                            x="26"
                                            y={240 - (n + 1) * BIT}
                                            width="68"
                                            height={BIT - 2}
                                            rx="5"
                                            fill="#ffd34d"
                                            stroke="#b98500"
                                            strokeWidth="2"
                                            initial={{ opacity: 0, translateY: -30 }}
                                            animate={{ opacity: 1, translateY: 0 }}
                                        />
                                    ))}
                                    <rect
                                        x="12"
                                        y="240"
                                        width="96"
                                        height="14"
                                        rx="3"
                                        fill="#e9dfca"
                                    />
                                    <rect
                                        x="4"
                                        y="252"
                                        width="112"
                                        height="10"
                                        rx="3"
                                        fill="#cdbf9f"
                                    />
                                    <motion.g
                                        initial={false}
                                        animate={{
                                            x: paaTopp && aar?.hva === 'gaar' ? 150 : 60,
                                            y: 240 - hoyde,
                                            opacity: paaTopp && aar?.hva === 'gaar' ? 0 : 1,
                                        }}
                                        transition={{ type: 'spring', stiffness: 160, damping: 20 }}
                                    >
                                        <Figur
                                            drakt={h.drakt}
                                            kant={h.kant}
                                            hode={
                                                paaTopp && aar?.hva === 'krone' ? 'krone' : h.hode
                                            }
                                        />
                                    </motion.g>
                                </svg>
                                {igjen === MAKT && i === 0 && (
                                    <motion.span
                                        aria-hidden="true"
                                        className="absolute top-[32%] left-1/2 rounded-full bg-gul px-3 py-1 text-sm font-extrabold whitespace-nowrap text-blekk"
                                        style={{ x: '-50%' }}
                                        animate={{ y: [0, -8, 0] }}
                                        transition={{ repeat: Infinity, duration: 1.1 }}
                                    >
                                        Trykk her
                                    </motion.span>
                                )}
                            </button>
                            <span className="mt-1 text-center leading-tight font-extrabold sm:text-lg">
                                {h.navn}
                            </span>
                            <span className="min-h-9 text-center text-sm leading-tight text-himmel sm:min-h-0">
                                {h.hvem}
                            </span>
                            <span className="mt-1.5 flex items-center gap-1">
                                <button
                                    type="button"
                                    aria-label="Ta bort makt"
                                    disabled={f[h.id] === 0 || aar?.holdt}
                                    onClick={() => gi(h.id, -1)}
                                    className="focus-ring flex h-10 w-10 items-center justify-center rounded-full bg-white/15 disabled:opacity-30"
                                >
                                    <Minus className="h-5 w-5" strokeWidth={3} />
                                </button>
                                <button
                                    type="button"
                                    aria-label="Gi makt"
                                    disabled={igjen === 0 || aar?.holdt}
                                    onClick={() => gi(h.id, 1)}
                                    className="focus-ring flex h-10 w-10 items-center justify-center rounded-full bg-white/15 disabled:opacity-30"
                                >
                                    <Plus className="h-5 w-5" strokeWidth={3} />
                                </button>
                            </span>
                        </div>
                    );
                })}
            </div>
        </Labramme>
    );
}
