import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    BookOpen,
    Check,
    Circle,
    Coins,
    Minus,
    Plus,
    RotateCcw,
    Sparkles,
    Users,
    X,
} from 'lucide-react';

// Kapitalfordeler: eleven fordeler seks poeng på tre typer kapital (penger, kultur og kontakter)
// for to elever, Maja og Sander, og ser hvilke dører på veien mot utdanning som åpner seg.
// Bygger på Bourdieus tre former for kapital (SNL: Olsen mfl. 2025; Kjølsrød mfl. 2025) og
// SSB-funnet om at foreldrenes utdanning gir større karakterforskjeller enn inntekten
// (Ekren og Arnesen 2022).
//
// Lyspære-øyeblikket: Klasse handler ikke bare om penger. Kunnskap og kontakter hjemmefra åpner
// også dører, og de kan veie like tungt som penger.

type Kapital = 'okonomisk' | 'kulturell' | 'sosial';
type PersonId = 'maja' | 'sander';
type Fase = 'aktiv' | 'ferdig';

type Fordeling = Record<Kapital, number>;

interface KapitalfordelerProps {
    title?: string;
}

const BUDSJETT = 6;
const MAKS = 3;

interface KapitalInfo {
    id: Kapital;
    navn: string;
    forklaring: string;
    Ikon: typeof Coins;
    farge: string;
    prikk: string;
}

const KAPITALER: KapitalInfo[] = [
    {
        id: 'okonomisk',
        navn: 'Penger',
        forklaring: 'inntekt, sparepenger, bolig',
        Ikon: Coins,
        farge: 'text-amber-600',
        prikk: 'bg-amber-400',
    },
    {
        id: 'kulturell',
        navn: 'Kultur',
        forklaring: 'bøker, språk, kunnskap om skolen',
        Ikon: BookOpen,
        farge: 'text-indigo-600',
        prikk: 'bg-indigo-400',
    },
    {
        id: 'sosial',
        navn: 'Kontakter',
        forklaring: 'folk familien kjenner',
        Ikon: Users,
        farge: 'text-emerald-600',
        prikk: 'bg-emerald-400',
    },
];

interface Dor {
    id: string;
    tekst: string;
    krav: Kapital;
    niva: number;
}

const DORER: Dor[] = [
    {
        id: 'lekser',
        tekst: 'Hjelp med matteleksene hjemme',
        krav: 'kulturell',
        niva: 2,
    },
    {
        id: 'hjemme',
        tekst: 'Føler seg hjemme på skolen',
        krav: 'kulturell',
        niva: 3,
    },
    {
        id: 'rad',
        tekst: 'Råd om studievalg fra en som har gått veien',
        krav: 'sosial',
        niva: 2,
    },
    {
        id: 'sommerjobb',
        tekst: 'Sommerjobb i drømmeyrket via en bekjent',
        krav: 'sosial',
        niva: 3,
    },
    {
        id: 'flytte',
        tekst: 'Råd til å flytte til en studieby',
        krav: 'okonomisk',
        niva: 2,
    },
];

interface Oppdrag {
    id: string;
    tekst: string;
    sjekk: (m: Fordeling, s: Fordeling) => boolean;
}

const antallApne = (f: Fordeling) => DORER.filter((d) => f[d.krav] >= d.niva).length;

const OPPDRAG: Oppdrag[] = [
    {
        id: 'rik',
        tekst: 'Gi Maja mest mulig penger, men la Sander åpne flere dører enn henne.',
        sjekk: (m, s) => m.okonomisk === MAKS && antallApne(s) > antallApne(m),
    },
    {
        id: 'likt',
        tekst: 'Gi dem like mye penger, men la dem få ulikt antall åpne dører.',
        sjekk: (m, s) => m.okonomisk === s.okonomisk && antallApne(m) !== antallApne(s),
    },
    {
        id: 'blakk',
        tekst: 'Gi Sander null penger, men la ham åpne minst fire av fem dører.',
        sjekk: (_m, s) => s.okonomisk === 0 && antallApne(s) >= 4,
    },
];

const START: Fordeling = { okonomisk: 2, kulturell: 2, sosial: 2 };

const NOYTRAL = 'Maja og Sander starter helt likt. Flytt poengene med + og - og se hva som skjer.';

const brukt = (f: Fordeling) => f.okonomisk + f.kulturell + f.sosial;

