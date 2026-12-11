import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, Check, Globe2, RotateCcw, Sparkles, TrendingUp } from 'lucide-react';

// Generasjonsheisen: eleven velger et land og trykker seg gjennom fire generasjoner. To fedre
// starter med svært ulik lønn: den ene tjener dobbelt så mye som den andre. For hver generasjon
// går bare en del av forskjellen videre til barna. Hvor stor del, avhenger av landet.
//
// Tallene er OECD sine egne eksempler (OECD 2018, «A Broken Social Elevator?», kap. 1):
// «hvis en rik far tjente dobbelt så mye som en annen far, ville barnet til den rike faren tjene
// om lag 40 prosent mer i et gjennomsnittlig OECD-land, 20 prosent mer i Finland og 70 prosent
// mer i Brasil». Komponenten bruker samme andel videre for hver generasjon. Det er en forenkling,
// og det står i feedbacken.
//
// Lyspære-øyeblikket: I land med små forskjeller (som de nordiske) forsvinner forspranget til en
// rik familie nesten i løpet av to generasjoner. I land med store forskjeller henger det igjen i
// mange generasjoner.

type LandId = 'finland' | 'oecd' | 'brasil';
type Fase = 'aktiv' | 'ferdig';

interface GenerasjonsheisenProps {
    title?: string;
}

interface Land {
    id: LandId;
    navn: string;
    undertekst: string;
    andel: number;
    farge: string;
    lys: string;
    kant: string;
}

const LAND: Land[] = [
    {
        id: 'finland',
        navn: 'Finland',
        undertekst: 'nordisk land, små forskjeller',
        andel: 0.2,
        farge: 'bg-emerald-500',
        lys: 'bg-emerald-50',
        kant: 'border-emerald-300',
    },
    {
        id: 'oecd',
        navn: 'Snittet i OECD',
        undertekst: 'et vanlig rikt land',
        andel: 0.4,
        farge: 'bg-amber-500',
        lys: 'bg-amber-50',
        kant: 'border-amber-300',
    },
    {
        id: 'brasil',
        navn: 'Brasil',
        undertekst: 'store forskjeller',
        andel: 0.7,
        farge: 'bg-rose-500',
        lys: 'bg-rose-50',
        kant: 'border-rose-300',
    },
];

const GENERASJONER = ['Fedrene', 'Barna', 'Barnebarna', 'Oldebarna'];
const START_FORSKJELL = 100; // den rike faren tjener 100 prosent mer, altså dobbelt så mye

function forskjell(andel: number, generasjon: number): number {
    return Math.round(START_FORSKJELL * Math.pow(andel, generasjon));
}

function feedbackTekst(land: Land, synlige: number): string {
    const siste = forskjell(land.andel, synlige - 1);
    if (synlige === 1) {
        return 'Den rike faren tjener dobbelt så mye som den fattige. Trykk «Neste generasjon» og se hvor mye av forskjellen barna arver.';
    }
    if (synlige < GENERASJONER.length) {
        return `${GENERASJONER[synlige - 1]} i den rike familien tjener nå ${siste} prosent mer. I ${land.navn === 'Snittet i OECD' ? 'et vanlig OECD-land' : land.navn} går ${Math.round(land.andel * 100)} prosent av forskjellen videre hver gang.`;
    }
    if (land.id === 'finland') {
        return `Oldebarna er nesten like: bare ${siste} prosent forskjell. Forspranget til den rike familien er nesten borte.`;
    }
    if (land.id === 'oecd') {
        return `Oldebarna i den rike familien tjener fortsatt ${siste} prosent mer. Forskjellen krymper, men sakte.`;
    }
    return `Oldebarna i den rike familien tjener fortsatt ${siste} prosent mer. Over hundre år senere henger forskjellen igjen.`;
}

