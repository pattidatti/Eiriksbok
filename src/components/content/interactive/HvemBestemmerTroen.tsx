import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Check, Compass, Heart, RotateCcw, Sparkles, X } from 'lucide-react';

// HvemBestemmerTroen: eleven møter seks personer som tror eller gjør noe åndelig. For hver
// person velger eleven hvem som bestemmer: noe utenfor personen (en lære, en hellig skrift,
// en leder) eller personen selv (det som føles riktig). To av kortene er laget for å overraske:
// en nyreligiøs bevegelse med en streng guru, og et kirkemedlem som plukker fritt.
//
// Lyspære-øyeblikket: Det som skiller nyreligiøsitet fra de etablerte religionene er ikke hva
// folk gjør (be, meditere, synge), men hvem som bestemmer. I mye nyreligiøsitet er det deg selv.

type Svar = 'ytre' | 'indre';
type Fase = 'aktiv' | 'ferdig';

interface Person {
    navn: string;
    tekst: string;
    svar: Svar;
    forklaring: string;
}

interface HvemBestemmerTroenProps {
    title?: string;
    personer: Person[];
    konklusjon?: string;
}

const KNAPPER: { id: Svar; tittel: string; under: string }[] = [
    { id: 'ytre', tittel: 'Noe utenfor meg', under: 'En lære, en hellig bok, en leder' },
    { id: 'indre', tittel: 'Meg selv', under: 'Det som føles riktig for meg' },
];

