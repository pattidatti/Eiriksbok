import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    CheckCircle2,
    GraduationCap,
    Heart,
    MessageCircle,
    RotateCcw,
    Send,
    Sparkles,
    Trophy,
    UserRound,
    Users,
} from 'lucide-react';

// SammeBeskjed: eleven har én beskjed å gi, men tre mottakere. Tre meldinger er skrevet i
// ulik tone. Eleven velger en melding og sender den til en mottaker. Feil tone gir en rar
// reaksjon (bestemor skjønner ikke chat-språk, vennene ler av en høflig melding). Riktig tone
// gir en vennlig reaksjon.
//
// Lyspære-øyeblikket: Du er ikke falsk når du snakker forskjellig til ulike folk. Du er én
// person med mange roller, og hver rolle har sine egne forventninger. Bryter du dem, merker
// du det på reaksjonen.
//
// Begrepene bygger på kildene i artikkelen (SNL om rolle og om Erving Goffman).

type MottakerId = 'a' | 'b' | 'c';

interface Mottaker {
    id: MottakerId;
    navn: string;
    duEr: string;
    Ikon: typeof Heart;
    farge: string;
}

interface Melding {
    id: string;
    tekst: string;
    passerFor: MottakerId;
    reaksjon: Record<MottakerId, string>;
}

interface Situasjon {
    id: string;
    beskjed: string;
    mottakere: Mottaker[];
    meldinger: Melding[];
    innsikt: string;
}

const SITUASJONER: Situasjon[] = [
    {
        id: 'syk',
        beskjed: 'Du er blitt syk og kan ikke være med på lørdag.',
        mottakere: [
            { id: 'a', navn: 'Bestemor', duEr: 'barnebarn', Ikon: Heart, farge: 'bg-rose-400' },
            {
                id: 'b',
                navn: 'Gruppechatten',
                duEr: 'venn',
                Ikon: MessageCircle,
                farge: 'bg-emerald-400',
            },
            { id: 'c', navn: 'Fotballtreneren', duEr: 'spiller', Ikon: Trophy, farge: 'bg-sky-400' },
        ],
        meldinger: [
            {
                id: 'syk-chat',
                tekst: 'syk 🤒 blir ikke med lør. sorry!!',
                passerFor: 'b',
                reaksjon: {
                    a: 'Hva betyr «lør»? Er du sint på meg, vennen?',
                    b: 'neei!! god bedring 🫶',
                    c: '«Lør»? Neste gang vil jeg at du sier fra ordentlig.',
                },
            },
            {
                id: 'syk-trener',
                tekst: 'Hei. Jeg er syk og kan ikke spille på lørdag. Beklager at jeg sier fra sent.',
                passerFor: 'c',
                reaksjon: {
                    a: 'Så stivt du skriver! Er alt i orden med deg, vennen?',
                    b: '«Beklager at jeg sier fra sent» 😂 snakker du med sjefen din?',
                    c: 'Takk for at du sier fra. God bedring, vi ses på trening!',
                },
            },
            {
                id: 'syk-bestemor',
                tekst: 'Hei! Jeg er dessverre blitt syk og kan ikke komme på lørdag. Jeg håper du får en fin dag. Klem fra meg ❤️',
                passerFor: 'a',
                reaksjon: {
                    a: 'Så snilt av deg å si fra. God bedring, vennen min! ❤️',
                    b: '«Klem fra meg» 😂 hvem er du, bestemora mi?',
                    c: 'Takk for klemmen ... men kampen går uansett. God bedring.',
                },
            },
        ],
        innsikt:
            'Samme beskjed, tre ganger. Men du var tre ulike ting: barnebarn, venn og spiller. Hver rolle har sine egne forventninger til hvordan du skal snakke.',
    },
    {
        id: 'lekse',
        beskjed: 'Du skjønner ikke oppgave 3 i matteleksa og trenger hjelp.',
        mottakere: [
            {
                id: 'a',
                navn: 'Mattelæreren',
                duEr: 'elev',
                Ikon: GraduationCap,
                farge: 'bg-indigo-400',
            },
            {
                id: 'b',
                navn: 'Storesøster',
                duEr: 'lillesøsken',
                Ikon: UserRound,
                farge: 'bg-amber-400',
            },
            { id: 'c', navn: 'Klassechatten', duEr: 'klassekamerat', Ikon: Users, farge: 'bg-emerald-400' },
        ],
        meldinger: [
            {
                id: 'lekse-chat',
                tekst: 'noen som har gjort oppg 3 i matte?? fatter null',
                passerFor: 'c',
                reaksjon: {
                    a: '«Fatter null»? Skriv gjerne hele setninger når du skriver til meg.',
                    b: 'Hvorfor skriver du til meg som om jeg er en hel klasse?',
                    c: 'samme 😩 Amir har gjort den, spør ham',
                },
            },
            {
                id: 'lekse-laerer',
                tekst: 'Hei. Jeg skjønner ikke oppgave 3 i matteleksa. Kan du forklare den i timen i morgen?',
                passerFor: 'a',
                reaksjon: {
                    a: 'Så bra at du spør! Vi tar den først i timen i morgen.',
                    b: '«Kan du forklare den i timen»?? Jeg er søsteren din, ikke læreren din 😂',
                    c: 'hvorfor skriver du som om du snakker med læreren 😂',
                },
            },
            {
                id: 'lekse-soster',
                tekst: 'kan du hjelpe meg med matte?? pls, jeg tar oppvasken for deg i kveld',
                passerFor: 'b',
                reaksjon: {
                    a: 'Oppvasken trenger du ikke ta for meg. Men skriv litt mer ordentlig neste gang.',
                    b: 'Deal. Kom inn på rommet mitt om ti minutter.',
                    c: 'oppvasken?? vi er ikke søsknene dine 😂',
                },
            },
        ],
        innsikt:
            'Elev, lillesøsken og klassekamerat. Når du bommer på tonen, reagerer folk. Det er slik du merker at rollen har forventninger, selv om ingen har skrevet dem ned.',
    },
];

