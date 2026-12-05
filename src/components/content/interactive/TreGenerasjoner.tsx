import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Languages, RotateCcw, Sparkles, User, XCircle } from 'lucide-react';

// TreGenerasjoner: eleven følger én tenkt samisk familie gjennom tre generasjoner. For hvert
// ledd velger eleven hva som skjedde i mange familier, og en «språkmåler» viser hvor mye samisk
// som blir igjen i familien.
//
// Lyspære-øyeblikket: Språket kan nesten forsvinne på én generasjon, men det tar flere
// generasjoner å få det tilbake. Derfor handler forsoning om mer enn en unnskyldning.
//
// Familien er tenkt, men det som skjer bygger på kildene i artikkelen (SNL om fornorsking,
// SSB om samisk i skolen og Stortinget om rapporten og unnskyldningen).

interface Valg {
    tekst: string;
    riktig: boolean;
    svar: string;
}

interface Ledd {
    id: string;
    navn: string;
    rolle: string;
    fodt: string;
    situasjon: string;
    sporsmal: string;
    valg: Valg[];
    sprak: number;
    etterpa: string;
}

interface TreGenerasjonerProps {
    title?: string;
}

const LEDD: Ledd[] = [
    {
        id: 'maret',
        navn: 'Máret',
        rolle: 'Bestemor',
        fodt: 'født 1945',
        situasjon:
            'Máret vokser opp i Finnmark. Hjemme snakker alle samisk. Da hun er sju år, må hun flytte inn på en internatskole, en skole der elevene også bor.',
        sporsmal: 'Hva skjer når Máret snakker samisk med venninna si på skolen?',
        valg: [
            {
                tekst: 'Læreren roser henne fordi hun kan to språk.',
                riktig: false,
                svar: 'Nei. Reglene sa at undervisningen skulle være på norsk. Samisk skulle bare brukes som hjelp når det var helt nødvendig.',
            },
            {
                tekst: 'Hun får beskjed om å slutte, og kan bli straffet.',
                riktig: true,
                svar: 'Riktig. Mange steder fikk elevene ikke lov til å snakke samisk med hverandre, og noen fikk fysisk straff for det.',
            },
            {
                tekst: 'Ingen bryr seg. Alle språk er like velkomne.',
                riktig: false,
                svar: 'Nei. Skolen var et av statens viktigste verktøy for å gjøre samiske barn norske.',
            },
        ],
        sprak: 60,
        etterpa:
            'Máret kan fortsatt samisk. Men hun har lært at språket hennes er noe å skamme seg over.',
    },
    {
        id: 'nils',
        navn: 'Nils',
        rolle: 'Pappa',
        fodt: 'født 1972',
        situasjon:
            'Máret får sønnen Nils. Hun husker hvor vondt det var på internatskolen. Hun vil at Nils skal få det lettere enn henne.',
        sporsmal: 'Hva skjedde i mange familier som Márets?',
        valg: [
            {
                tekst: 'Foreldrene snakket mest norsk med barna, så de skulle slippe det samme.',
                riktig: true,
                svar: 'Riktig. Mange sluttet å gi språket videre. Derfor kan mange samer i dag ikke snakke samisk.',
            },
            {
                tekst: 'Alle foreldre snakket bare samisk hjemme, og språket ble sterkere.',
                riktig: false,
                svar: 'Noen familier holdt fast på språket, særlig i indre Finnmark. Men mange andre sluttet å snakke samisk med barna.',
            },
            {
                tekst: 'Familien flyttet til Sverige for å lære svensk.',
                riktig: false,
                svar: 'Nei. Det som skjedde, var at mange snakket norsk med barna sine for å skåne dem.',
            },
        ],
        sprak: 20,
        etterpa:
            'Nils forstår noen ord, men han kan ikke snakke samisk. På én generasjon er språket nesten borte i familien.',
    },
    {
        id: 'elle',
        navn: 'Elle',
        rolle: 'Barnebarn',
        fodt: 'født 2011',
        situasjon:
            'Elle er 14 år i dag. Hun vil lære språket som bestemor Máret ble straffet for å snakke.',
        sporsmal: 'Hva kan hjelpe Elle i dag?',
        valg: [
            {
                tekst: 'Ingenting. Det er for sent å lære samisk.',
                riktig: false,
                svar: 'Nei. Det er ikke for sent. Flere elever lærer samisk i dag enn for ti år siden.',
            },
            {
                tekst: 'Hun kan få samisk som fag på skolen.',
                riktig: true,
                svar: 'Riktig. I 2024 lærte 2 776 elever i grunnskolen samisk som første- eller andrespråk. I 2014 var tallet 2 116.',
            },
            {
                tekst: 'Hun må flytte til et annet land for å lære det.',
                riktig: false,
                svar: 'Nei. Elle kan lære samisk på skolen i Norge, og hun kan øve med bestemor hjemme.',
            },
        ],
        sprak: 55,
        etterpa:
            'Elle lærer samisk på skolen og øver med bestemor Máret. Språket er på vei tilbake, men det går sakte.',
    },
];