export function HvemBestemmerTroen({
    title = 'Hvem bestemmer troen?',
    personer,
    konklusjon = 'Det som skiller nyreligiøsitet fra de gamle religionene er ikke hva folk gjør, men hvem som bestemmer. I mye nyreligiøsitet er det du selv.',
}: HvemBestemmerTroenProps) {
    const [indeks, setIndeks] = useState(0);
    const [valgt, setValgt] = useState<Svar | null>(null);
    const [plassert, setPlassert] = useState<{ navn: string; svar: Svar; riktig: boolean }[]>([]);
    const [fase, setFase] = useState<Fase>('aktiv');

    const person = personer[Math.min(indeks, personer.length - 1)];
    const riktige = plassert.filter((p) => p.riktig).length;

    const velg = (s: Svar) => {
        if (valgt || fase === 'ferdig') return;
        setValgt(s);
        setPlassert((p) => [...p, { navn: person.navn, svar: person.svar, riktig: s === person.svar }]);
    };

    const neste = () => {
        if (indeks >= personer.length - 1) {
            setFase('ferdig');
            return;
        }
        setIndeks((i) => i + 1);
        setValgt(null);
    };

    const nullstill = () => {
        setIndeks(0);
        setValgt(null);
        setPlassert([]);
        setFase('aktiv');
    };

    const kolonne = (s: Svar) => (
        <div
            className={`flex-1 rounded-xl border p-3 min-h-[72px] ${
                s === 'ytre' ? 'bg-blue-50 border-blue-200' : 'bg-amber-50 border-amber-200'
            }`}
        >
            <div
                className={`flex items-center gap-1.5 text-xs font-semibold mb-2 ${
                    s === 'ytre' ? 'text-blue-700' : 'text-amber-700'
                }`}
            >
                {s === 'ytre' ? <BookOpen className="w-3.5 h-3.5" /> : <Heart className="w-3.5 h-3.5" />}
                {s === 'ytre' ? 'Noe utenfor bestemmer' : 'Personen selv bestemmer'}
            </div>
            <div className="flex flex-wrap gap-1.5">
                <AnimatePresence>
                    {plassert
                        .filter((p) => p.svar === s)
                        .map((p) => (
                            <motion.span
                                key={p.navn}
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                                className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-xs text-slate-700 shadow-sm"
                            >
                                {p.riktig ? (
                                    <Check className="w-3 h-3 text-emerald-500" />
                                ) : (
                                    <X className="w-3 h-3 text-rose-500" />
                                )}
                                {p.navn}
                            </motion.span>
                        ))}
                </AnimatePresence>
            </div>
        </div>
    );

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden my-8">
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                <Compass className="w-5 h-5 text-indigo-500 shrink-0" />
                <div className="flex-1">
                    <h3 className="font-semibold text-slate-800">{title}</h3>
                    <p className="text-sm text-slate-500">
                        Les om personen. Hvem bestemmer hva hen tror og gjør?
                    </p>
                </div>
                <div className="flex gap-1">
                    {personer.map((_, i) => (
                        <motion.span
                            key={i}
                            animate={{ scale: i === indeks && fase === 'aktiv' ? 1.3 : 1 }}
                            className={`w-2 h-2 rounded-full ${
                                i < plassert.length
                                    ? plassert[i].riktig
                                        ? 'bg-emerald-400'
                                        : 'bg-rose-400'
                                    : 'bg-slate-200'
                            }`}
                        />
                    ))}
                </div>
            </div>

            {/* Interaksjonsflate */}
            <div className="p-5 sm:p-6">
                <AnimatePresence mode="wait">
                    {fase === 'aktiv' ? (
                        <motion.div
                            key={indeks}
                            initial={{ opacity: 0, x: 30 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -30 }}
                            transition={{ duration: 0.25 }}
                        >
                            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 mb-4">
                                <div className="text-xs font-semibold text-indigo-600 mb-1">
                                    {indeks + 1} av {personer.length}: {person.navn}
                                </div>
                                <p className="text-slate-800 leading-relaxed">{person.tekst}</p>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {KNAPPER.map((k) => {
                                    const erValgt = valgt === k.id;
                                    const erRiktig = valgt !== null && k.id === person.svar;
                                    return (
                                        <motion.button
                                            key={k.id}
                                            whileHover={valgt ? undefined : { scale: 1.02 }}
                                            whileTap={valgt ? undefined : { scale: 0.97 }}
                                            animate={
                                                erValgt && !erRiktig
                                                    ? { x: [0, -6, 6, -4, 4, 0] }
                                                    : { x: 0 }
                                            }
                                            onClick={() => velg(k.id)}
                                            disabled={valgt !== null}
                                            className={`text-left rounded-xl border px-4 py-3 shadow-sm ${
                                                erRiktig
                                                    ? 'bg-emerald-50 border-emerald-300'
                                                    : erValgt
                                                      ? 'bg-rose-50 border-rose-300'
                                                      : valgt
                                                        ? 'bg-white border-slate-200 opacity-60'
                                                        : 'bg-white border-slate-200 hover:shadow-md hover:border-indigo-300'
                                            }`}
                                        >
                                            <div className="flex items-center gap-2 font-semibold text-slate-800">
                                                {k.id === 'ytre' ? (
                                                    <BookOpen className="w-4 h-4 text-blue-500" />
                                                ) : (
                                                    <Heart className="w-4 h-4 text-amber-500" />
                                                )}
                                                {k.tittel}
                                            </div>
                                            <div className="text-xs text-slate-500 mt-0.5">{k.under}</div>
                                        </motion.button>
                                    );
                                })}
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="ferdig"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                            className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-emerald-800"
                        >
                            <div className="flex items-center gap-2 font-semibold mb-1">
                                <motion.span
                                    animate={{ rotate: [0, 20, -20, 0], scale: [1, 1.3, 1] }}
                                    transition={{ duration: 0.8 }}
                                >
                                    <Sparkles className="w-5 h-5 text-emerald-500" />
                                </motion.span>
                                Du plasserte {riktige} av {personer.length} riktig
                            </div>
                            <p className="text-sm leading-relaxed">{konklusjon}</p>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Kolonnene fylles etter hvert */}
                <div className="flex flex-col sm:flex-row gap-3 mt-4">
                    {kolonne('ytre')}
                    {kolonne('indre')}
                </div>
            </div>

            {/* Feedback-sone: alltid til stede */}
            <div className="mx-5 sm:mx-6 mb-4 min-h-[52px]">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={fase === 'ferdig' ? 'slutt' : valgt ? `svar-${indeks}` : `tom-${indeks}`}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className={`px-4 py-3 rounded-lg border text-sm ${
                            fase === 'ferdig'
                                ? 'bg-blue-50 border-blue-200 text-blue-700'
                                : !valgt
                                  ? 'bg-slate-50 border-slate-200 text-slate-500'
                                  : valgt === person.svar
                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                    : 'bg-rose-50 border-rose-200 text-rose-700'
                        }`}
                    >
                        {fase === 'ferdig'
                            ? 'Se på kolonnene: Både gamle og nye religioner finnes på begge sider. Det er hvem som bestemmer som skiller dem.'
                            : !valgt
                              ? 'Velg ett av de to svarene over.'
                              : `${valgt === person.svar ? 'Riktig! ' : 'Ikke helt. '}${person.forklaring}`}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Kontrollrad */}
            <div className="px-5 sm:px-6 pb-5 flex items-center justify-between">
                {fase === 'aktiv' ? (
                    <button
                        onClick={neste}
                        disabled={!valgt}
                        className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:hover:bg-indigo-600 text-white rounded-full px-6 py-2 text-sm font-medium"
                    >
                        {indeks >= personer.length - 1 ? 'Se resultatet' : 'Neste person'}
                    </button>
                ) : (
                    <span className="text-sm text-slate-500">Ferdig!</span>
                )}
                <button
                    onClick={nullstill}
                    className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full px-4 py-2 text-sm"
                >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Tilbakestill
                </button>
            </div>
        </div>
    );
}