export function Generasjonsheisen({ title = 'Generasjonsheisen' }: GenerasjonsheisenProps) {
    const [valgt, setValgt] = useState<LandId>('finland');
    const [synlige, setSynlige] = useState<Record<LandId, number>>({
        finland: 1,
        oecd: 1,
        brasil: 1,
    });
    const [fase, setFase] = useState<Fase>('aktiv');

    const land = LAND.find((l) => l.id === valgt) ?? LAND[0];
    const antall = synlige[valgt];
    const ferdigeLand = LAND.filter((l) => synlige[l.id] === GENERASJONER.length);

    const nesteGenerasjon = () => {
        if (antall >= GENERASJONER.length) return;
        const ny = { ...synlige, [valgt]: antall + 1 };
        setSynlige(ny);
        if (LAND.every((l) => ny[l.id] === GENERASJONER.length)) {
            setFase('ferdig');
        }
    };

    const tilbakestill = () => {
        setSynlige({ finland: 1, oecd: 1, brasil: 1 });
        setValgt('finland');
        setFase('aktiv');
    };

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden my-6">
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
                <TrendingUp className="w-5 h-5 text-indigo-500 shrink-0" />
                <div>
                    <h3 className="font-semibold text-slate-800">{title}</h3>
                    <p className="text-sm text-slate-500">
                        Velg et land og følg to familier gjennom fire generasjoner. Prøv alle tre
                        landene.
                    </p>
                </div>
            </div>

            {/* Landvelger */}
            <div className="px-5 pt-4 grid grid-cols-3 gap-2">
                {LAND.map((l) => {
                    const aktiv = l.id === valgt;
                    const ferdig = synlige[l.id] === GENERASJONER.length;
                    return (
                        <motion.button
                            key={l.id}
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            onClick={() => setValgt(l.id)}
                            className={`relative text-left rounded-xl border px-3 py-2 ${
                                aktiv
                                    ? `${l.lys} ${l.kant} shadow-md`
                                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                            }`}
                        >
                            <div className="flex items-center gap-1.5">
                                <Globe2 className="w-4 h-4 text-slate-500" />
                                <span className="font-semibold text-sm text-slate-800">
                                    {l.navn}
                                </span>
                                {ferdig && (
                                    <motion.span
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="ml-auto"
                                    >
                                        <Check className="w-4 h-4 text-emerald-600" />
                                    </motion.span>
                                )}
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">{l.undertekst}</p>
                        </motion.button>
                    );
                })}
            </div>

            {/* Generasjonene */}
            <div className="px-5 py-4 space-y-2">
                <div className="flex justify-end gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                        <span className="inline-block w-3 h-3 rounded bg-slate-300" /> Fattig
                        familie
                    </span>
                    <span className="flex items-center gap-1">
                        <span className={`inline-block w-3 h-3 rounded ${land.farge}`} /> Rik
                        familie
                    </span>
                </div>
                {GENERASJONER.map((navn, g) => {
                    const vis = g < antall;
                    const f = forskjell(land.andel, g);
                    const rikBredde = 50 * (1 + f / 100); // fattig = 50 %, rik = opptil 100 %
                    return (
                        <div key={navn} className="flex items-center gap-3 min-h-[44px]">
                            <span className="w-24 shrink-0 text-sm font-medium text-slate-600">
                                {navn}
                            </span>
                            <div className="flex-1">
                                <AnimatePresence mode="wait">
                                    {vis ? (
                                        <motion.div
                                            key={`${valgt}-${g}`}
                                            initial={{ opacity: 0, x: -12 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0 }}
                                            className="space-y-1"
                                        >
                                            <div className="h-3 rounded-full bg-slate-100">
                                                <div
                                                    className="h-3 rounded-full bg-slate-300"
                                                    style={{ width: '50%' }}
                                                />
                                            </div>
                                            <div className="h-3 rounded-full bg-slate-100">
                                                <motion.div
                                                    className={`h-3 rounded-full ${land.farge}`}
                                                    initial={{ width: '50%' }}
                                                    animate={{ width: `${rikBredde}%` }}
                                                    transition={{ duration: 0.6, ease: 'easeOut' }}
                                                />
                                            </div>
                                        </motion.div>
                                    ) : (
                                        <motion.div
                                            key={`tom-${valgt}-${g}`}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="h-7 rounded-lg border border-dashed border-slate-200"
                                        />
                                    )}
                                </AnimatePresence>
                            </div>
                            <span className="w-20 shrink-0 text-right text-sm font-semibold text-slate-700">
                                {vis ? `+${f} %` : ''}
                            </span>
                        </div>
                    );
                })}
            </div>

            {/* Feedback-sone */}
            <div className="px-5 pb-4">
                <AnimatePresence mode="wait">
                    {fase === 'ferdig' ? (
                        <motion.div
                            key="ferdig"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex gap-2"
                        >
                            <motion.span
                                animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.3, 1] }}
                                transition={{ duration: 0.8 }}
                                className="shrink-0"
                            >
                                <Sparkles className="w-5 h-5" />
                            </motion.span>
                            <span>
                                Du har sett alle tre! I Finland er forspranget nesten borte etter to
                                generasjoner. I Brasil tjener oldebarna i den rike familien fortsatt
                                over 30 prosent mer. Jo større forskjeller et land har, jo lenger
                                går rikdom og fattigdom i arv. Husk at dette er en forenkling av
                                OECD sine tall, ikke en spådom om én bestemt familie.
                            </span>
                        </motion.div>
                    ) : (
                        <motion.div
                            key={`${valgt}-${antall}`}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="px-4 py-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-sm"
                        >
                            {feedbackTekst(land, antall)}
                            {ferdigeLand.length > 0 && ferdigeLand.length < LAND.length && (
                                <span className="block mt-1 text-blue-600">
                                    Ferdig med {ferdigeLand.length} av {LAND.length} land.
                                </span>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Kontrollrad */}
            <div className="px-5 pb-5 flex items-center justify-between gap-3">
                <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={nesteGenerasjon}
                    disabled={antall >= GENERASJONER.length}
                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-full px-6 py-2 text-sm font-medium"
                >
                    <ArrowDown className="w-4 h-4" />
                    Neste generasjon
                </motion.button>
                <button
                    type="button"
                    onClick={tilbakestill}
                    className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full px-4 py-2 text-sm"
                >
                    <RotateCcw className="w-4 h-4" />
                    Tilbakestill
                </button>
            </div>
        </div>
    );
}
