import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    CheckCircle2,
    Gavel,
    RotateCcw,
    Scale,
    ShieldAlert,
    Wind,
    XCircle,
    Lightbulb,
} from 'lucide-react';

// FosenVekta: eleven legger seks argumenter i Fosen-saken på en vekt - for turbinene eller for
// reindriften. Vekta ender i balanse: begge sider har gode argumenter. Så spør eleven
// «Hva sa Høyesterett?», og vekta blir byttet ut med tre spørsmål retten faktisk stilte.
//
// Lyspære-øyeblikket: Høyesterett brukte ikke en vekt. Retten til å utøve sin kultur
// (artikkel 27 i FN-konvensjonen) er en grense. Blir skaden stor nok, er det et brudd - uansett
// hvor tungt det som ligger på den andre siden er. Og på Fosen fantes det andre måter å lage
// grønn strøm på.
//
// Argumentene og dommens tre steg følger kildene i artikkelen (SNL, Høyesterett, Altinget).

type Side = 'vind' | 'rein';
type Phase = 'sorter' | 'balanse' | 'dom' | 'ferdig';

interface Argument {
    id: string;
    hvem: string;
    tekst: string;
    side: Side;
    forklaring: string;
}

interface FosenVektaProps {
    title?: string;
}

const ARGUMENTER: Argument[] = [
    {
        id: 'strom',
        hvem: 'Utbyggeren',
        tekst: 'Vindparkene til Fosen Vind kan gi strøm til rundt 170 000 husstander.',
        side: 'vind',
        forklaring: 'Mye fornybar strøm er et sterkt argument for at turbinene skal stå.',
    },
    {
        id: 'beite',
        hvem: 'Reindriftssamene',
        tekst: 'Fjellene der turbinene står, var vinterbeite for reinen.',
        side: 'rein',
        forklaring: 'Uten vinterbeite har ikke reinen nok mat gjennom vinteren.',
    },
    {
        id: 'klima',
        hvem: 'Staten',
        tekst: 'Norge trenger mer fornybar energi for å kutte klimagasser.',
        side: 'vind',
        forklaring: 'Også Høyesterett sa at det grønne skiftet er viktig.',
    },
    {
        id: 'kultur',
        hvem: 'Reindriftssamene',
        tekst: 'Reindrift er en del av sørsamisk kultur. Forsvinner reindrifta, forsvinner mer enn en jobb.',
        side: 'rein',
        forklaring: 'Det er nettopp retten til å utøve sin kultur som er vernet i artikkel 27.',
    },
    {
        id: 'penger',
        hvem: 'Utbyggeren',
        tekst: 'Vindparkene er allerede bygd, for rundt 11 milliarder kroner.',
        side: 'vind',
        forklaring: 'Å rive noe som er bygd, koster mye. Det taler for å la turbinene stå.',
    },
    {
        id: 'ungdom',
        hvem: 'Unge klimaaktivister',
        tekst: 'Vi vil ha grønn strøm, men ikke ved å bryte menneskerettighetene.',
        side: 'rein',
        forklaring:
            'I 2023 aksjonerte klimaorganisasjonen Natur og Ungdom sammen med samisk ungdom for reindriftssamene.',
    },
];

const DOMSTEG = [
    {
        sporsmal: 'Fikk reindriften store skader?',
        svar: 'Ja',
        tekst: 'Retten mente utbyggingen fikk «vesentlige negative konsekvenser» for reindriftssamenes mulighet til å utøve kulturen sin.',
    },
    {
        sporsmal: 'Kan klimagevinsten veie opp for skaden?',
        svar: 'Nei',
        tekst: 'Artikkel 27 er ikke en vekt, men en grense. Er skaden stor nok, er det et brudd - uansett hvor mye godt som ligger på den andre siden.',
    },
    {
        sporsmal: 'Fantes det andre måter å lage grønn strøm på?',
        svar: 'Ja',
        tekst: 'Det fantes andre utbyggingsmåter som var mindre skadelige for reindriften. Derfor var det ikke egentlig klima mot reindrift.',
    },
];

