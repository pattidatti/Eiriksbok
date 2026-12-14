import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Flame, RotateCcw, Sparkles, TrendingDown, TrendingUp, X } from 'lucide-react';

// Energistabelen: eleven går gjennom verdens energibruk fra 1800 til i dag, ett årstall om
// gangen. Før hver ny søyle tegnes, gjetter eleven om en eldre energikilde ble brukt mer eller
// mindre enn før - selv om en ny kilde var på vei inn. Søylene stables: ved, kull, olje, gass,
// vann og atom, sol og vind.
//
// Lyspære-øyeblikket: Ny energi har nesten aldri tatt over for den gamle. Den har kommet i
// tillegg. Verden brenner mer kull i dag enn noen gang, selv om både olje, gass, sol og vind
// har kommet til.

type Retning = 'opp' | 'ned';
type Fase = 'aktiv' | 'ferdig';
type KildeId = 'ved' | 'kull' | 'olje' | 'gass' | 'vannAtom' | 'solVind';

interface Aar {
    aar: string;
    // Energibruk i terawattimer (TWh) for hver kilde
    verdier: Record<KildeId, number>;
    sporsmal?: string;
    kilde?: KildeId;
    svar?: Retning;
    forklaring?: string;
}

interface EnergistabelenProps {
    title?: string;
    aar: Aar[];
    konklusjon?: string;
}

const KILDER: { id: KildeId; navn: string; farge: string }[] = [
    { id: 'ved', navn: 'Ved og planter', farge: '#a3a35c' },
    { id: 'kull', navn: 'Kull', farge: '#475569' },
    { id: 'olje', navn: 'Olje', farge: '#b45309' },
    { id: 'gass', navn: 'Gass', farge: '#0ea5e9' },
    { id: 'vannAtom', navn: 'Vann og atom', farge: '#6366f1' },
    { id: 'solVind', navn: 'Sol, vind og annet', farge: '#10b981' },
];

const HOYDE = 220;

const sum = (v: Record<KildeId, number>) => KILDER.reduce((s, k) => s + (v[k.id] || 0), 0);
const tall = (n: number) => Math.round(n).toLocaleString('nb-NO');

