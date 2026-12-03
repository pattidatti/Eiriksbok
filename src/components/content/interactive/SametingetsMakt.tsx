import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Gavel, MessageCircle, RotateCcw, Scale, Users, XCircle } from 'lucide-react';

// SametingetsMakt: eleven sorterer sju saker i tre kurver: «Sametinget bestemmer selv»,
// «Må konsultere Sametinget» eller «Gjelder alle likt». Til slutt kommer et siste spørsmål:
// Sametinget sier nei til en gruve - kan det stoppe den?
//
// Lyspære-øyeblikket: Sametinget bestemmer selv over noen ting (penger til samisk språk og
// kultur), og staten må spørre Sametinget først i saker som rammer samer direkte. Men Sametinget
// kan ikke stoppe en sak alene. Det er en stemme som må høres, ikke en regjering.
//
// Inndelingen følger kildene i artikkelen (SNL om Sametinget og om konsultasjonsplikt).

type Kurv = 'bestemmer' | 'konsultere' | 'alle';

interface Sak {
    id: string;
    kort: string;
    sak: string;
    svar: Kurv;
    forklaring: string;
}

interface SametingetsMaktProps {
    title?: string;
}

const SAKER: Sak[] = [
    {
        id: 'sprakkurs',
        kort: 'Språkkurs',
        sak: 'Hvem skal få penger til et kurs i samisk språk?',
        svar: 'bestemmer',
        forklaring:
            'Sametinget får penger over statsbudsjettet og deler dem ut selv. Språk er det største området.',
    },
    {
        id: 'reinlov',
        kort: 'Reindriftslov',
        sak: 'Regjeringen vil lage en ny lov om reindrift.',
        svar: 'konsultere',
        forklaring:
            'En lov om reindrift rammer samer direkte. Da må staten snakke med Sametinget før loven blir vedtatt.',
    },
    {
        id: 'moms',
        kort: 'Matmoms',
        sak: 'Stortinget vil sette opp momsen på all mat i hele Norge.',
        svar: 'alle',
        forklaring:
            'Saken rammer alle i Norge likt. Saker som gjelder hele samfunnet på samme måte, krever ikke konsultasjon.',
    },
    {
        id: 'duodji',
        kort: 'Duodji',
        sak: 'En kunstner søker om støtte til å lage duodji (samisk håndverk).',
        svar: 'bestemmer',
        forklaring:
            'Sametinget har egne støtteordninger for duodji og avgjør selv hvem som får penger.',
    },
    {
        id: 'hytter',
        kort: 'Hyttefelt',
        sak: 'En kommune vil bygge et hyttefelt der reinen beiter om våren.',
        svar: 'konsultere',
        forklaring:
            'Plikten til å konsultere gjelder også kommuner. Et hyttefelt i et beiteområde rammer reindriften direkte.',
    },
    {
        id: 'fart',
        kort: 'Fartsgrense',
        sak: 'Staten vil endre fartsgrensen på alle motorveier.',
        svar: 'alle',
        forklaring: 'Fartsgrensen gjelder alle bilister likt. Den rammer ikke samer på en egen måte.',
    },
    {
        id: 'gruve',
        kort: 'Gruve',
        sak: 'Staten vil gi et selskap lov til å åpne en gruve på et samisk beiteland.',
        svar: 'konsultere',
        forklaring:
            'En gruve på beiteland rammer samiske interesser direkte. Staten må konsultere Sametinget og reindriften først.',
    },
];

const KURVER: { id: Kurv; navn: string; hint: string; ikon: typeof Gavel; farge: string }[] = [
    {
        id: 'bestemmer',
        navn: 'Sametinget bestemmer',
        hint: 'Sametinget avgjør selv',
        ikon: Gavel,
        farge: 'bg-amber-50 border-amber-200 text-amber-800',
    },
    {
        id: 'konsultere',
        navn: 'Må spørre Sametinget',
        hint: 'Rammer samer direkte',
        ikon: MessageCircle,
        farge: 'bg-sky-50 border-sky-200 text-sky-800',
    },
    {
        id: 'alle',
        navn: 'Gjelder alle likt',
        hint: 'Ingen egen samisk side',
        ikon: Users,
        farge: 'bg-slate-50 border-slate-200 text-slate-700',
    },
];

type Fase = 'sortering' | 'veto' | 'ferdig';
type VetoSvar = 'ja' | 'nei' | null;

