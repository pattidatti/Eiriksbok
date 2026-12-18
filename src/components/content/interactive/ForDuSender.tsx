import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Send,
    PenLine,
    Ban,
    Users,
    Scale,
    Heart,
    RotateCcw,
    ArrowRight,
    Sparkles,
    MessageCircle,
    UserRound,
} from 'lucide-react';

type LensId = 'konsekvens' | 'plikt' | 'dygd';
type ChoiceId = 'send' | 'endre' | 'dropp';
type Tone = 'god' | 'ok' | 'darlig';

interface Choice {
    tone: Tone;
    feedback: string;
}

interface Scenario {
    sted: string;
    mottaker: string;
    melding: string;
    linser: Record<LensId, string>;
    mottakerSer: string;
    omskrevet?: string;
    valg: Record<ChoiceId, Choice>;
}

interface ForDuSenderProps {
    title?: string;
    scenarios?: Scenario[];
}

const LENSES: { id: LensId; label: string; question: string; icon: typeof Users }[] = [
    { id: 'konsekvens', label: 'Konsekvens', question: 'Hvem blir berørt?', icon: Users },
    { id: 'plikt', label: 'Plikt', question: 'Kunne alle gjort det?', icon: Scale },
    { id: 'dygd', label: 'Dygd', question: 'Hvem blir jeg?', icon: Heart },
];

const CHOICES: { id: ChoiceId; label: string; icon: typeof Send }[] = [
    { id: 'send', label: 'Send', icon: Send },
    { id: 'endre', label: 'Skriv om', icon: PenLine },
    { id: 'dropp', label: 'La være', icon: Ban },
];

