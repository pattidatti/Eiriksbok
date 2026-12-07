import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    Home,
    MessageCircle,
    RotateCcw,
    School,
    Smartphone,
    Sparkles,
    Trophy,
    UserRound,
} from 'lucide-react';

// HvemLaerteDeg: eleven tar åtte vanlige vaner én etter én og velger hvem som lærte dem det.
// Det finnes ikke ett fasitsvar - det er elevens egne vaner. Etter hvert valg får eleven en kort
// kommentar om hvem som oftest lærer bort denne vanen.
//
// Lyspære-øyeblikket: Nesten alt du gjør «helt av deg selv», har noen lært deg. Først familien
// (primærsosialisering), siden skolen, vennene, fritiden og mediene (sekundærsosialisering).
//
// Begrepene bygger på kildene i artikkelen (SNL om sosialisering og norm).

type AgentId = 'familie' | 'skole' | 'venner' | 'fritid' | 'medier';

interface Agent {
    id: AgentId;
    navn: string;
    primaer: boolean;
    Ikon: typeof Home;
    farge: string;
}

interface Vane {
    id: string;
    tekst: string;
    vanlig: AgentId[];
    kommentar: string;
}

interface HvemLaerteDegProps {
    title?: string;
}

const AGENTER: Agent[] = [
    { id: 'familie', navn: 'Familien', primaer: true, Ikon: Home, farge: 'bg-amber-400' },
    { id: 'skole', navn: 'Skolen', primaer: false, Ikon: School, farge: 'bg-indigo-400' },
    { id: 'venner', navn: 'Vennene', primaer: false, Ikon: UserRound, farge: 'bg-emerald-400' },
    { id: 'fritid', navn: 'Idrett og fritid', primaer: false, Ikon: Trophy, farge: 'bg-sky-400' },
    { id: 'medier', navn: 'Medier og nett', primaer: false, Ikon: Smartphone, farge: 'bg-rose-400' },
];

const VANER: Vane[] = [
    {
        id: 'takk',
        tekst: 'Du sier «takk for maten» når du går fra bordet.',
        vanlig: ['familie'],
        kommentar: 'Dette lærer de fleste hjemme, lenge før de begynner på skolen.',
    },
    {
        id: 'sprak',
        tekst: 'Du snakker det språket du snakker best.',
        vanlig: ['familie'],
        kommentar: 'Morsmålet lærer du av dem du vokser opp med. Det er primærsosialisering.',
    },
    {
        id: 'handa',
        tekst: 'Du rekker opp hånda før du sier noe i timen.',
        vanlig: ['skole'],
        kommentar: 'Denne regelen kommer fra skolen. Hjemme rundt middagsbordet gjør ingen det.',
    },
    {
        id: 'buss',
        tekst: 'Du setter deg ikke rett ved siden av en fremmed på en nesten tom buss.',
        vanlig: ['familie', 'skole', 'venner', 'fritid', 'medier'],
        kommentar:
            'Ingen har sagt denne regelen høyt. Du lærte den ved å se hva andre gjør. Det er også sosialisering.',
    },
    {
        id: 'chat',
        tekst: 'Du vet hvilke forkortelser og emojier som passer i gruppechatten.',
        vanlig: ['venner', 'medier'],
        kommentar: 'Chat-språk lærer du av jevnaldrende, altså folk på din egen alder, og på nettet.',
    },
    {
        id: 'hilse',
        tekst: 'Du tar motstanderne i hånda etter kampen, også når dere tapte.',
        vanlig: ['fritid'],
        kommentar: 'Treneren og laget lærer deg dette. Idretten har sine egne uskrevne regler.',
    },
    {
        id: 'sko',
        tekst: 'Du vet hvilke sko og klær som er «greie» å gå med akkurat nå.',
        vanlig: ['venner', 'medier'],
        kommentar: 'Hva som er kult, lærer du mest av venner og av det du ser på sosiale medier.',
    },
    {
        id: 'trend',
        tekst: 'Du kjenner igjen en trend eller en lyd fra TikTok før voksne gjør det.',
        vanlig: ['medier', 'venner'],
        kommentar:
            'Nesten alle 13-åringer bruker sosiale medier. Der lærer de mye som foreldrene aldri ser.',
    },
];

type Valg = Record<string, AgentId>;

