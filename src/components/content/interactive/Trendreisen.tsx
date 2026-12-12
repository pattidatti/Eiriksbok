import type { ReactNode } from 'react';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Coins, RotateCcw, Sparkles, TrendingUp, Users, X } from 'lucide-react';

// Trendreisen: eleven følger en tenkt trend (vide, slitte bukser) fra en liten gruppe skatere til
// alle kjøpesentre og ut igjen. I hvert steg gjetter eleven hva som skjer videre. To målere viser
// det som skjer samtidig: hvor mange som har trenden, og hvor «kul» den føles for de første som
// brukte den. Butikkene tjener penger underveis.
//
// Bygger på det artikkelen henter fra kildene: gatestil skapes i grupper av ungdom og blir kopiert
// av motehus og kjeder (Store norske leksikon, «Mote», 2024), og stiler fra subkulturer blir tatt
// opp av markedet og regnes da ikke lenger som ekte (Store norske leksikon, «Subkultur», 2024).
// Selve eksempelet er tenkt, ikke en virkelig trend.
//
// Lyspære-øyeblikket: En trend blir ofte skapt nedenfra av en liten gruppe, men solgt ovenfra av
// selskaper. Når alle har den, er den ikke lenger kul for dem som startet den - og de finner noe nytt.

type Fase = 'aktiv' | 'ferdig';

interface TrendreisenProps {
    title?: string;
}

interface Valg {
    tekst: string;
    riktig: boolean;
    svar: string;
}

interface Steg {
    tittel: string;
    situasjon: string;
    sporsmal: string;
    valg: Valg[];
    // Verdier ETTER at steget er løst (0-20 personer, 0-100 kul, 0-5 mynter)
    personer: number;
    kul: number;
    mynter: number;
    hvem: 'nedenfra' | 'ovenfra';
}

const START = { personer: 3, kul: 90, mynter: 0 };

const STEG: Steg[] = [
    {
        tittel: '1. Parken',
        situasjon:
            'Tre skatere i en park begynner å gå med gamle, vide bukser de har funnet på bruktbutikken. Ingen andre på skolen kler seg slik.',
        sporsmal: 'Hvordan får flere vite om buksene?',
        valg: [
            {
                tekst: 'En venn filmer dem og legger ut en skatevideo på nett.',
                riktig: true,
                svar: 'Riktig. Stilen sprer seg først nedenfra, fra en liten gruppe og vennene rundt.',
            },
            {
                tekst: 'En stor klesbutikk ser dem og starter en reklamekampanje dagen etter.',
                riktig: false,
                svar: 'Ikke ennå. Butikkene oppdager sjelden en stil før den har begynt å spre seg.',
            },
        ],
        personer: 6,
        kul: 95,
        mynter: 0,
        hvem: 'nedenfra',
    },
    {
        tittel: '2. Nettet',
        situasjon:
            'Videoen blir delt tusenvis av ganger. En kjent influenser på sosiale medier begynner å bruke lignende bukser.',
        sporsmal: 'Hva gjør klesbutikkene nå?',
        valg: [
            {
                tekst: 'Ingenting. De bryr seg ikke om hva skatere har på seg.',
                riktig: false,
                svar: 'Feil. Når mange ser en stil på nett, ser butikkene en sjanse til å tjene penger.',
            },
            {
                tekst: 'De lager billige kopier og selger dem i alle kjøpesentre.',
                riktig: true,
                svar: 'Riktig. Kjedene kopierer stilen raskt og lager den i store mengder.',
            },
        ],
        personer: 13,
        kul: 60,
        mynter: 3,
        hvem: 'ovenfra',
    },
    {
        tittel: '3. Kjøpesenteret',
        situasjon:
            'Nå henger buksene i alle butikker. Halve klassen har dem, og til og med en lærer kommer på jobb i dem.',
        sporsmal: 'Hva gjør de tre skaterne som startet det hele?',
        valg: [
            {
                tekst: 'De er stolte og kjøper fem nye par i butikken.',
                riktig: false,
                svar: 'Lite sannsynlig. For dem handlet buksene om å skille seg ut. Nå gjør de ikke det lenger.',
            },
            {
                tekst: 'De slutter med buksene og finner noe nytt.',
                riktig: true,
                svar: 'Riktig. Når alle har stilen, er den ikke lenger et tegn på at du hører til den lille gruppen.',
            },
        ],
        personer: 20,
        kul: 15,
        mynter: 5,
        hvem: 'ovenfra',
    },
    {
        tittel: '4. Salgsstativet',
        situasjon:
            'Et år senere ligger buksene på salg. Skaterne har en ny stil som bare de og vennene bruker.',
        sporsmal: 'Hva skjer med buksene om 20 år?',
        valg: [
            {
                tekst: 'De kan komme tilbake som retro, og da starter reisen på nytt.',
                riktig: true,
                svar: 'Riktig. Gamle stiler dukker ofte opp igjen som retro og vintage.',
            },
            {
                tekst: 'Ingen vil noen gang bruke dem igjen.',
                riktig: false,
                svar: 'Ikke nødvendigvis. Mote går ofte i ring, og gamle stiler kommer tilbake.',
            },
        ],
        personer: 4,
        kul: 80,
        mynter: 5,
        hvem: 'nedenfra',
    },
];