type Fase = 'aktiv' | 'runde-ferdig' | 'ferdig';

interface SisteSending {
    melding: string;
    mottaker: MottakerId;
    riktig: boolean;
}

interface SammeBeskjedProps {
    title?: string;
}

export function SammeBeskjed({ title = 'Samme beskjed, tre mottakere' }: SammeBeskjedProps) {
    const [runde, setRunde] = useState(0);
    const [valgt, setValgt] = useState<string | null>(null);
    const [sendt, setSendt] = useState<Partial<Record<MottakerId, string>>>({});
    const [siste, setSiste] = useState<SisteSending | null>(null);
    const [bom, setBom] = useState(0);
    const [fase, setFase] = useState<Fase>('aktiv');

    const sit = SITUASJONER[runde];
    const brukte = new Set(Object.values(sendt));
    const valgtMelding = sit.meldinger.find((m) => m.id === valgt) ?? null;

    const send = (mottaker: MottakerId) => {
        if (!valgtMelding || sendt[mottaker] || fase !== 'aktiv') return;
        const riktig = valgtMelding.passerFor === mottaker;
        setSiste({ melding: valgtMelding.id, mottaker, riktig });
        if (riktig) {
            const ny = { ...sendt, [mottaker]: valgtMelding.id };
            setSendt(ny);
            setValgt(null);
            if (Object.keys(ny).length === sit.mottakere.length) {
                setFase(runde === SITUASJONER.length - 1 ? 'ferdig' : 'runde-ferdig');
            }
        } else {
            setBom((b) => b + 1);
        }
    };

    const nesteRunde = () => {
        setRunde((r) => r + 1);
        setValgt(null);
        setSendt({});
        setSiste(null);
        setFase('aktiv');
    };

    const nullstill = () => {
        setRunde(0);
        setValgt(null);
        setSendt({});
        setSiste(null);
        setBom(0);
        setFase('aktiv');
    };

    const sisteMelding = siste ? sit.meldinger.find((m) => m.id === siste.melding) : null;
    const sisteMottaker = siste ? sit.mottakere.find((m) => m.id === siste.mottaker) : null;

    let feedback: { tekst: string; stil: string };
    if (fase !== 'aktiv') {
        feedback = { tekst: sit.innsikt, stil: 'bg-emerald-50 border-emerald-200 text-emerald-700' };
    } else if (siste && sisteMelding && sisteMottaker) {
        feedback = siste.riktig
            ? {
                  tekst: `Riktig tone! Overfor ${sisteMottaker.navn.toLowerCase()} er du ${sisteMottaker.duEr}, og meldingen passet rollen.`,
                  stil: 'bg-emerald-50 border-emerald-200 text-emerald-700',
              }
            : {
                  tekst: `Feil tone. Overfor ${sisteMottaker.navn.toLowerCase()} er du ${sisteMottaker.duEr}, og meldingen brøt forventningene. Se reaksjonen - prøv en annen melding.`,
                  stil: 'bg-rose-50 border-rose-200 text-rose-700',
              };
    } else if (valgtMelding) {
        feedback = {
            tekst: 'Bra! Trykk nå på den du vil sende meldingen til.',
            stil: 'bg-blue-50 border-blue-200 text-blue-700',
        };
    } else {
        feedback = {
            tekst: 'Trykk på en melding nederst, og så på den du vil sende den til.',
            stil: 'bg-slate-50 border-slate-200 text-slate-500',
        };
    }

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden my-8">
            {/* Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                <Send className="w-5 h-5 text-indigo-500 shrink-0" />
                <div className="min-w-0">
                    <h3 className="font-semibold text-slate-800">{title}</h3>
                    <p className="text-sm text-slate-500">
                        Send hver melding til den den passer for. Se hva som skjer når tonen er feil.
                    </p>
                </div>
                <span className="ml-auto text-xs font-medium text-slate-400 shrink-0">
                    {runde + 1} / {SITUASJONER.length}
                </span>
            </div>

            <div className="p-5 sm:p-6">
                <AnimatePresence mode="wait">
                    {fase === 'ferdig' ? (
                        <motion.div
                            key="ferdig"
                            initial={{ opacity: 0, scale: 0.94 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ type: 'spring', stiffness: 200, damping: 18 }}
                            className="text-center py-4"
                        >
                            <motion.div
                                initial={{ rotate: -20, scale: 0 }}
                                animate={{ rotate: 0, scale: 1 }}
                                transition={{ type: 'spring', stiffness: 260, damping: 12, delay: 0.1 }}
                                className="inline-flex rounded-full bg-emerald-100 p-4 mb-3"
                            >
                                <Sparkles className="w-8 h-8 text-emerald-600" />
                            </motion.div>
                            <p className="text-lg font-semibold text-slate-800 mb-2">
                                Seks meldinger, seks roller - én person.
                            </p>
                            <p className="text-slate-600 max-w-xl mx-auto">
                                Du var barnebarn, venn, spiller, elev, lillesøsken og klassekamerat.
                                Du var ikke falsk i noen av dem. Du tilpasset deg forventningene som
                                hører til hver rolle.
                            </p>
                            <p className="text-sm text-slate-400 mt-3">
                                {bom === 0
                                    ? 'Du traff tonen hver gang.'
                                    : `Du bommet på tonen ${bom} ${bom === 1 ? 'gang' : 'ganger'} - og merket det straks på reaksjonen.`}
                            </p>
                        </motion.div>
                    ) : (
                        <motion.div
                            key={sit.id}
                            initial={{ opacity: 0, x: 40 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -40 }}
                            transition={{ duration: 0.25 }}
                        >
                            {/* Beskjeden */}
                            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 mb-4">
                                <p className="text-xs uppercase tracking-wide text-slate-400 mb-0.5">
                                    Beskjeden du skal gi
                                </p>
                                <p className="font-medium text-slate-800">{sit.beskjed}</p>
                            </div>

                            {/* Mottakere */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                                {sit.mottakere.map((m) => {
                                    const ferdigHer = !!sendt[m.id];
                                    const reaksjonHer =
                                        siste && siste.mottaker === m.id && sisteMelding
                                            ? sisteMelding.reaksjon[m.id]
                                            : ferdigHer
                                              ? sit.meldinger.find((x) => x.id === sendt[m.id])
                                                    ?.reaksjon[m.id]
                                              : null;
                                    const reaksjonRiktig =
                                        ferdigHer && !(siste && siste.mottaker === m.id && !siste.riktig);
                                    const kanSende = !!valgtMelding && !ferdigHer && fase === 'aktiv';
                                    return (
                                        <motion.button
                                            key={m.id}
                                            type="button"
                                            onClick={() => send(m.id)}
                                            disabled={!kanSende}
                                            whileHover={kanSende ? { y: -2 } : undefined}
                                            whileTap={kanSende ? { scale: 0.97 } : undefined}
                                            animate={
                                                siste && siste.mottaker === m.id && !siste.riktig
                                                    ? { x: [0, -6, 6, -4, 4, 0] }
                                                    : { x: 0 }
                                            }
                                            transition={{ duration: 0.4 }}
                                            className={`text-left rounded-xl border p-3 flex flex-col gap-2 transition-shadow ${
                                                ferdigHer
                                                    ? 'border-emerald-200 bg-emerald-50/50'
                                                    : kanSende
                                                      ? 'border-indigo-300 bg-white shadow-sm hover:shadow-md cursor-pointer'
                                                      : 'border-slate-200 bg-white'
                                            }`}
                                        >
                                            <div className="flex items-center gap-2">
                                                <span className={`rounded-full p-1.5 text-white ${m.farge}`}>
                                                    <m.Ikon className="w-4 h-4" />
                                                </span>
                                                <div className="min-w-0">
                                                    <p className="font-semibold text-slate-800 text-sm leading-tight">
                                                        {m.navn}
                                                    </p>
                                                    <p className="text-xs text-slate-500">
                                                        Her er du: {m.duEr}
                                                    </p>
                                                </div>
                                                {ferdigHer && (
                                                    <motion.span
                                                        initial={{ scale: 0 }}
                                                        animate={{ scale: 1 }}
                                                        className="ml-auto"
                                                    >
                                                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                                    </motion.span>
                                                )}
                                            </div>
                                            <div className="min-h-[3.5rem]">
                                                <AnimatePresence mode="wait">
                                                    {reaksjonHer ? (
                                                        <motion.p
                                                            key={reaksjonHer}
                                                            initial={{ opacity: 0, y: 6, scale: 0.95 }}
                                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                                            exit={{ opacity: 0 }}
                                                            className={`text-sm rounded-2xl rounded-tl-sm px-3 py-2 ${
                                                                reaksjonRiktig
                                                                    ? 'bg-emerald-100 text-emerald-800'
                                                                    : 'bg-rose-100 text-rose-800'
                                                            }`}
                                                        >
                                                            {reaksjonHer}
                                                        </motion.p>
                                                    ) : (
                                                        <motion.p
                                                            key="tom"
                                                            initial={{ opacity: 0 }}
                                                            animate={{ opacity: 1 }}
                                                            className="text-xs text-slate-400 italic px-1 py-2"
                                                        >
                                                            {kanSende ? 'Trykk for å sende hit' : 'Venter på melding ...'}
                                                        </motion.p>
                                                    )}
                                                </AnimatePresence>
                                            </div>
                                        </motion.button>
                                    );
                                })}
                            </div>

                            {/* Meldinger */}
                            <p className="text-xs uppercase tracking-wide text-slate-400 mb-2">
                                Meldingene dine
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                {sit.meldinger.map((m) => {
                                    const brukt = brukte.has(m.id);
                                    const erValgt = valgt === m.id;
                                    return (
                                        <motion.button
                                            key={m.id}
                                            type="button"
                                            disabled={brukt || fase !== 'aktiv'}
                                            onClick={() => {
                                                setValgt(erValgt ? null : m.id);
                                                setSiste(null);
                                            }}
                                            whileHover={!brukt ? { y: -2 } : undefined}
                                            whileTap={!brukt ? { scale: 0.97 } : undefined}
                                            animate={{
                                                opacity: brukt ? 0.35 : 1,
                                                scale: erValgt ? 1.03 : 1,
                                            }}
                                            className={`text-left text-sm rounded-2xl rounded-br-sm px-3 py-2.5 border ${
                                                erValgt
                                                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-md'
                                                    : brukt
                                                      ? 'bg-slate-50 border-slate-200 text-slate-400 line-through'
                                                      : 'bg-indigo-50 border-indigo-100 text-slate-700 hover:border-indigo-300'
                                            }`}
                                        >
                                            {m.tekst}
                                        </motion.button>
                                    );
                                })}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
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
                {fase === 'runde-ferdig' ? (
                    <motion.button
                        type="button"
                        onClick={nesteRunde}
                        initial={{ scale: 0.9 }}
                        animate={{ scale: [1, 1.05, 1] }}
                        transition={{ duration: 0.6, repeat: 1 }}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full px-6 py-2 text-sm font-medium"
                    >
                        Neste beskjed
                    </motion.button>
                ) : (
                    <span className="text-sm text-slate-400">
                        {Object.keys(sendt).length} av {sit.mottakere.length} sendt riktig
                    </span>
                )}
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
