import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, Gavel, RotateCcw, Sparkles, ThumbsDown, ThumbsUp, Users } from 'lucide-react';

// Reaksjonsruter: eleven får én hverdagsreaksjon om gangen og plasserer den i en av fire ruter:
// positiv eller negativ, uformell eller formell. Det er sosiologenes egen tabell over
// sanksjoner (OpenStax, Conerly mfl. 2021) og skillet mellom uformell og formell sosial
// kontroll (SNL, Tjora og Burner 2020).
//
// Lyspære-øyeblikket: Sosial kontroll er alle reaksjonene som holder oss innenfor normene,
// fra et himlende blikk til en bot. De fleste kommer ikke fra noen lov, men fra folk rundt oss.

type Retning = 'positiv' | 'negativ';
type Form = 'uformell' | 'formell';
type Fase = 'aktiv' | 'ferdig';

interface Reaksjon {
    id: string;
    tekst: string;
    retning: Retning;
    form: Form;
    hint: string;
}

interface ReaksjonsruterProps {
    title?: string;
}

const REAKSJONER: Reaksjon[] = [
    {
        id: 'himle',
        tekst: 'Hele klassen himler med øynene når du kommer for sent igjen.',
        retning: 'negativ',
        form: 'uformell',
        hint: 'Ingen regel sier at klassen skal himle. Det er vanlige folk som reagerer, og det kjennes ikke godt.',
    },
    {
        id: 'bot',
        tekst: 'Politiet gir deg en bot for å kjøre for fort på moped.',
        retning: 'negativ',
        form: 'formell',
        hint: 'Politiet har en offisiell oppgave, og boten følger en skreven lov.',
    },
    {
        id: 'smil',
        tekst: 'En dame smiler og sier «så snilt av deg» når du holder døra for henne.',
        retning: 'positiv',
        form: 'uformell',
        hint: 'Et smil er en belønning, og det kommer fra en helt vanlig person, ikke fra et regelverk.',
    },
    {
        id: 'pris',
        tekst: 'Kommunen gir deg en pris fordi du reddet et barn som falt i vannet.',
        retning: 'positiv',
        form: 'formell',
        hint: 'En pris er en belønning, og kommunen deler den ut på en offisiell måte.',
    },
    {
        id: 'kantina',
        tekst: 'Ingen vil sitte ved siden av deg i kantina etter at du sladret.',
        retning: 'negativ',
        form: 'uformell',
        hint: 'Å bli holdt utenfor er en straff, men den står ikke skrevet noe sted. Det er gruppa som reagerer.',
    },
    {
        id: 'vekter',
        tekst: 'Vekteren på kjøpesenteret ber en gjeng som bråker om å gå ut.',
        retning: 'negativ',
        form: 'formell',
        hint: 'Vekteren har en offisiell jobb med å passe på reglene på senteret. Det gjør reaksjonen formell.',
    },
    {
        id: 'hjerter',
        tekst: 'Vennene dine fyller bildet ditt med hjerter og fine kommentarer.',
        retning: 'positiv',
        form: 'uformell',
        hint: 'Hjerter er ros, og de kommer fra venner. Ingen har bestemt at de skal gi dem.',
    },
    {
        id: 'lonn',
        tekst: 'Sjefen på deltidsjobben gir deg høyere lønn fordi du alltid møter presis.',
        retning: 'positiv',
        form: 'formell',
        hint: 'Høyere lønn er en belønning, og den gis av arbeidsgiveren etter faste avtaler.',
    },
];

interface Rute {
    retning: Retning;
    form: Form;
    tittel: string;
    eksempel: string;
    stil: string;
    aktivStil: string;
    chipStil: string;
}