const DEFAULT_SCENARIOS: Scenario[] = [
    {
        sted: 'Klassechatten (28 personer)',
        mottaker: 'Emil',
        melding: 'HAHA se på Emil på klassebildet 😂😂 [bilde]',
        linser: {
            konsekvens:
                '28 personer ser bildet med en gang. Alle kan ta skjermbilde og sende det videre. Emil kan ikke stoppe det.',
            plikt: 'Hvis alle delte flaue bilder av hverandre, ville det også rammet deg. Du bruker Emil som en vits, ikke som et menneske.',
            dygd: 'Hva slags venn er du når Emil ikke er der og kan si fra?',
        },
        mottakerSer:
            'Emil så bildet på bussen. Alle i klassen hadde sett det før ham, og noen hadde allerede laget et klistremerke av det.',
        omskrevet: 'Til Emil alene: «Du blunket på klassebildet haha. Vil du at jeg sletter det?»',
        valg: {
            send: {
                tone: 'darlig',
                feedback:
                    'Et bilde i en stor gruppe kan ikke hentes tilbake. Det som var morsomt i ett sekund, ble flaut for Emil i lang tid.',
            },
            endre: {
                tone: 'god',
                feedback:
                    'Godt valg. Du spør Emil selv i stedet for å vise bildet til 28 andre. Da bestemmer han over sitt eget bilde.',
            },
            dropp: {
                tone: 'god',
                feedback: 'Godt valg. Noen ganger er det beste du kan sende, ingenting.',
            },
        },
    },
    {
        sted: 'Kommentarfeltet under en video',
        mottaker: 'Mia (lager spillvideoer)',
        melding: 'Du er så dårlig. Bare slutt med YouTube lol',
        linser: {
            konsekvens:
                'Mia leser kommentarene selv. Det du skriver på ti sekunder, kan hun tenke på hele kvelden.',
            plikt: 'Ville du sagt det rett til henne hvis hun satt ved siden av deg? Gjelder regelen bare når ingen ser deg?',
            dygd: 'Er du en som river ned, eller en som sier ærlig fra på en grei måte?',
        },
        mottakerSer:
            'Mia fikk 40 hyggelige kommentarer og én stygg. Det var den stygge hun tenkte på da hun la seg.',
        omskrevet: '«Likte ikke denne like godt som den forrige, men klippet med bossen var rått!»',
        valg: {
            send: {
                tone: 'darlig',
                feedback:
                    'Du har lov til å mene at videoen var dårlig. Men «bare slutt» handler om Mia som person, ikke om videoen.',
            },
            endre: {
                tone: 'god',
                feedback:
                    'Godt valg. Du er fortsatt ærlig, men du kritiserer videoen og ikke mennesket som laget den.',
            },
            dropp: {
                tone: 'ok',
                feedback:
                    'Helt greit. Men ærlig og vennlig kritikk kan faktisk hjelpe Mia å bli bedre.',
            },
        },
    },
    {
        sted: 'Privat melding til bestevennen din',
        mottaker: 'Sara',
        melding: 'Ikke si det til noen, men se hva Sara skrev til meg om hvem hun liker 👀 [skjermbilde]',
        linser: {
            konsekvens:
                'Hemmeligheter på skjermbilde sprer seg. Hvis Sara finner ut av det, mister hun tilliten til deg.',
            plikt: 'Sara fortalte det til deg fordi hun stolte på deg. Et løfte du ikke sa høyt, er fortsatt et løfte.',
            dygd: 'Vil du være en som andre kan fortelle ting til?',
        },
        mottakerSer:
            'Tre dager senere visste halve trinnet det. Sara sluttet å fortelle deg ting.',
        omskrevet: 'Til Sara: «Så søtt! Jeg skal ikke si det til noen 🤐»',
        valg: {
            send: {
                tone: 'darlig',
                feedback:
                    '«Ikke si det til noen» stopper sjelden noe. Et skjermbilde gjør Saras private ord til noe hvem som helst kan se.',
            },
            endre: {
                tone: 'god',
                feedback: 'Godt valg. Du svarer Sara i stedet for å snakke om henne. Det er sånn tillit bygges.',
            },
            dropp: {
                tone: 'god',
                feedback: 'Godt valg. Det Sara fortalte deg, blir hos deg.',
            },
        },
    },
    {
        sted: 'Privat melding etter skolen',
        mottaker: 'Jonas',
        melding: 'Bra jobba med fremføringen i dag! Du var skikkelig god på slutten 👏',
        linser: {
            konsekvens:
                'Jonas var nervøs hele dagen. En liten melding kan gjøre at han gruer seg mindre neste gang.',
            plikt: 'Hvis alle sa fra når noen gjorde det bra, ville klassen blitt et tryggere sted for alle.',
            dygd: 'Det koster deg nesten ingenting å være raus. Det sier mye om hvem du er.',
        },
        mottakerSer: 'Jonas tok skjermbilde av meldingen din og viste den til moren sin.',
        valg: {
            send: {
                tone: 'god',
                feedback:
                    'Riktig! Etikk på nett handler ikke bare om å la være å såre. Gode ord treffer også et ekte menneske.',
            },
            endre: {
                tone: 'ok',
                feedback: 'Meldingen var allerede fin. Ikke tenk så lenge at du aldri sender den!',
            },
            dropp: {
                tone: 'darlig',
                feedback:
                    'Synd! Det finnes ingen grunn til å la være her. En vennlig melding kan bety mye for Jonas.',
            },
        },
    },
];

const TONE_STYLE: Record<Tone, string> = {
    god: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    ok: 'bg-blue-50 border-blue-200 text-blue-800',
    darlig: 'bg-rose-50 border-rose-200 text-rose-800',
};

const BLUR_BY_LENSES = [14, 9, 4, 0];

