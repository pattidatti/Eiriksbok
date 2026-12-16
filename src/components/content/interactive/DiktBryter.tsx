import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Hammer, Music, Building2, Scissors, Type, RotateCcw, Sparkles, Check } from 'lucide-react';

// Hver linje finnes i fire utgaver: natur/by x med/uten rim.
// Tegnet | markerer hvor linja brytes opp når den faste rytmen fjernes.
interface DiktLinje {
    naturRim: string;
    naturFri: string;
    byRim: string;
    byFri: string;
}

interface DiktBryterProps {
    title?: string;
}

type RegelId = 'rim' | 'rytme' | 'motiv' | 'tegn';
type Phase = 'idle' | 'active' | 'complete';

const LINJER: DiktLinje[] = [
    {
        naturRim: 'Ved fjorden | står den gamle gran,',
        naturFri: 'Ved fjorden | står den gamle grana,',
        byRim: 'Ved perrongen | står et tog | av stål,',
        byFri: 'Ved perrongen | står et tog | av stål,',
    },
    {
        naturRim: 'den stod der | før vår far | ble mann.',
        naturFri: 'den stod der | før far | ble voksen.',
        byRim: 'det brøler ut | mot sitt | eget mål.',
        byFri: 'det brøler | mot ingenting.',
    },
    {
        naturRim: 'Og bølgen slår | mot svaberg, strand,',
        naturFri: 'Og bølgen slår | mot svaberget,',
        byRim: 'Og neonskilt | lyser | hvitt og blått,',
        byFri: 'Neonskilt, | hvitt | og blått,',
    },
    {
        naturRim: 'så fredelig | i vårt kjære land.',
        naturFri: 'så stille | det er her.',
        byRim: 'og ingen her | vet hvem | som har det godt.',
        byFri: 'ingen her | vet hvem | som har det vondt.',
    },
];

const REGLER: {
    id: RegelId;
    tittel: string;
    knapp: string;
    ikon: typeof Music;
    forklaring: string;
}[] = [
    {
        id: 'rim',
        tittel: 'Dikt skal rime',
        knapp: 'Fjern rimet',
        ikon: Music,
        forklaring:
            'Rimet er borte. Modernistene mente at rim kan låte pent, men også tvinge fram ord du ikke egentlig mente. Nå kan hvert ord velges fordi det er det riktige ordet.',
    },
    {
        id: 'rytme',
        tittel: 'Dikt skal ha fast takt',
        knapp: 'Bryt rytmen',
        ikon: Scissors,
        forklaring:
            'Linjene er hakket opp. Dette kalles fri vers: linja slutter der poeten vil ha en pause, ikke der takten sier stopp. Legg merke til at du leser saktere og ser hvert ord.',
    },
    {
        id: 'motiv',
        tittel: 'Dikt skal handle om det vakre',
        knapp: 'Flytt til byen',
        ikon: Building2,
        forklaring:
            'Fjord og gran er byttet ut med tog, stål og neonlys. Modernistene skrev om verden slik den faktisk så ut for dem: byer, maskiner og folk som ikke kjenner hverandre.',
    },
    {
        id: 'tegn',
        tittel: 'Dikt skal ha store bokstaver og punktum',
        knapp: 'Fjern de faste tegnene',
        ikon: Type,
        forklaring:
            'Store bokstaver og punktum er borte. Da må du som leser selv bestemme hvor tankene starter og slutter. Leseren blir med og lager meningen.',
    },
];

function lagLinje(linje: DiktLinje, brutt: Record<RegelId, boolean>): string[] {
    const tekst = brutt.motiv
        ? brutt.rim
            ? linje.byFri
            : linje.byRim
        : brutt.rim
          ? linje.naturFri
          : linje.naturRim;
    let deler = brutt.rytme
        ? tekst.split('|').map((d) => d.trim())
        : [tekst.replace(/\s*\|\s*/g, ' ')];
    if (brutt.tegn) {
        deler = deler.map((d) => d.replace(/[.,]/g, '').toLowerCase());
    }
    return deler;
}

const START: Record<RegelId, boolean> = { rim: false, rytme: false, motiv: false, tegn: false };