type Phase = 'active' | 'complete';

export function TreGenerasjoner({ title = 'Tre generasjoner, ett språk' }: TreGenerasjonerProps) {
    const [steg, setSteg] = useState(0);
    const [phase, setPhase] = useState<Phase>('active');
    const [besvart, setBesvart] = useState<boolean[]>([false, false, false]);
    const [feil, setFeil] = useState<number | null>(null);

    const ledd = LEDD[steg];

    const velg = (i: number) => {
        if (besvart[steg]) return;
        if (ledd.valg[i].riktig) {
            const nye = [...besvart];
            nye[steg] = true;
            setBesvart(nye);
            setFeil(null);
        } else {
            setFeil(i);
        }
    };

    const neste = () => {
        if (steg < LEDD.length - 1) {
            setSteg(steg + 1);
            setFeil(null);
        } else {
            setPhase('complete');
        }
    };

    const reset = () => {
        setSteg(0);
        setPhase('active');
        setBesvart([false, false, false]);
        setFeil(null);
    };

    const riktigValg = ledd.valg.find((v) => v.riktig);
    const feedback = besvart[steg]
        ? { tone: 'ok' as const, tekst: `${riktigValg?.svar} ${ledd.etterpa}` }
        : feil !== null
          ? { tone: 'feil' as const, tekst: `${ledd.valg[feil].svar} Prøv igjen.` }
          : null;

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden my-6">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
                <Languages className="w-5 h-5 text-indigo-500 shrink-0" />
                <div>
                    <h3 className="font-semibold text-slate-800">{title}</h3>
                    <p className="text-sm text-slate-500">
                        Følg en tenkt samisk familie. Velg hva som skjer, og se hvor mye samisk som
                        blir igjen.
                    </p>
                </div>
            </div>

            {/* Språkmåler for de tre generasjonene */}
            <div className="px-5 pt-4 grid grid-cols-3 gap-3">
                {LEDD.map((l, i) => {
                    const vis = besvart[i];
                    const aktiv = i === steg && phase === 'active';
                    const start = i === 0 ? 100 : LEDD[i - 1].sprak;
                    return (
                        <div
                            key={l.id}
                            className={`rounded-xl border p-3 ${
                                aktiv
                                    ? 'border-indigo-300 bg-indigo-50'
                                    : 'border-slate-200 bg-slate-50'
                            }`}
                        >
                            <div className="flex items-center gap-2">
                                <User className="w-4 h-4 text-slate-500 shrink-0" />
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold text-slate-800 truncate">
                                        {l.navn}
                                    </p>
                                    <p className="text-xs text-slate-500 truncate">
                                        {l.rolle}, {l.fodt}
                                    </p>
                                </div>
                            </div>
                            <div className="mt-2 h-3 rounded-full bg-slate-200 overflow-hidden">
                                <motion.div
                                    className="h-full rounded-full bg-indigo-500"
                                    initial={false}
                                    animate={{
                                        width: `${vis ? l.sprak : i === 0 || besvart[i - 1] ? start : 0}%`,
                                    }}
                                    transition={{ duration: 0.8, ease: 'easeOut' }}
                                />
                            </div>
                            <p className="mt-1 text-xs text-slate-500">
                                {vis ? `Samisk i familien: ${l.sprak} %` : 'Samisk i familien: ?'}
                            </p>
                        </div>
                    );
                })}
            </div>

            <div className="p-5">
                <AnimatePresence mode="wait">
                    {phase === 'active' ? (
                        <motion.div
                            key={ledd.id}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <p className="text-slate-700">{ledd.situasjon}</p>
                            <p className="mt-3 font-semibold text-slate-800">{ledd.sporsmal}</p>
                            <div className="mt-3 grid gap-2">
                                {ledd.valg.map((v, i) => {
                                    const valgtRiktig = besvart[steg] && v.riktig;
                                    const valgtFeil = feil === i;
                                    return (
                                        <motion.button
                                            key={v.tekst}
                                            onClick={() => velg(i)}
                                            whileTap={{ scale: 0.98 }}
                                            animate={valgtFeil ? { x: [0, -6, 6, -4, 4, 0] } : {}}
                                            className={`text-left rounded-xl border px-4 py-2.5 text-sm shadow-sm ${
                                                valgtRiktig
                                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                                    : valgtFeil
                                                      ? 'bg-rose-50 border-rose-300 text-rose-700'
                                                      : besvart[steg]
                                                        ? 'bg-white border-slate-200 text-slate-400'
                                                        : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300 hover:shadow-md'
                                            }`}
                                        >
                                            {v.tekst}
                                        </motion.button>
                                    );
                                })}
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="ferdig"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                            className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-emerald-800"
                        >
                            <div className="flex items-center gap-2 font-semibold">
                                <motion.span
                                    animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.3, 1] }}
                                    transition={{ duration: 0.8 }}
                                >
                                    <Sparkles className="w-5 h-5" />
                                </motion.span>
                                Du har fulgt hele familien
                            </div>
                            <p className="mt-2 text-sm">
                                Fra 100 til 20 prosent tok bare én generasjon. Fra 20 og opp igjen
                                tar mye lengre tid. Språket kommer ikke tilbake av seg selv. Det
                                trenger skoler, lærere og familier som orker å begynne på nytt.
                                Derfor handler forsoning om mer enn at Stortinget ba om unnskyldning
                                i 2024.
                            </p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Feedback-sone */}
            <div className="px-5 pb-4 min-h-[3.5rem]">
                <AnimatePresence mode="wait">
                    {phase === 'active' && feedback ? (
                        <motion.div
                            key={`${steg}-${feedback.tone}-${feil}`}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className={`flex gap-2 px-4 py-3 rounded-lg border text-sm ${
                                feedback.tone === 'ok'
                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                    : 'bg-rose-50 border-rose-200 text-rose-700'
                            }`}
                        >
                            {feedback.tone === 'ok' ? (
                                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                            ) : (
                                <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                            )}
                            <span>{feedback.tekst}</span>
                        </motion.div>
                    ) : phase === 'active' ? (
                        <motion.p
                            key="hint"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="px-4 py-3 rounded-lg border bg-blue-50 border-blue-200 text-blue-700 text-sm"
                        >
                            Generasjon {steg + 1} av 3: velg det svaret du tror stemmer.
                        </motion.p>
                    ) : null}
                </AnimatePresence>
            </div>

            <div className="px-5 pb-5 flex items-center justify-between">
                {phase === 'active' ? (
                    <button
                        onClick={neste}
                        disabled={!besvart[steg]}
                        className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-full px-6 py-2 text-sm font-medium"
                    >
                        {steg < LEDD.length - 1 ? 'Neste generasjon' : 'Se hele familien'}
                    </button>
                ) : (
                    <span />
                )}
                <button
                    onClick={reset}
                    className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full px-4 py-2 text-sm"
                >
                    <RotateCcw className="w-4 h-4" />
                    Tilbakestill
                </button>
            </div>
        </div>
    );
}