export function HvemLaerteDeg({ title = 'Hvem lærte deg det?' }: HvemLaerteDegProps) {
    const [valg, setValg] = useState<Valg>({});
    const [sisteValg, setSisteValg] = useState<{ vane: Vane; agent: AgentId } | null>(null);

    const ferdige = VANER.filter((v) => valg[v.id]).length;
    const indeks = VANER.findIndex((v) => !valg[v.id]);
    const naa = indeks === -1 ? null : VANER[indeks];
    const ferdig = naa === null;

    const velg = (agent: AgentId) => {
        if (!naa) return;
        setValg((v) => ({ ...v, [naa.id]: agent }));
        setSisteValg({ vane: naa, agent });
    };

    const nullstill = () => {
        setValg({});
        setSisteValg(null);
    };

    const tellAgent = (id: AgentId) => VANER.filter((v) => valg[v.id] === id).length;
    const antallPrimaer = tellAgent('familie');
    const antallSekundaer = ferdige - antallPrimaer;

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden my-8">
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                <MessageCircle className="w-5 h-5 text-indigo-500 shrink-0" />
                <div>
                    <h3 className="font-semibold text-slate-800">{title}</h3>
                    <p className="text-sm text-slate-500">
                        Les vanen og trykk på den som lærte deg den. Det finnes ikke feil svar -
                        det er dine vaner.
                    </p>
                </div>
            </div>

            {/* Interaksjonsflate */}
            <div className="p-5 sm:p-6">
                {/* Framdrift */}
                <div className="flex gap-1.5 mb-4" aria-label={`${ferdige} av ${VANER.length} vaner`}>
                    {VANER.map((v, i) => {
                        const a = valg[v.id] ? AGENTER.find((x) => x.id === valg[v.id]) : null;
                        return (
                            <motion.div
                                key={v.id}
                                className={`h-2 flex-1 rounded-full ${a ? a.farge : i === indeks ? 'bg-slate-300' : 'bg-slate-100'}`}
                                animate={{ scaleY: i === indeks ? 1.5 : 1 }}
                            />
                        );
                    })}
                </div>

                <AnimatePresence mode="wait">
                    {naa ? (
                        <motion.div
                            key={naa.id}
                            initial={{ opacity: 0, x: 40 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -40 }}
                            transition={{ duration: 0.25 }}
                        >
                            <div className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-4 mb-4">
                                <p className="text-xs uppercase tracking-wide text-slate-400 mb-1">
                                    Vane {indeks + 1} av {VANER.length}
                                </p>
                                <p className="text-lg font-medium text-slate-800">{naa.tekst}</p>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                                {AGENTER.map((a) => (
                                    <motion.button
                                        key={a.id}
                                        type="button"
                                        whileHover={{ y: -2 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => velg(a.id)}
                                        className="flex flex-col items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2 py-3 text-sm font-medium text-slate-700 shadow-sm hover:shadow-md hover:border-indigo-300"
                                    >
                                        <span className={`rounded-full p-2 text-white ${a.farge}`}>
                                            <a.Ikon className="w-4 h-4" />
                                        </span>
                                        {a.navn}
                                    </motion.button>
                                ))}
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="ferdig"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ type: 'spring', stiffness: 200, damping: 18 }}
                        >
                            <div className="grid sm:grid-cols-2 gap-3 mb-4">
                                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                                    <p className="text-xs uppercase tracking-wide text-amber-600">
                                        Primærsosialisering
                                    </p>
                                    <p className="text-3xl font-bold text-amber-700">
                                        {antallPrimaer}
                                    </p>
                                    <p className="text-sm text-amber-700">vaner fra familien</p>
                                </div>
                                <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4">
                                    <p className="text-xs uppercase tracking-wide text-indigo-600">
                                        Sekundærsosialisering
                                    </p>
                                    <p className="text-3xl font-bold text-indigo-700">
                                        {antallSekundaer}
                                    </p>
                                    <p className="text-sm text-indigo-700">
                                        vaner fra skole, venner, fritid og medier
                                    </p>
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                {AGENTER.map((a, i) => {
                                    const n = tellAgent(a.id);
                                    return (
                                        <div key={a.id} className="flex items-center gap-2 text-sm">
                                            <span className="w-32 shrink-0 text-slate-600">
                                                {a.navn}
                                            </span>
                                            <div className="flex-1 h-3 rounded-full bg-slate-100 overflow-hidden">
                                                <motion.div
                                                    className={`h-full rounded-full ${a.farge}`}
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${(n / VANER.length) * 100}%` }}
                                                    transition={{ delay: 0.2 + i * 0.1, duration: 0.5 }}
                                                />
                                            </div>
                                            <span className="w-4 text-right text-slate-500">{n}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Feedback-sone (alltid i DOM) */}
            <div className="mx-5 sm:mx-6 mb-4 min-h-[3.5rem]">
                <AnimatePresence mode="wait">
                    {ferdig ? (
                        <motion.div
                            key="lyspaere"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex gap-2 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm"
                        >
                            <Sparkles className="w-4 h-4 mt-0.5 shrink-0" />
                            <span>
                                Alle åtte vanene føles som «deg». Men hver eneste en har noen lært
                                deg. Familien la grunnmuren. Resten kom fra skolen, vennene,
                                fritiden og skjermen. Det er sosialisering.
                            </span>
                        </motion.div>
                    ) : sisteValg ? (
                        <motion.div
                            key={sisteValg.vane.id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="px-4 py-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-sm"
                        >
                            <span className="font-medium">
                                Du valgte {AGENTER.find((a) => a.id === sisteValg.agent)?.navn.toLowerCase()}
                                {sisteValg.vane.vanlig.includes(sisteValg.agent) ? ' - det velger mange. ' : '. '}
                            </span>
                            {sisteValg.vane.kommentar}
                        </motion.div>
                    ) : (
                        <motion.p
                            key="start"
                            className="px-4 py-3 text-sm text-slate-400"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                        >
                            Tenk på deg selv. Hvem lærte deg dette - eller hvor så du det først?
                        </motion.p>
                    )}
                </AnimatePresence>
            </div>

            {/* Kontrollrad */}
            <div className="px-5 sm:px-6 pb-5 flex items-center justify-between">
                <span className="text-sm text-slate-500">
                    {ferdige} av {VANER.length} vaner sortert
                </span>
                <button
                    type="button"
                    onClick={nullstill}
                    className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full px-4 py-2 text-sm"
                >
                    <RotateCcw className="w-4 h-4" />
                    Tilbakestill
                </button>
            </div>
        </div>
    );
}