const RUTER: Rute[] = [
    {
        retning: 'positiv',
        form: 'uformell',
        tittel: 'Positiv og uformell',
        eksempel: 'ros fra folk rundt deg',
        stil: 'bg-emerald-50 border-emerald-200',
        aktivStil: 'hover:border-emerald-400 hover:shadow-md',
        chipStil: 'bg-emerald-100 text-emerald-800',
    },
    {
        retning: 'positiv',
        form: 'formell',
        tittel: 'Positiv og formell',
        eksempel: 'offisiell belønning',
        stil: 'bg-sky-50 border-sky-200',
        aktivStil: 'hover:border-sky-400 hover:shadow-md',
        chipStil: 'bg-sky-100 text-sky-800',
    },
    {
        retning: 'negativ',
        form: 'uformell',
        tittel: 'Negativ og uformell',
        eksempel: 'blikk, latter, å bli holdt utenfor',
        stil: 'bg-amber-50 border-amber-200',
        aktivStil: 'hover:border-amber-400 hover:shadow-md',
        chipStil: 'bg-amber-100 text-amber-800',
    },
    {
        retning: 'negativ',
        form: 'formell',
        tittel: 'Negativ og formell',
        eksempel: 'offisiell straff etter regler',
        stil: 'bg-rose-50 border-rose-200',
        aktivStil: 'hover:border-rose-400 hover:shadow-md',
        chipStil: 'bg-rose-100 text-rose-800',
    },
];

const KORT_ORD: Record<string, string> = {
    himle: 'Himling',
    bot: 'Bot',
    smil: 'Smil',
    pris: 'Pris',
    kantina: 'Utestengt',
    vekter: 'Vekter',
    hjerter: 'Hjerter',
    lonn: 'Lønn',
};

interface Feedback {
    tekst: string;
    stil: string;
}

const NOYTRAL: Feedback = {
    tekst: 'Les reaksjonen og trykk på ruta du mener den hører hjemme i.',
    stil: 'bg-blue-50 border-blue-200 text-blue-700',
};