export function Energistabelen({
    title = 'Energistabelen',
    aar,
    konklusjon = 'Ny energi har nesten aldri tatt over for den gamle. Den har kommet i tillegg.',
}: EnergistabelenProps) {
    // indeks = årstallet som spørsmålet gjelder (1 og oppover). Årstall 0 vises fra start.
    const [indeks, setIndeks] = useState(1);
    const [svar, setSvar] = useState<Retning | null>(null);
    const [riktige, setRiktige] = useState(0);
    const [fase, setFase] = useState<Fase>('aktiv');

    const antallSpm = aar.length - 1;
    const maks = Math.max(...aar.map((a) => sum(a.verdier)));
    const synlige = fase === 'ferdig' ? aar.length : indeks + (svar ? 1 : 0);
    const naa = aar[Math.min(indeks, aar.length - 1)];
    const forrige = aar[Math.min(indeks, aar.length - 1) - 1];
    const sistSynlig = aar[synlige - 1];
    const kildeNavn = (id?: KildeId) => KILDER.find((k) => k.id === id)?.navn.toLowerCase() ?? '';

    const velg = (r: Retning) => {
        if (svar || fase === 'ferdig') return;
        setSvar(r);
        if (r === naa.svar) setRiktige((n) => n + 1);
    };

    const neste = () => {
        if (indeks >= antallSpm) {
            setFase('ferdig');
            return;
        }
        setIndeks((i) => i + 1);
        setSvar(null);
    };

    const reset = () => {
        setIndeks(1);
        setSvar(null);
        setRiktige(0);
        setFase('aktiv');
    };

    const riktig = svar !== null && svar === naa.svar;

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden my-6">
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
                <Flame className="w-5 h-5 text-amber-500 shrink-0" />
                <div>
                    <h3 className="font-semibold text-slate-800">{title}</h3>
                    <p className="text-sm text-slate-500">
                        Gjett om den gamle energikilden ble brukt mer eller mindre. Se søylen
                        vokse.
                    </p>
                </div>
            </div>

            <div className="p-5 grid gap-5 md:grid-cols-[1fr_200px]">
                {/* Søylediagram */}
                <div>
                    <div
                        className="flex items-end gap-2 sm:gap-3 border-b border-slate-300"
                        style={{ height: HOYDE }}
                    >
                        {aar.map((a, i) => {
                            const vis = i < synlige;
                            const total = sum(a.verdier);
                            return (
                                <div
                                    key={a.aar}
                                    className="flex-1 h-full flex flex-col justify-end items-center"
                                >
                                    {vis ? (
                                        <>
                                            <motion.span
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                transition={{ delay: 0.5 }}
                                                className="text-[10px] text-slate-500 mb-1 whitespace-nowrap"
                                            >
                                                {tall(total / 1000)}k
                                            </motion.span>
                                            <motion.div
                                                initial={{ height: 0 }}
                                                animate={{
                                                    height: Math.max(
                                                        3,
                                                        (total / maks) * (HOYDE - 24)
                                                    ),
                                                }}
                                                transition={{
                                                    type: 'spring',
                                                    stiffness: 90,
                                                    damping: 16,
                                                }}
                                                className="w-full max-w-[52px] rounded-t-md overflow-hidden flex flex-col-reverse"
                                            >
                                                {KILDER.map((k) => {
                                                    const v = a.verdier[k.id] || 0;
                                                    if (!v) return null;
                                                    const fokus =
                                                        i === synlige - 1 &&
                                                        svar &&
                                                        k.id === naa.kilde &&
                                                        fase === 'aktiv';
                                                    return (
                                                        <motion.div
                                                            key={k.id}
                                                            style={{
                                                                height: `${(v / total) * 100}%`,
                                                                backgroundColor: k.farge,
                                                            }}
                                                            animate={
                                                                fokus
                                                                    ? { opacity: [1, 0.55, 1] }
                                                                    : { opacity: 1 }
                                                            }
                                                            transition={
                                                                fokus
                                                                    ? { repeat: 2, duration: 0.6 }
                                                                    : {}
                                                            }
                                                        />
                                                    );
                                                })}
                                            </motion.div>
                                        </>
                                    ) : (
                                        <div className="w-full max-w-[52px] h-10 rounded-t-md border-2 border-dashed border-slate-200 flex items-center justify-center text-slate-300 text-lg font-bold">
                                            ?
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                    <div className="flex gap-2 sm:gap-3 mt-1">
                        {aar.map((a, i) => (
                            <div
                                key={a.aar}
                                className={`flex-1 text-center text-xs font-medium ${
                                    i === indeks && fase === 'aktiv'
                                        ? 'text-indigo-600'
                                        : 'text-slate-500'
                                }`}
                            >
                                {a.aar}
                            </div>
                        ))}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                        Tallene over søylene er tusen TWh energi i hele verden.
                    </p>
                </div>

                {/* Fargeforklaring for siste viste år */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm">
                    <p className="font-semibold text-slate-700 mb-2">
                        {sistSynlig.aar}, i TWh
                    </p>
                    <ul className="space-y-1">
                        {KILDER.map((k) => (
                            <li key={k.id} className="flex items-center gap-2">
                                <span
                                    className="w-3 h-3 rounded-sm shrink-0"
                                    style={{ backgroundColor: k.farge }}
                                />
                                <span className="flex-1 text-slate-600">{k.navn}</span>
                                <span className="tabular-nums text-slate-700">
                                    {tall(sistSynlig.verdier[k.id] || 0)}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            {/* Spørsmål og tilbakemelding - alltid til stede */}
            <div className="px-5 pb-4">
                <AnimatePresence mode="wait">
                    {fase === 'aktiv' ? (
                        <motion.div
                            key={`spm-${indeks}-${svar ?? 'x'}`}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className={`rounded-xl border px-4 py-3 ${
                                !svar
                                    ? 'bg-blue-50 border-blue-200'
                                    : riktig
                                      ? 'bg-emerald-50 border-emerald-200'
                                      : 'bg-rose-50 border-rose-200'
                            }`}
                        >
                            <p className="text-xs font-semibold text-slate-500 mb-1">
                                Spørsmål {indeks} av {antallSpm}: fra {forrige?.aar} til{' '}
                                {naa.aar}
                            </p>
                            <p className="text-slate-800 font-medium">{naa.sporsmal}</p>
                            {!svar ? (
                                <div className="flex flex-wrap gap-2 mt-3">
                                    <motion.button
                                        whileHover={{ scale: 1.04 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => velg('opp')}
                                        className="flex items-center gap-2 bg-white border border-slate-200 hover:border-emerald-400 rounded-full px-4 py-2 text-sm font-medium text-slate-700 shadow-sm"
                                    >
                                        <TrendingUp className="w-4 h-4 text-emerald-600" />
                                        Mer {kildeNavn(naa.kilde)}
                                    </motion.button>
                                    <motion.button
                                        whileHover={{ scale: 1.04 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => velg('ned')}
                                        className="flex items-center gap-2 bg-white border border-slate-200 hover:border-rose-400 rounded-full px-4 py-2 text-sm font-medium text-slate-700 shadow-sm"
                                    >
                                        <TrendingDown className="w-4 h-4 text-rose-600" />
                                        Mindre {kildeNavn(naa.kilde)}
                                    </motion.button>
                                </div>
                            ) : (
                                <div className="mt-2 flex items-start gap-2 text-sm">
                                    {riktig ? (
                                        <Check className="w-4 h-4 mt-0.5 text-emerald-600 shrink-0" />
                                    ) : (
                                        <X className="w-4 h-4 mt-0.5 text-rose-600 shrink-0" />
                                    )}
                                    <p className={riktig ? 'text-emerald-800' : 'text-rose-800'}>
                                        {riktig ? 'Riktig! ' : 'Ikke helt. '}
                                        {naa.forklaring} ({tall(forrige?.verdier[naa.kilde!] ?? 0)}{' '}
                                        → {tall(naa.verdier[naa.kilde!] ?? 0)} TWh)
                                    </p>
                                </div>
                            )}
                        </motion.div>
                    ) : (
                        <motion.div
                            key="ferdig"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ type: 'spring', stiffness: 200, damping: 14 }}
                            className="rounded-xl border bg-emerald-50 border-emerald-200 px-4 py-3"
                        >
                            <div className="flex items-center gap-2 text-emerald-800 font-semibold">
                                <motion.span
                                    animate={{ rotate: [0, 20, -20, 0] }}
                                    transition={{ duration: 0.8 }}
                                >
                                    <Sparkles className="w-5 h-5" />
                                </motion.span>
                                Ferdig! Du hadde {riktige} av {antallSpm} riktige.
                            </div>
                            <p className="text-sm text-emerald-800 mt-1">{konklusjon}</p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Kontrollrad */}
            <div className="px-5 pb-5 flex items-center justify-between">
                {fase === 'aktiv' ? (
                    <button
                        onClick={neste}
                        disabled={!svar}
                        className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-full px-6 py-2 text-sm font-medium"
                    >
                        {indeks >= antallSpm ? 'Se hele bildet' : 'Neste årstall'}
                    </button>
                ) : (
                    <span />
                )}
                <button
                    onClick={reset}
                    className="flex items-center gap-1 text-slate-400 hover:text-slate-600 text-sm"
                >
                    <RotateCcw className="w-4 h-4" />
                    Tilbakestill
                </button>
            </div>
        </div>
    );
}