export function FosenVekta({ title = 'Fosen-vekta: Hvem skal vinne?' }: FosenVektaProps) {
    const [plassert, setPlassert] = useState<Record<string, Side>>({});
    const [sisteFeil, setSisteFeil] = useState<string | null>(null);
    const [sisteRiktig, setSisteRiktig] = useState<string | null>(null);
    const [phase, setPhase] = useState<Phase>('sorter');
    const [domSteg, setDomSteg] = useState(0);

    const gjenstaar = ARGUMENTER.filter((a) => !plassert[a.id]);
    const aktivt = gjenstaar[0];
    const vind = ARGUMENTER.filter((a) => plassert[a.id] === 'vind');
    const rein = ARGUMENTER.filter((a) => plassert[a.id] === 'rein');
    // Positiv vinkel = vekta tipper mot reinsiden (høyre)
    const vinkel = Math.max(-14, Math.min(14, (rein.length - vind.length) * 5));

    const velg = (side: Side) => {
        if (!aktivt) return;
        if (aktivt.side !== side) {
            setSisteFeil(aktivt.id);
            setSisteRiktig(null);
            return;
        }
        const neste = { ...plassert, [aktivt.id]: side };
        setPlassert(neste);
        setSisteFeil(null);
        setSisteRiktig(aktivt.id);
        if (Object.keys(neste).length === ARGUMENTER.length) setPhase('balanse');
    };

    const nesteDomSteg = () => {
        if (domSteg + 1 >= DOMSTEG.length) setPhase('ferdig');
        else setDomSteg(domSteg + 1);
    };

    const reset = () => {
        setPlassert({});
        setSisteFeil(null);
        setSisteRiktig(null);
        setPhase('sorter');
        setDomSteg(0);
    };

    const sistRiktigArg = ARGUMENTER.find((a) => a.id === sisteRiktig);
    const feilArg = ARGUMENTER.find((a) => a.id === sisteFeil);
    const visDom = phase === 'dom' || phase === 'ferdig';

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden my-8">
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                <Scale className="w-5 h-5 text-indigo-500 shrink-0" />
                <div>
                    <h3 className="font-semibold text-slate-800">{title}</h3>
                    <p className="text-sm text-slate-500">
                        {visDom
                            ? 'Se hvordan Høyesterett tenkte - steg for steg.'
                            : 'Legg hvert argument på riktig side av vekta.'}
                    </p>
                </div>
            </div>

            <div className="p-5 sm:p-6">
                {!visDom && (
                    <>
                        {/* Vekta */}
                        <div className="relative h-40 sm:h-44 mb-4 select-none">
                            {/* Stolpe */}
                            <div className="absolute left-1/2 -translate-x-1/2 top-6 bottom-0 w-2 rounded-full bg-slate-300" />
                            <div className="absolute left-1/2 -translate-x-1/2 bottom-0 w-24 h-3 rounded-full bg-slate-300" />
                            <motion.div
                                className="absolute left-[6%] right-[6%] top-6 h-0"
                                animate={{ rotate: vinkel }}
                                transition={{ type: 'spring', stiffness: 120, damping: 12 }}
                                style={{ transformOrigin: '50% 50%' }}
                            >
                                <div className="absolute inset-x-0 -top-1 h-2 rounded-full bg-slate-400" />
                                {/* Venstre skål: turbiner */}
                                <motion.div
                                    className="absolute left-0 top-2 w-[42%] rounded-xl border border-sky-200 bg-sky-50 p-2 min-h-[5.5rem]"
                                    animate={{ rotate: -vinkel }}
                                >
                                    <div className="flex items-center gap-1 text-xs font-semibold text-sky-700 mb-1">
                                        <Wind className="w-4 h-4" /> For turbinene
                                    </div>
                                    <div className="flex flex-wrap gap-1">
                                        <AnimatePresence>
                                            {vind.map((a) => (
                                                <motion.span
                                                    key={a.id}
                                                    initial={{ scale: 0, opacity: 0 }}
                                                    animate={{ scale: 1, opacity: 1 }}
                                                    className="text-[11px] px-2 py-0.5 rounded-full bg-sky-200 text-sky-800"
                                                >
                                                    {a.hvem}
                                                </motion.span>
                                            ))}
                                        </AnimatePresence>
                                    </div>
                                </motion.div>
                                {/* Høyre skål: rein */}
                                <motion.div
                                    className="absolute right-0 top-2 w-[42%] rounded-xl border border-amber-200 bg-amber-50 p-2 min-h-[5.5rem]"
                                    animate={{ rotate: -vinkel }}
                                >
                                    <div className="flex items-center gap-1 text-xs font-semibold text-amber-700 mb-1">
                                        <span aria-hidden>🦌</span> For reindriften
                                    </div>
                                    <div className="flex flex-wrap gap-1">
                                        <AnimatePresence>
                                            {rein.map((a) => (
                                                <motion.span
                                                    key={a.id}
                                                    initial={{ scale: 0, opacity: 0 }}
                                                    animate={{ scale: 1, opacity: 1 }}
                                                    className="text-[11px] px-2 py-0.5 rounded-full bg-amber-200 text-amber-800"
                                                >
                                                    {a.hvem}
                                                </motion.span>
                                            ))}
                                        </AnimatePresence>
                                    </div>
                                </motion.div>
                            </motion.div>
                        </div>

                        {/* Aktivt argument */}
                        <AnimatePresence mode="wait">
                            {aktivt ? (
                                <motion.div
                                    key={aktivt.id}
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={
                                        sisteFeil === aktivt.id
                                            ? { opacity: 1, y: 0, x: [0, -8, 8, -5, 5, 0] }
                                            : { opacity: 1, y: 0 }
                                    }
                                    exit={{ opacity: 0, y: -12 }}
                                    transition={{ duration: 0.35 }}
                                    className="rounded-xl border border-slate-200 bg-slate-50 p-4 shadow-sm"
                                >
                                    <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        {aktivt.hvem} sier · {ARGUMENTER.length - gjenstaar.length + 1} av{' '}
                                        {ARGUMENTER.length}
                                    </div>
                                    <p className="mt-1 text-slate-800 font-medium">«{aktivt.tekst}»</p>
                                    <div className="mt-3 grid grid-cols-2 gap-2">
                                        <button
                                            onClick={() => velg('vind')}
                                            className="flex items-center justify-center gap-2 rounded-full bg-sky-100 hover:bg-sky-200 text-sky-800 px-4 py-2 text-sm font-medium"
                                        >
                                            <Wind className="w-4 h-4" /> For turbinene
                                        </button>
                                        <button
                                            onClick={() => velg('rein')}
                                            className="flex items-center justify-center gap-2 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-800 px-4 py-2 text-sm font-medium"
                                        >
                                            <span aria-hidden>🦌</span> For reindriften
                                        </button>
                                    </div>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="balanse"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-blue-800"
                                >
                                    <p className="font-semibold">Vekta står i balanse.</p>
                                    <p className="text-sm mt-1">
                                        Begge sider har gode argumenter. Hvordan kan en domstol
                                        avgjøre en slik sak?
                                    </p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </>
                )}

                {visDom && (
                    <div className="space-y-3">
                        {DOMSTEG.slice(0, domSteg + 1).map((s, i) => (
                            <motion.div
                                key={s.sporsmal}
                                initial={{ opacity: 0, x: -16 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.35 }}
                                className={`rounded-xl border p-4 ${
                                    i === 1
                                        ? 'border-rose-200 bg-rose-50'
                                        : 'border-slate-200 bg-slate-50'
                                }`}
                            >
                                <div className="flex items-start gap-3">
                                    {i === 1 ? (
                                        <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                                    ) : (
                                        <Gavel className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                                    )}
                                    <div>
                                        <div className="font-semibold text-slate-800">
                                            {i + 1}. {s.sporsmal}{' '}
                                            <span
                                                className={`ml-1 px-2 py-0.5 rounded-full text-xs ${
                                                    s.svar === 'Ja'
                                                        ? 'bg-emerald-100 text-emerald-700'
                                                        : 'bg-rose-100 text-rose-700'
                                                }`}
                                            >
                                                {s.svar}
                                            </span>
                                        </div>
                                        <p className="text-sm text-slate-600 mt-1">{s.tekst}</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>

            {/* Feedback-sone (alltid til stede) */}
            <div className="mx-5 sm:mx-6 mb-4 min-h-[3.25rem]">
                <AnimatePresence mode="wait">
                    {phase === 'ferdig' ? (
                        <motion.div
                            key="ferdig"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: [0.9, 1.04, 1] }}
                            transition={{ duration: 0.5 }}
                            className="flex items-start gap-2 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm"
                        >
                            <Lightbulb className="w-5 h-5 shrink-0" />
                            <span>
                                Høyesterett brukte ingen vekt. Retten til å utøve sin kultur er en
                                grense. Klimamålet var viktig, men det kunne nås på andre måter -
                                og derfor kunne det ikke brukes til å skyve grensen.
                            </span>
                        </motion.div>
                    ) : feilArg ? (
                        <motion.div
                            key={'feil-' + feilArg.id}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex items-start gap-2 px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm"
                        >
                            <XCircle className="w-5 h-5 shrink-0" />
                            <span>Ikke helt. Hvem har nytte av dette argumentet? Prøv den andre siden.</span>
                        </motion.div>
                    ) : sistRiktigArg && phase === 'sorter' ? (
                        <motion.div
                            key={'riktig-' + sistRiktigArg.id}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex items-start gap-2 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm"
                        >
                            <CheckCircle2 className="w-5 h-5 shrink-0" />
                            <span>{sistRiktigArg.forklaring}</span>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="noytral"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="px-4 py-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-500 text-sm"
                        >
                            {phase === 'balanse'
                                ? 'Trykk på knappen for å se hva Høyesterett gjorde.'
                                : phase === 'dom'
                                  ? 'Les svaret, og gå videre til neste spørsmål.'
                                  : 'Hvem har nytte av argumentet - turbinene eller reindriften?'}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Kontrollrad */}
            <div className="px-5 sm:px-6 pb-5 flex items-center justify-between gap-3">
                {phase === 'balanse' ? (
                    <button
                        onClick={() => setPhase('dom')}
                        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full px-6 py-2 text-sm font-medium"
                    >
                        <Gavel className="w-4 h-4" /> Hva sa Høyesterett?
                    </button>
                ) : phase === 'dom' ? (
                    <button
                        onClick={nesteDomSteg}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full px-6 py-2 text-sm font-medium"
                    >
                        {domSteg + 1 >= DOMSTEG.length ? 'Se konklusjonen' : 'Neste spørsmål'}
                    </button>
                ) : (
                    <span className="text-sm text-slate-400">
                        {phase === 'ferdig'
                            ? 'Ferdig!'
                            : `${ARGUMENTER.length - gjenstaar.length} av ${ARGUMENTER.length} plassert`}
                    </span>
                )}
                <button
                    onClick={reset}
                    className="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full px-4 py-2 text-sm"
                >
                    <RotateCcw className="w-4 h-4" /> Tilbakestill
                </button>
            </div>
        </div>
    );
}