export function SametingetsMakt({ title = 'Hvem bestemmer?' }: SametingetsMaktProps) {
    const [indeks, setIndeks] = useState(0);
    const [riktige, setRiktige] = useState<Record<string, boolean>>({});
    const [feil, setFeil] = useState<Kurv | null>(null);
    const [fase, setFase] = useState<Fase>('sortering');
    const [veto, setVeto] = useState<VetoSvar>(null);

    const sak = fase === 'sortering' ? SAKER[indeks] : null;
    const besvart = sak ? sak.id in riktige : false;
    const forsteForsok = Object.values(riktige).filter(Boolean).length;

    const velg = (kurv: Kurv) => {
        if (!sak || besvart) return;
        if (kurv === sak.svar) {
            setRiktige((r) => ({ ...r, [sak.id]: feil === null }));
            setFeil(null);
        } else {
            setFeil(kurv);
        }
    };

    const neste = () => {
        setFeil(null);
        if (indeks >= SAKER.length - 1) setFase('veto');
        else setIndeks((i) => i + 1);
    };

    const nullstill = () => {
        setIndeks(0);
        setRiktige({});
        setFeil(null);
        setFase('sortering');
        setVeto(null);
    };

    const velgVeto = (v: 'ja' | 'nei') => {
        setVeto(v);
        if (v === 'nei') setFase('ferdig');
    };

    const sortert = (kurv: Kurv) => SAKER.filter((s) => s.id in riktige && s.svar === kurv);
    const antallBesvart = Object.keys(riktige).length;

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden my-8">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
                <Scale className="w-5 h-5 text-indigo-500 shrink-0" />
                <div>
                    <h3 className="font-semibold text-slate-800">{title}</h3>
                    <p className="text-sm text-slate-500">
                        Les saken. Bestemmer Sametinget selv, må staten spørre Sametinget først,
                        eller gjelder saken alle likt? Trykk på riktig kurv.
                    </p>
                </div>
                <span className="ml-auto text-xs font-medium text-slate-500 shrink-0">
                    {antallBesvart}/{SAKER.length}
                </span>
            </div>

            <div className="p-5">
                <AnimatePresence mode="wait">
                    {fase === 'sortering' && sak && (
                        <motion.div
                            key={sak.id}
                            initial={{ opacity: 0, x: 30 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -30 }}
                            transition={{ duration: 0.25 }}
                            className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-4 text-center"
                        >
                            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                                Sak {indeks + 1}
                            </p>
                            <p className="mt-1 text-lg font-semibold text-slate-800">{sak.sak}</p>
                        </motion.div>
                    )}
                    {fase === 'veto' && (
                        <motion.div
                            key="veto"
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="rounded-xl border border-indigo-200 bg-indigo-50 px-5 py-4 text-center"
                        >
                            <p className="text-xs font-medium uppercase tracking-wide text-indigo-500">
                                Siste spørsmål
                            </p>
                            <p className="mt-1 text-lg font-semibold text-slate-800">
                                Staten har spurt Sametinget om gruva. Sametinget sier nei. Kan
                                Sametinget stoppe gruva?
                            </p>
                            <div className="mt-3 flex flex-col sm:flex-row gap-2 justify-center">
                                <motion.button
                                    type="button"
                                    onClick={() => velgVeto('ja')}
                                    animate={veto === 'ja' ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
                                    transition={{ duration: 0.35 }}
                                    className={`rounded-full border-2 px-4 py-2 text-sm font-medium ${
                                        veto === 'ja'
                                            ? 'border-rose-300 bg-rose-50 text-rose-700'
                                            : 'border-slate-200 bg-white text-slate-700 hover:shadow-md'
                                    }`}
                                >
                                    Ja, Sametinget kan si nei for godt
                                </motion.button>
                                <motion.button
                                    type="button"
                                    onClick={() => velgVeto('nei')}
                                    whileHover={{ y: -2 }}
                                    className="rounded-full border-2 border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:shadow-md"
                                >
                                    Nei, staten kan bestemme likevel
                                </motion.button>
                            </div>
                        </motion.div>
                    )}
                    {fase === 'ferdig' && (
                        <motion.div
                            key="ferdig"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                            className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-center text-emerald-800"
                        >
                            <motion.div
                                initial={{ rotate: -20, scale: 0 }}
                                animate={{ rotate: 0, scale: 1 }}
                                transition={{ delay: 0.15, type: 'spring' }}
                                className="inline-block"
                            >
                                <CheckCircle2 className="w-8 h-8 mx-auto" />
                            </motion.div>
                            <p className="mt-1 font-semibold">
                                Riktig! {forsteForsok} av {SAKER.length} saker riktig på første
                                forsøk.
                            </p>
                            <p className="mt-1 text-sm">
                                Sametinget har ikke vetorett. Det betyr at det ikke kan stoppe en
                                sak alene. Men staten må ha snakket ordentlig med Sametinget og
                                prøvd å bli enig før den bestemmer. Sametinget er en stemme som må
                                høres, ikke en regjering.
                            </p>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {KURVER.map((k) => {
                        const Ikon = k.ikon;
                        const erFeil = feil === k.id;
                        const erRiktig = besvart && sak?.svar === k.id;
                        const aktiv = fase === 'sortering' && !besvart;
                        return (
                            <motion.button
                                key={k.id}
                                type="button"
                                onClick={() => velg(k.id)}
                                disabled={!aktiv}
                                animate={
                                    erFeil
                                        ? { x: [0, -6, 6, -4, 4, 0] }
                                        : erRiktig
                                          ? { scale: [1, 1.05, 1] }
                                          : { x: 0, scale: 1 }
                                }
                                transition={{ duration: 0.35 }}
                                whileHover={aktiv ? { y: -2 } : undefined}
                                className={`rounded-xl border-2 px-3 py-3 text-left ${
                                    erFeil
                                        ? 'border-rose-300 bg-rose-50'
                                        : erRiktig
                                          ? 'border-emerald-300 bg-emerald-50'
                                          : `${k.farge} border`
                                } ${aktiv ? 'cursor-pointer shadow-sm hover:shadow-md' : 'cursor-default'}`}
                            >
                                <div className="flex items-center gap-2">
                                    <Ikon className="w-4 h-4 shrink-0" />
                                    <span className="font-semibold text-sm">{k.navn}</span>
                                </div>
                                <p className="text-xs mt-0.5 opacity-80">{k.hint}</p>
                                <div className="mt-2 flex flex-wrap gap-1 min-h-[1.5rem]">
                                    {sortert(k.id).map((s) => (
                                        <motion.span
                                            key={s.id}
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            className="rounded-full bg-white/80 border border-current/20 px-2 py-0.5 text-[11px] font-medium"
                                        >
                                            {s.kort}
                                        </motion.span>
                                    ))}
                                </div>
                            </motion.button>
                        );
                    })}
                </div>
            </div>

            <div className="mx-5 mb-4 min-h-[3.5rem]">
                <AnimatePresence mode="wait">
                    {sak && besvart ? (
                        <motion.div
                            key={`ok-${sak.id}`}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex gap-2"
                        >
                            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                            <span>{sak.forklaring}</span>
                        </motion.div>
                    ) : sak && feil ? (
                        <motion.div
                            key={`feil-${sak.id}-${feil}`}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm flex gap-2"
                        >
                            <XCircle className="w-4 h-4 mt-0.5 shrink-0" />
                            <span>
                                Ikke helt. Spør deg selv: Handler saken om penger til samisk språk og
                                kultur? Rammer den samer på en egen måte? Eller gjelder den alle i
                                Norge likt?
                            </span>
                        </motion.div>
                    ) : fase === 'veto' && veto === 'ja' ? (
                        <motion.div
                            key="veto-feil"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm flex gap-2"
                        >
                            <XCircle className="w-4 h-4 mt-0.5 shrink-0" />
                            <span>
                                Ikke riktig. Konsultasjon betyr at staten må lytte og prøve å bli
                                enig. Men hvem tar den endelige avgjørelsen? Prøv igjen.
                            </span>
                        </motion.div>
                    ) : (
                        <motion.div
                            key={`info-${fase}`}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="px-4 py-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-sm"
                        >
                            {fase === 'ferdig'
                                ? 'Sametinget bestemmer selv over noen ting, og må spørres om mange flere. Men det siste ordet har staten.'
                                : fase === 'veto'
                                  ? 'Tenk på forskjellen mellom å bli spurt og å få bestemme.'
                                  : 'Tips: Sametinget deler ut penger til samisk språk og kultur. Staten må spørre Sametinget i saker som rammer samer direkte.'}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <div className="px-5 pb-5 flex items-center justify-between">
                <button
                    type="button"
                    onClick={neste}
                    disabled={fase !== 'sortering' || !besvart}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-full px-6 py-2 text-sm font-medium transition-colors"
                >
                    {indeks === SAKER.length - 1 ? 'Til siste spørsmål' : 'Neste sak'}
                </button>
                <button
                    type="button"
                    onClick={nullstill}
                    className="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full px-4 py-2 text-sm transition-colors"
                >
                    <RotateCcw className="w-4 h-4" />
                    Tilbakestill
                </button>
            </div>
        </div>
    );
}