export function Kapitalfordeler({ title = 'Fordel kapitalen' }: KapitalfordelerProps) {
    const [maja, setMaja] = useState<Fordeling>(START);
    const [sander, setSander] = useState<Fordeling>(START);
    const [klart, setKlart] = useState<string[]>([]);
    const [feedback, setFeedback] = useState<string>(NOYTRAL);
    const [fase, setFase] = useState<Fase>('aktiv');
    const [nyttKlart, setNyttKlart] = useState<string | null>(null);

    const endre = (person: PersonId, kapital: Kapital, delta: number) => {
        const naa = person === 'maja' ? maja : sander;
        const nyVerdi = naa[kapital] + delta;
        const navn = person === 'maja' ? 'Maja' : 'Sander';
        if (nyVerdi < 0) return;
        if (nyVerdi > MAKS) {
            setFeedback(`${navn} kan ikke ha mer enn ${MAKS} poeng i én type kapital.`);
            return;
        }
        if (delta > 0 && brukt(naa) >= BUDSJETT) {
            setFeedback(
                `${navn} har brukt alle ${BUDSJETT} poengene. Ta et poeng fra en annen type kapital først.`
            );
            return;
        }
        const ny = { ...naa, [kapital]: nyVerdi };
        const nyMaja = person === 'maja' ? ny : maja;
        const nySander = person === 'sander' ? ny : sander;
        if (person === 'maja') setMaja(ny);
        else setSander(ny);

        const forApne = antallApne(naa);
        const etterApne = antallApne(ny);
        if (etterApne > forApne) {
            setFeedback(`En dør åpnet seg for ${navn}. ${navn} har nå ${etterApne} av ${DORER.length} åpne.`);
        } else if (etterApne < forApne) {
            setFeedback(`En dør lukket seg for ${navn}. ${navn} har nå ${etterApne} av ${DORER.length} åpne.`);
        } else {
            setFeedback(`${navn} har fortsatt ${etterApne} av ${DORER.length} åpne dører.`);
        }

        const nyeKlart = OPPDRAG.filter(
            (o) => !klart.includes(o.id) && o.sjekk(nyMaja, nySander)
        ).map((o) => o.id);
        if (nyeKlart.length > 0) {
            const alle = [...klart, ...nyeKlart];
            setKlart(alle);
            setNyttKlart(nyeKlart[0]);
            if (alle.length === OPPDRAG.length) {
                setFase('ferdig');
                setFeedback(
                    'Alle tre oppdrag er løst! Penger alene avgjør ikke hvordan det går. Kunnskap og kontakter hjemmefra åpner også dører.'
                );
            } else {
                setFeedback(`Oppdrag løst! ${alle.length} av ${OPPDRAG.length} klare.`);
            }
        }
    };

    const nullstill = () => {
        setMaja(START);
        setSander(START);
        setKlart([]);
        setFeedback(NOYTRAL);
        setFase('aktiv');
        setNyttKlart(null);
    };

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden my-6">
            {/* Header */}
            <div className="px-5 sm:px-6 py-3 border-b border-slate-100 flex items-center gap-3">
                <Coins className="w-5 h-5 text-indigo-500 shrink-0" />
                <div>
                    <h3 className="font-semibold text-slate-800">{title}</h3>
                    <p className="text-sm text-slate-500">
                        Gi hver elev {BUDSJETT} poeng i penger, kultur og kontakter. Løs de tre
                        oppdragene.
                    </p>
                </div>
            </div>

            <div className="px-5 sm:px-6 py-4 grid gap-3 grid-cols-1 sm:grid-cols-2">
                <PersonKort navn="Maja" fordeling={maja} onEndre={(k, d) => endre('maja', k, d)} />
                <PersonKort
                    navn="Sander"
                    fordeling={sander}
                    onEndre={(k, d) => endre('sander', k, d)}
                />

                {/* Oppdrag */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 sm:col-span-2">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                        Oppdrag
                    </p>
                    <ul className="grid gap-2 sm:grid-cols-3">
                        {OPPDRAG.map((o) => {
                            const ok = klart.includes(o.id);
                            return (
                                <motion.li
                                    key={o.id}
                                    animate={
                                        nyttKlart === o.id
                                            ? { scale: [1, 1.05, 1] }
                                            : { scale: 1 }
                                    }
                                    transition={{ duration: 0.4 }}
                                    className={`flex items-start gap-2 text-sm rounded-lg px-2.5 py-1.5 border ${
                                        ok
                                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                            : 'bg-white border-slate-200 text-slate-700'
                                    }`}
                                >
                                    {ok ? (
                                        <Check className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600" />
                                    ) : (
                                        <Circle className="w-4 h-4 mt-0.5 shrink-0 text-slate-300" />
                                    )}
                                    <span>{o.tekst}</span>
                                </motion.li>
                            );
                        })}
                    </ul>
                </div>
            </div>

            {/* Dørene */}
            <div className="px-5 sm:px-6 pb-3">
                <div className="grid grid-cols-[1fr_auto_auto] gap-x-3 gap-y-1 items-center text-sm">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                        Dører på veien mot utdanning
                    </span>
                    <span className="text-xs font-semibold text-slate-500 w-14 text-center">Maja</span>
                    <span className="text-xs font-semibold text-slate-500 w-14 text-center">
                        Sander
                    </span>
                    {DORER.map((d) => {
                        const info = KAPITALER.find((k) => k.id === d.krav)!;
                        return (
                            <div key={d.id} className="contents">
                                <span className="flex items-center gap-2 text-slate-700 py-0.5 border-t border-slate-100">
                                    <info.Ikon className={`w-4 h-4 shrink-0 ${info.farge}`} />
                                    {d.tekst}
                                    <span className="text-xs text-slate-400 whitespace-nowrap">
                                        ({info.navn.toLowerCase()} {d.niva}+)
                                    </span>
                                </span>
                                <DorStatus apen={maja[d.krav] >= d.niva} />
                                <DorStatus apen={sander[d.krav] >= d.niva} />
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Feedback-sone */}
            <div className="px-5 sm:px-6 pb-3">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={feedback}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className={`flex items-start gap-2 px-4 py-3 rounded-lg border text-sm ${
                            fase === 'ferdig'
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                : 'bg-blue-50 border-blue-200 text-blue-700'
                        }`}
                    >
                        {fase === 'ferdig' && (
                            <motion.span
                                animate={{ rotate: [0, -15, 15, -10, 0], scale: [1, 1.3, 1] }}
                                transition={{ duration: 0.8 }}
                                className="shrink-0"
                            >
                                <Sparkles className="w-5 h-5 text-emerald-500" />
                            </motion.span>
                        )}
                        <span>{feedback}</span>
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Kontrollrad */}
            <div className="px-5 sm:px-6 pb-4 flex items-center justify-between gap-3">
                <span className="text-sm text-slate-400">
                    {klart.length} av {OPPDRAG.length} oppdrag løst
                </span>
                <button
                    type="button"
                    onClick={nullstill}
                    className="flex items-center gap-1.5 text-slate-400 hover:text-slate-600 text-sm"
                >
                    <RotateCcw className="w-4 h-4" />
                    Tilbakestill
                </button>
            </div>
        </div>
    );
}

interface PersonKortProps {
    navn: string;
    fordeling: Fordeling;
    onEndre: (kapital: Kapital, delta: number) => void;
}

function PersonKort({ navn, fordeling, onEndre }: PersonKortProps) {
    const igjen = BUDSJETT - brukt(fordeling);
    const apne = antallApne(fordeling);
    return (
        <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-sm">
            <div className="flex items-center justify-between mb-2">
                <p className="font-semibold text-slate-800">{navn}</p>
                <motion.span
                    key={apne}
                    initial={{ scale: 1.4 }}
                    animate={{ scale: 1 }}
                    className="text-xs font-semibold rounded-full px-2.5 py-1 bg-indigo-50 text-indigo-700"
                >
                    {apne} / {DORER.length} dører
                </motion.span>
            </div>
            <div className="space-y-1.5">
                {KAPITALER.map((k) => (
                    <div key={k.id} className="flex items-center gap-2">
                        <k.Ikon className={`w-4 h-4 shrink-0 ${k.farge}`} />
                        <p className="flex-1 min-w-0 text-sm text-slate-700" title={k.forklaring}>
                            {k.navn}
                        </p>
                        <motion.button
                            type="button"
                            whileTap={{ scale: 0.85 }}
                            onClick={() => onEndre(k.id, -1)}
                            disabled={fordeling[k.id] === 0}
                            aria-label={`Mindre ${k.navn.toLowerCase()} til ${navn}`}
                            className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center disabled:opacity-30"
                        >
                            <Minus className="w-3.5 h-3.5" />
                        </motion.button>
                        <div className="flex gap-1">
                            {Array.from({ length: MAKS }).map((_, i) => (
                                <motion.span
                                    key={i}
                                    animate={{ scale: i < fordeling[k.id] ? 1 : 0.7 }}
                                    className={`w-3 h-3 rounded-full ${
                                        i < fordeling[k.id] ? k.prikk : 'bg-slate-200'
                                    }`}
                                />
                            ))}
                        </div>
                        <motion.button
                            type="button"
                            whileTap={{ scale: 0.85 }}
                            onClick={() => onEndre(k.id, 1)}
                            aria-label={`Mer ${k.navn.toLowerCase()} til ${navn}`}
                            className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center"
                        >
                            <Plus className="w-3.5 h-3.5" />
                        </motion.button>
                    </div>
                ))}
            </div>
            <p className="text-xs text-slate-400 mt-2">
                {igjen === 0 ? 'Alle poengene er brukt' : `${igjen} poeng igjen`}
            </p>
        </div>
    );
}

function DorStatus({ apen }: { apen: boolean }) {
    return (
        <div className="w-14 flex justify-center py-0.5 border-t border-slate-100">
            <AnimatePresence mode="wait">
                <motion.span
                    key={apen ? 'apen' : 'lukket'}
                    initial={{ scale: 0.3, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.3, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                    className={`w-6 h-6 rounded-full flex items-center justify-center ${
                        apen ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-50 text-rose-400'
                    }`}
                >
                    {apen ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                </motion.span>
            </AnimatePresence>
        </div>
    );
}