export function DiktBryter({ title = 'Bryt diktreglene' }: DiktBryterProps) {
    const [brutt, setBrutt] = useState<Record<RegelId, boolean>>(START);
    const [sist, setSist] = useState<RegelId | null>(null);

    const antall = Object.values(brutt).filter(Boolean).length;
    const phase: Phase = antall === 0 ? 'idle' : antall === REGLER.length ? 'complete' : 'active';

    const bryt = (id: RegelId) => {
        setBrutt((b) => ({ ...b, [id]: !b[id] }));
        setSist(brutt[id] ? null : id);
    };

    const tilbakestill = () => {
        setBrutt(START);
        setSist(null);
    };

    const sistRegel = REGLER.find((r) => r.id === sist);

    // Gi hver bit en litt ulik innrykk når rytmen er brutt, slik modernistiske dikt ofte ser ut
    const innrykk = [0, 1.5, 0.5, 3, 1];

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden my-8">
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                <Hammer className="w-5 h-5 text-indigo-500 shrink-0" />
                <div>
                    <h3 className="font-semibold text-slate-800">{title}</h3>
                    <p className="text-sm text-slate-500">
                        Trykk på reglene til høyre og se hva som skjer med diktet.
                    </p>
                </div>
            </div>

            {/* Interaksjonsflate */}
            <div className="p-6 grid gap-6 md:grid-cols-2">
                <motion.div
                    layout
                    className={`relative rounded-xl border p-5 min-h-[260px] ${
                        phase === 'complete'
                            ? 'bg-emerald-50 border-emerald-200'
                            : brutt.motiv
                              ? 'bg-slate-100 border-slate-300'
                              : 'bg-sky-50 border-sky-200'
                    }`}
                >
                    <p className="text-xs uppercase tracking-wide text-slate-500 mb-3">
                        {phase === 'idle'
                            ? 'Et dikt etter de gamle reglene'
                            : `Diktet ditt - ${antall} av ${REGLER.length} regler brutt`}
                    </p>
                    <div className="font-serif text-slate-800 text-[15px] leading-relaxed">
                        {LINJER.map((linje, i) => (
                            <div key={i}>
                                {lagLinje(linje, brutt).map((del, j) => (
                                    <motion.p
                                        key={`${i}-${j}-${del}`}
                                        initial={{ opacity: 0, x: -6 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: (i + j) * 0.04 }}
                                        style={{
                                            paddingLeft: brutt.rytme
                                                ? `${innrykk[(i + j) % innrykk.length]}rem`
                                                : 0,
                                        }}
                                    >
                                        {del}
                                    </motion.p>
                                ))}
                            </div>
                        ))}
                    </div>
                    <AnimatePresence>
                        {phase === 'complete' && (
                            <motion.div
                                initial={{ scale: 0, rotate: -20 }}
                                animate={{ scale: 1, rotate: 0 }}
                                exit={{ scale: 0 }}
                                transition={{ type: 'spring', stiffness: 260, damping: 14 }}
                                className="absolute top-3 right-3 bg-emerald-500 text-white rounded-full p-2 shadow-md"
                            >
                                <Sparkles className="w-5 h-5" />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>

                <div className="flex flex-col gap-3">
                    {REGLER.map((regel) => {
                        const Ikon = regel.ikon;
                        const erBrutt = brutt[regel.id];
                        return (
                            <motion.button
                                key={regel.id}
                                onClick={() => bryt(regel.id)}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.97 }}
                                animate={erBrutt ? { rotate: [0, -2, 2, 0] } : { rotate: 0 }}
                                className={`flex items-center gap-3 text-left rounded-xl border px-4 py-3 shadow-sm ${
                                    erBrutt
                                        ? 'bg-indigo-50 border-indigo-300'
                                        : 'bg-white border-slate-200 hover:shadow-md'
                                }`}
                            >
                                <span
                                    className={`rounded-full p-2 ${
                                        erBrutt
                                            ? 'bg-indigo-600 text-white'
                                            : 'bg-slate-100 text-slate-600'
                                    }`}
                                >
                                    {erBrutt ? <Check className="w-4 h-4" /> : <Ikon className="w-4 h-4" />}
                                </span>
                                <span>
                                    <span
                                        className={`block text-sm font-medium ${
                                            erBrutt ? 'text-slate-400 line-through' : 'text-slate-800'
                                        }`}
                                    >
                                        {regel.tittel}
                                    </span>
                                    <span className="block text-xs text-indigo-600">
                                        {erBrutt ? 'Brutt! Trykk for å angre' : regel.knapp}
                                    </span>
                                </span>
                            </motion.button>
                        );
                    })}
                </div>
            </div>

            {/* Feedback-sone */}
            <div className="mx-6 mb-4 min-h-[72px]">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={phase === 'complete' ? 'ferdig' : (sist ?? 'tom')}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className={`px-4 py-3 rounded-lg border text-sm ${
                            phase === 'complete'
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                : sistRegel
                                  ? 'bg-blue-50 border-blue-200 text-blue-700'
                                  : 'bg-slate-50 border-slate-200 text-slate-500'
                        }`}
                    >
                        {phase === 'complete'
                            ? 'Du har skrevet et modernistisk dikt! Det rimer ikke, har ingen fast takt og handler om byen. Noen i 1950-årene ville kalt dette «tungetale». Men les begge versjonene høyt: hvilken passer best til en verden med tog, stål og fremmede mennesker?'
                            : sistRegel
                              ? sistRegel.forklaring
                              : 'Diktet følger alle de gamle reglene. Velg en regel du vil bryte.'}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Kontrollrad */}
            <div className="px-6 pb-5 flex items-center justify-between">
                <span className="text-sm text-slate-500">
                    {antall}/{REGLER.length} regler brutt
                </span>
                <button
                    onClick={tilbakestill}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full px-4 py-2 text-sm flex items-center gap-2"
                >
                    <RotateCcw className="w-4 h-4" />
                    Tilbakestill
                </button>
            </div>
        </div>
    );
}