export function ForDuSender({
    title = 'Før du sender',
    scenarios = DEFAULT_SCENARIOS,
}: ForDuSenderProps) {
    const [index, setIndex] = useState(0);
    const [openLenses, setOpenLenses] = useState<LensId[]>([]);
    const [choice, setChoice] = useState<ChoiceId | null>(null);
    const [results, setResults] = useState<Tone[]>([]);
    const [done, setDone] = useState(false);

    const scenario = scenarios[index];
    const lensCount = openLenses.length;
    const faceBlur = choice ? 0 : BLUR_BY_LENSES[lensCount];
    const goodCount = results.filter((t) => t === 'god').length;

    const toggleLens = (id: LensId) => {
        if (choice) return;
        setOpenLenses((prev) => (prev.includes(id) ? prev : [...prev, id]));
    };

    const pick = (id: ChoiceId) => {
        if (choice) return;
        setChoice(id);
        setResults((prev) => [...prev, scenario.valg[id].tone]);
    };

    const next = () => {
        if (index + 1 >= scenarios.length) {
            setDone(true);
            return;
        }
        setIndex(index + 1);
        setOpenLenses([]);
        setChoice(null);
    };

    const reset = () => {
        setIndex(0);
        setOpenLenses([]);
        setChoice(null);
        setResults([]);
        setDone(false);
    };

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden my-8">
            {/* Header */}
            <div className="px-5 py-3 border-b border-slate-100 flex items-center gap-3">
                <MessageCircle className="w-5 h-5 text-indigo-500 shrink-0" />
                <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-slate-800">{title}</h3>
                    <p className="text-sm text-slate-500">
                        Åpne brillene for å se mottakeren tydeligere. Velg så hva du gjør.
                    </p>
                </div>
                <div className="flex gap-1.5" aria-label="Fremdrift">
                    {scenarios.map((_, i) => (
                        <span
                            key={i}
                            className={`h-2 w-6 rounded-full ${
                                i < results.length
                                    ? 'bg-indigo-500'
                                    : i === index && !done
                                      ? 'bg-indigo-200'
                                      : 'bg-slate-200'
                            }`}
                        />
                    ))}
                </div>
            </div>

            <AnimatePresence mode="wait">
                {done ? (
                    <motion.div
                        key="done"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="p-6 flex flex-col items-center text-center gap-3 bg-slate-50"
                    >
                        <motion.div
                            initial={{ rotate: -20, scale: 0 }}
                            animate={{ rotate: 0, scale: 1 }}
                            transition={{ type: 'spring', stiffness: 260, damping: 14 }}
                            className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center"
                        >
                            <Sparkles className="w-7 h-7 text-emerald-600" />
                        </motion.div>
                        <p className="text-lg font-semibold text-slate-800">
                            {goodCount} av {scenarios.length} gode valg
                        </p>
                        <p className="text-slate-600 max-w-md">
                            Hver gang du stoppet opp, ble ansiktet bak skjermen tydeligere. Det er hele
                            poenget: på nett ser du ikke mottakeren, men ordene dine treffer et ekte
                            menneske.
                        </p>
                        <p className="text-sm font-medium text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-full px-4 py-1.5">
                            Ville du sagt det ansikt til ansikt?
                        </p>
                    </motion.div>
                ) : (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -24 }}
                        transition={{ duration: 0.25 }}
                        className="p-5 grid gap-4 md:grid-cols-[1fr_200px]"
                    >
                        {/* Venstre: utkast + briller + valg */}
                        <div className="flex flex-col gap-3 min-w-0">
                            <div className="text-xs font-medium uppercase tracking-wide text-slate-400">
                                {scenario.sted}
                            </div>
                            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                                <div className="text-xs text-slate-400 mb-1">Utkast til {scenario.mottaker}</div>
                                <motion.div
                                    layout
                                    className={`inline-block rounded-2xl rounded-br-sm px-3 py-2 text-sm ${
                                        choice === 'dropp'
                                            ? 'bg-slate-200 text-slate-400 line-through'
                                            : 'bg-indigo-600 text-white'
                                    }`}
                                >
                                    {choice === 'endre' && scenario.omskrevet
                                        ? scenario.omskrevet
                                        : scenario.melding}
                                </motion.div>
                            </div>

                            <div className="grid grid-cols-3 gap-2">
                                {LENSES.map((lens) => {
                                    const open = openLenses.includes(lens.id);
                                    const Icon = lens.icon;
                                    return (
                                        <motion.button
                                            key={lens.id}
                                            whileTap={{ scale: 0.95 }}
                                            onClick={() => toggleLens(lens.id)}
                                            disabled={!!choice}
                                            className={`rounded-xl border px-2 py-2 text-left ${
                                                open
                                                    ? 'bg-indigo-50 border-indigo-200'
                                                    : 'bg-white border-slate-200 hover:shadow-md'
                                            } disabled:cursor-default`}
                                        >
                                            <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                                                <Icon className="w-4 h-4 text-indigo-500 shrink-0" />
                                                {lens.label}
                                            </div>
                                            <div className="text-xs text-slate-500">{lens.question}</div>
                                        </motion.button>
                                    );
                                })}
                            </div>

                            <div className="min-h-[3.5rem]">
                                <AnimatePresence mode="popLayout">
                                    {openLenses.length > 0 ? (
                                        <motion.p
                                            key={openLenses[openLenses.length - 1]}
                                            initial={{ opacity: 0, y: 6 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0 }}
                                            className="text-sm text-slate-700 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2"
                                        >
                                            {scenario.linser[openLenses[openLenses.length - 1]]}
                                        </motion.p>
                                    ) : (
                                        <motion.p
                                            key="tom"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="text-sm text-slate-400 italic px-1 py-2"
                                        >
                                            Klikk på en brille for å tenke gjennom meldingen.
                                        </motion.p>
                                    )}
                                </AnimatePresence>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {CHOICES.map((c) => {
                                    const Icon = c.icon;
                                    const picked = choice === c.id;
                                    return (
                                        <motion.button
                                            key={c.id}
                                            whileTap={{ scale: 0.95 }}
                                            onClick={() => pick(c.id)}
                                            disabled={!!choice}
                                            className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium ${
                                                picked
                                                    ? 'bg-indigo-600 text-white shadow-md'
                                                    : choice
                                                      ? 'bg-slate-100 text-slate-400'
                                                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                            }`}
                                        >
                                            <Icon className="w-4 h-4" />
                                            {c.label}
                                        </motion.button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Høyre: mottakeren */}
                        <div className="flex md:flex-col items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3">
                            <motion.div
                                animate={{ filter: `blur(${faceBlur}px)` }}
                                transition={{ duration: 0.5 }}
                                className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-br from-amber-200 to-rose-200 flex items-center justify-center shrink-0"
                            >
                                <UserRound className="w-10 h-10 text-rose-700" />
                            </motion.div>
                            <div className="text-sm text-center min-w-0">
                                <div className="font-semibold text-slate-700">{scenario.mottaker}</div>
                                <AnimatePresence mode="wait">
                                    {choice ? (
                                        <motion.p
                                            key="ser"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="text-slate-600 text-xs mt-1"
                                        >
                                            {choice === 'send'
                                                ? scenario.mottakerSer
                                                : 'Du valgte annerledes. Les hva som kunne skjedd under.'}
                                        </motion.p>
                                    ) : (
                                        <motion.p
                                            key="skjult"
                                            className="text-slate-400 text-xs mt-1"
                                        >
                                            {lensCount === 0
                                                ? 'Bak skjermen ser du ikke ansiktet.'
                                                : `${lensCount} av 3 briller åpnet`}
                                        </motion.p>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Feedback-sone */}
            <div className="px-5 pb-3 min-h-[3rem]">
                <AnimatePresence mode="wait">
                    {choice && !done ? (
                        <motion.div
                            key={`fb-${index}`}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className={`px-4 py-2.5 rounded-lg border text-sm ${TONE_STYLE[scenario.valg[choice].tone]}`}
                        >
                            {scenario.valg[choice].feedback}
                            {choice !== 'send' && (
                                <span className="block mt-1 text-xs opacity-80">
                                    Hvis du hadde sendt den: {scenario.mottakerSer}
                                </span>
                            )}
                        </motion.div>
                    ) : (
                        !done && (
                            <motion.p
                                key="vent"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="text-sm text-slate-400 py-2.5"
                            >
                                Situasjon {index + 1} av {scenarios.length}. Hva gjør du med meldingen?
                            </motion.p>
                        )
                    )}
                </AnimatePresence>
            </div>

            {/* Kontrollrad */}
            <div className="px-5 pb-4 flex items-center justify-between">
                {!done ? (
                    <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={next}
                        disabled={!choice}
                        className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-full px-6 py-2 text-sm font-medium"
                    >
                        {index + 1 >= scenarios.length ? 'Se resultatet' : 'Neste situasjon'}
                        <ArrowRight className="w-4 h-4" />
                    </motion.button>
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