export function Reaksjonsruter({ title = 'Fra himling til bot' }: ReaksjonsruterProps) {
    const [indeks, setIndeks] = useState(0);
    const [plassert, setPlassert] = useState<string[]>([]);
    const [feil, setFeil] = useState(0);
    const [rist, setRist] = useState<string | null>(null);
    const [feedback, setFeedback] = useState<Feedback>(NOYTRAL);
    const [fase, setFase] = useState<Fase>('aktiv');

    const naa = REAKSJONER[indeks];

    const velg = (rute: Rute) => {
        if (fase !== 'aktiv' || !naa) return;
        const riktig = rute.retning === naa.retning && rute.form === naa.form;
        if (riktig) {
            const nye = [...plassert, naa.id];
            setPlassert(nye);
            setRist(null);
            setFeedback({
                tekst: `Riktig! ${naa.hint}`,
                stil: 'bg-emerald-50 border-emerald-200 text-emerald-700',
            });
            if (indeks + 1 >= REAKSJONER.length) {
                setFase('ferdig');
            } else {
                setIndeks(indeks + 1);
            }
        } else {
            setFeil(feil + 1);
            setRist(`${rute.retning}-${rute.form}-${Date.now()}`);
            const retningFeil = rute.retning !== naa.retning;
            setFeedback({
                tekst: retningFeil
                    ? 'Ikke helt. Tenk først: Er dette en belønning eller en straff?'
                    : 'Nesten! Belønning eller straff stemmer. Men kommer reaksjonen fra vanlige folk, eller fra noen med en offisiell oppgave?',
                stil: 'bg-rose-50 border-rose-200 text-rose-700',
            });
        }
    };

    const nullstill = () => {
        setIndeks(0);
        setPlassert([]);
        setFeil(0);
        setRist(null);
        setFeedback(NOYTRAL);
        setFase('aktiv');
    };

    const uformelle = REAKSJONER.filter((r) => r.form === 'uformell').length;

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden my-6">
            {/* Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                <Eye className="w-5 h-5 text-indigo-500 shrink-0" />
                <div>
                    <h3 className="font-semibold text-slate-800">{title}</h3>
                    <p className="text-sm text-slate-500">
                        Sorter reaksjonene: Er det belønning eller straff? Kommer den fra vanlige folk
                        eller fra noen med en offisiell oppgave?
                    </p>
                </div>
            </div>

            <div className="p-5 sm:p-6">
                {/* Reaksjonskortet */}
                <div className="min-h-[84px] mb-4">
                    <AnimatePresence mode="wait">
                        {fase === 'aktiv' && naa ? (
                            <motion.div
                                key={naa.id}
                                initial={{ opacity: 0, y: -12, scale: 0.96 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 24, scale: 0.9 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                                className="flex items-start gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 shadow-sm"
                            >
                                <span className="shrink-0 text-xs font-semibold text-indigo-600 bg-indigo-50 rounded-full px-2.5 py-1">
                                    {indeks + 1} / {REAKSJONER.length}
                                </span>
                                <p className="text-slate-800 font-medium">{naa.tekst}</p>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="ferdig"
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                                className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3"
                            >
                                <motion.div
                                    animate={{ rotate: [0, -15, 15, -10, 0], scale: [1, 1.3, 1] }}
                                    transition={{ duration: 0.8 }}
                                >
                                    <Sparkles className="w-6 h-6 text-emerald-500" />
                                </motion.div>
                                <p className="text-emerald-800 font-medium">
                                    Alle åtte er sortert{feil === 0 ? ' uten en eneste feil' : ''}!{' '}
                                    {uformelle} av {REAKSJONER.length} reaksjoner var uformelle. Ingen lov
                                    står bak dem, men de styrer oss likevel.
                                </p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Aksene */}
                <div className="grid grid-cols-[auto_1fr_1fr] gap-2 items-stretch">
                    <div />
                    <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                        <Users className="w-3.5 h-3.5" /> Uformell
                    </div>
                    <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                        <Gavel className="w-3.5 h-3.5" /> Formell
                    </div>

                    {(['positiv', 'negativ'] as Retning[]).map((retning) => (
                        <RadInnhold
                            key={retning}
                            retning={retning}
                            fase={fase}
                            plassert={plassert}
                            rist={rist}
                            onVelg={velg}
                        />
                    ))}
                </div>
            </div>

            {/* Feedback-sone */}
            <div className="px-5 sm:px-6 pb-4">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={feedback.tekst}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className={`px-4 py-3 rounded-lg border text-sm ${feedback.stil}`}
                    >
                        {feedback.tekst}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Kontrollrad */}
            <div className="px-5 sm:px-6 pb-5 flex items-center justify-between gap-3">
                <span className="text-sm text-slate-400">
                    {plassert.length} av {REAKSJONER.length} sortert
                    {feil > 0 ? ` · ${feil} feil` : ''}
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

interface RadInnholdProps {
    retning: Retning;
    fase: Fase;
    plassert: string[];
    rist: string | null;
    onVelg: (rute: Rute) => void;
}

function RadInnhold({ retning, fase, plassert, rist, onVelg }: RadInnholdProps) {
    const Ikon = retning === 'positiv' ? ThumbsUp : ThumbsDown;
    return (
        <>
            <div className="flex flex-col items-center justify-center gap-1 text-xs font-semibold text-slate-500 uppercase tracking-wide px-1">
                <Ikon className="w-4 h-4" />
                <span className="[writing-mode:vertical-rl] rotate-180 hidden sm:block">
                    {retning === 'positiv' ? 'Belønning' : 'Straff'}
                </span>
            </div>
            {RUTER.filter((r) => r.retning === retning).map((rute) => {
                const her = REAKSJONER.filter(
                    (r) => plassert.includes(r.id) && r.retning === rute.retning && r.form === rute.form
                );
                const ristHer = rist?.startsWith(`${rute.retning}-${rute.form}-`);
                return (
                    <motion.button
                        key={rist && ristHer ? rist : `${rute.retning}-${rute.form}`}
                        type="button"
                        disabled={fase !== 'aktiv'}
                        onClick={() => onVelg(rute)}
                        initial={false}
                        animate={ristHer ? { x: [0, -8, 8, -6, 6, 0] } : { x: 0 }}
                        transition={{ duration: 0.4 }}
                        whileTap={fase === 'aktiv' ? { scale: 0.97 } : undefined}
                        className={`text-left rounded-xl border-2 p-3 min-h-[108px] flex flex-col gap-2 ${rute.stil} ${
                            fase === 'aktiv' ? `cursor-pointer ${rute.aktivStil}` : 'cursor-default'
                        }`}
                    >
                        <div>
                            <p className="text-sm font-semibold text-slate-700">{rute.tittel}</p>
                            <p className="text-xs text-slate-500">{rute.eksempel}</p>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                            <AnimatePresence>
                                {her.map((r) => (
                                    <motion.span
                                        key={r.id}
                                        initial={{ opacity: 0, scale: 0.4, y: -16 }}
                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                        transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                                        className={`inline-flex items-center gap-1 text-xs font-medium rounded-full px-2.5 py-1 ${rute.chipStil}`}
                                    >
                                        {KORT_ORD[r.id]}
                                    </motion.span>
                                ))}
                            </AnimatePresence>
                        </div>
                    </motion.button>
                );
            })}
        </>
    );
}