function Maaler({
    ikon,
    tittel,
    verdi,
    farge,
    tekst,
}: {
    ikon: ReactNode;
    tittel: string;
    verdi: number;
    farge: string;
    tekst: string;
}) {
    return (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600 mb-2">
                <span className="flex items-center gap-1.5">
                    {ikon}
                    {tittel}
                </span>
                <span className="text-slate-800">{tekst}</span>
            </div>
            <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
                <motion.div
                    className={`h-full rounded-full ${farge}`}
                    initial={false}
                    animate={{ width: `${verdi}%` }}
                    transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                />
            </div>
        </div>
    );
}

export function Trendreisen({ title = 'Trendreisen: Fra parken til kjøpesenteret' }: TrendreisenProps) {
    const [steg, setSteg] = useState(0);
    const [svar, setSvar] = useState<number | null>(null);
    const [fase, setFase] = useState<Fase>('aktiv');
    const [feil, setFeil] = useState(0);

    const naa = STEG[steg];
    const lost = svar !== null && naa.valg[svar].riktig;
    // Verdiene som vises: etter løst steg vises stegets verdier, ellers forrige stegs
    const forrige = steg === 0 ? START : STEG[steg - 1];
    const vis = lost || fase === 'ferdig' ? naa : forrige;

    const velg = (i: number) => {
        if (lost) return;
        setSvar(i);
        if (!naa.valg[i].riktig) setFeil((f) => f + 1);
    };

    const neste = () => {
        if (steg < STEG.length - 1) {
            setSteg(steg + 1);
            setSvar(null);
        } else {
            setFase('ferdig');
        }
    };

    const tilbakestill = () => {
        setSteg(0);
        setSvar(null);
        setFase('aktiv');
        setFeil(0);
    };

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden not-prose my-8">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
                <TrendingUp className="w-5 h-5 text-indigo-500 shrink-0" />
                <div>
                    <h3 className="font-semibold text-slate-800">{title}</h3>
                    <p className="text-sm text-slate-500">
                        Følg en tenkt trend. Gjett hva som skjer i hvert steg.
                    </p>
                </div>
            </div>

            <div className="p-5 grid gap-5 md:grid-cols-[1fr_15rem]">
                {/* Venstre: steg og valg */}
                <div>
                    <div className="flex gap-1.5 mb-4">
                        {STEG.map((s, i) => (
                            <div
                                key={s.tittel}
                                className={`h-1.5 flex-1 rounded-full ${
                                    i < steg || fase === 'ferdig'
                                        ? 'bg-indigo-500'
                                        : i === steg
                                          ? 'bg-indigo-300'
                                          : 'bg-slate-200'
                                }`}
                            />
                        ))}
                    </div>

                    <AnimatePresence mode="wait">
                        {fase === 'aktiv' ? (
                            <motion.div
                                key={steg}
                                initial={{ opacity: 0, x: 16 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -16 }}
                            >
                                <div className="flex items-center gap-2 mb-1">
                                    <h4 className="font-semibold text-slate-800">{naa.tittel}</h4>
                                    {lost && (
                                        <motion.span
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            className={`text-xs font-medium px-2 py-0.5 rounded-full border ${
                                                naa.hvem === 'nedenfra'
                                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                                    : 'bg-amber-50 border-amber-200 text-amber-700'
                                            }`}
                                        >
                                            {naa.hvem === 'nedenfra'
                                                ? 'Drevet nedenfra: ungdom selv'
                                                : 'Drevet ovenfra: selskaper'}
                                        </motion.span>
                                    )}
                                </div>
                                <p className="text-sm text-slate-600 mb-3">{naa.situasjon}</p>
                                <p className="text-sm font-medium text-slate-800 mb-2">
                                    {naa.sporsmal}
                                </p>
                                <div className="grid gap-2">
                                    {naa.valg.map((v, i) => {
                                        const valgt = svar === i;
                                        const stil = valgt
                                            ? v.riktig
                                                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                                : 'bg-rose-50 border-rose-300 text-rose-800'
                                            : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300 hover:shadow-md';
                                        return (
                                            <motion.button
                                                key={v.tekst}
                                                type="button"
                                                onClick={() => velg(i)}
                                                disabled={lost}
                                                whileTap={{ scale: 0.98 }}
                                                animate={
                                                    valgt && !v.riktig
                                                        ? { x: [0, -6, 6, -4, 4, 0] }
                                                        : { x: 0 }
                                                }
                                                className={`text-left text-sm border rounded-xl px-3 py-2 flex items-start gap-2 ${stil} disabled:cursor-default`}
                                            >
                                                {valgt &&
                                                    (v.riktig ? (
                                                        <Check className="w-4 h-4 mt-0.5 shrink-0" />
                                                    ) : (
                                                        <X className="w-4 h-4 mt-0.5 shrink-0" />
                                                    ))}
                                                <span>{v.tekst}</span>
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
                                className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-emerald-800"
                            >
                                <div className="flex items-center gap-2 font-semibold mb-2">
                                    <motion.span
                                        animate={{ rotate: [0, 20, -20, 0], scale: [1, 1.3, 1] }}
                                        transition={{ duration: 0.8 }}
                                    >
                                        <Sparkles className="w-5 h-5" />
                                    </motion.span>
                                    Du har fulgt hele trendreisen
                                    {feil === 0 ? ' uten én feil!' : '!'}
                                </div>
                                <p className="text-sm">
                                    Se på målerne: Da flest hadde buksene, var de minst kule for dem
                                    som startet. Trenden ble skapt nedenfra av tre skatere, men solgt
                                    ovenfra av butikkene, som tjente pengene. Så starter en ny reise
                                    i en ny park.
                                </p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Høyre: målere */}
                <div className="grid gap-3 content-start">
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                        <div className="text-xs font-medium text-slate-600 mb-2 flex items-center gap-1.5">
                            <Users className="w-3.5 h-3.5" />
                            Hvem har buksene? ({vis.personer} av 20)
                        </div>
                        <div className="grid grid-cols-10 gap-1">
                            {Array.from({ length: 20 }).map((_, i) => (
                                <motion.div
                                    key={i}
                                    className="aspect-square rounded-full"
                                    initial={false}
                                    animate={{
                                        backgroundColor: i < vis.personer ? '#6366f1' : '#e2e8f0',
                                        scale: i < vis.personer ? 1 : 0.8,
                                    }}
                                    transition={{ delay: i * 0.02 }}
                                />
                            ))}
                        </div>
                    </div>
                    <Maaler
                        ikon={<Sparkles className="w-3.5 h-3.5" />}
                        tittel="Kul for de første"
                        verdi={vis.kul}
                        farge={vis.kul > 50 ? 'bg-emerald-500' : 'bg-rose-400'}
                        tekst={vis.kul > 70 ? 'Høy' : vis.kul > 40 ? 'Synker' : 'Lav'}
                    />
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                        <div className="text-xs font-medium text-slate-600 mb-2 flex items-center gap-1.5">
                            <Coins className="w-3.5 h-3.5" />
                            Butikkenes inntekt
                        </div>
                        <div className="flex gap-1.5 h-6">
                            {Array.from({ length: 5 }).map((_, i) => (
                                <motion.div
                                    key={i}
                                    initial={false}
                                    animate={{
                                        opacity: i < vis.mynter ? 1 : 0.2,
                                        y: i < vis.mynter ? 0 : 4,
                                    }}
                                >
                                    <Coins
                                        className={`w-6 h-6 ${i < vis.mynter ? 'text-amber-500' : 'text-slate-300'}`}
                                    />
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Feedback-sone */}
            <div className="px-5 pb-3 min-h-[3rem]">
                <AnimatePresence mode="wait">
                    {fase === 'aktiv' && svar !== null ? (
                        <motion.p
                            key={`${steg}-${svar}`}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className={`text-sm px-4 py-2 rounded-lg border ${
                                naa.valg[svar].riktig
                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                    : 'bg-rose-50 border-rose-200 text-rose-700'
                            }`}
                        >
                            {naa.valg[svar].svar}
                            {!naa.valg[svar].riktig && ' Prøv det andre svaret.'}
                        </motion.p>
                    ) : (
                        <motion.p
                            key="tom"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-sm px-4 py-2 rounded-lg border bg-blue-50 border-blue-200 text-blue-700"
                        >
                            {fase === 'ferdig'
                                ? 'Eksempelet er tenkt, men mønsteret finner du i mange virkelige trender.'
                                : 'Velg det svaret du tror stemmer.'}
                        </motion.p>
                    )}
                </AnimatePresence>
            </div>

            <div className="px-5 pb-5 flex items-center justify-between">
                <button
                    type="button"
                    onClick={neste}
                    disabled={!lost || fase === 'ferdig'}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-full px-6 py-2 text-sm font-medium"
                >
                    {steg < STEG.length - 1 ? 'Neste steg' : 'Se hele reisen'}
                </button>
                <button
                    type="button"
                    onClick={tilbakestill}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full px-4 py-2 text-sm flex items-center gap-1.5"
                >
                    <RotateCcw className="w-4 h-4" />
                    Tilbakestill
                </button>
            </div>
        </div>
    );
}
