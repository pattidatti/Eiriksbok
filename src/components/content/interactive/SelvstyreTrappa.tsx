import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Landmark, RotateCcw, Sparkles, XCircle } from 'lucide-react';

// SelvstyreTrappa: eleven plasserer fem urfolksgrupper i Arktis på en trapp med fire trinn,
// fra «ingen egen folkevalgt forsamling» til «eget selvstyre og rett til å velge selvstendighet».
//
// Lyspære-øyeblikket: Hvor mye et urfolk får bestemme selv, avhenger av landet det bor i.
// Samene er ett folk, men havner på ulike trinn i Russland og i Norden.
//
// Fakta bygger på kildene i artikkelen (SNL om samer, Grønlands politiske system og Nunavut).

interface Trinn {
    nivaa: number;
    tittel: string;
    forklaring: string;
}

interface Gruppe {
    id: string;
    navn: string;
    land: string;
    riktig: number;
    svar: string;
}

interface SelvstyreTrappaProps {
    title?: string;
}

const TRINN: Trinn[] = [
    {
        nivaa: 4,
        tittel: 'Eget selvstyre',
        forklaring: 'Egen regjering og nasjonalforsamling. Folket kan selv velge å bli et eget land.',
    },
    {
        nivaa: 3,
        tittel: 'Eget område',
        forklaring: 'Et eget territorium i landet, der urfolket er flertall og styrer mye selv.',
    },
    {
        nivaa: 2,
        tittel: 'Eget folkevalgt organ',
        forklaring: 'Urfolket velger sitt eget ting. Det har noe makt og skal bli hørt.',
    },
    {
        nivaa: 1,
        tittel: 'Ingen egen forsamling',
        forklaring: 'Urfolket har ikke et eget folkevalgt organ som snakker for hele folket.',
    },
];

const GRUPPER: Gruppe[] = [
    {
        id: 'gronland',
        navn: 'Inuitter på Grønland',
        land: 'Grønland / Danmark',
        riktig: 4,
        svar: 'Grønland har eget selvstyre fra 2009. Grønlenderne regnes som et eget folk som selv kan velge om de vil bli et eget land.',
    },
    {
        id: 'nunavut',
        navn: 'Inuitter i Nunavut',
        land: 'Canada',
        riktig: 3,
        svar: 'Nunavut ble et eget territorium i Canada i 1999. Inuittene er flertallet der, men Canada bestemmer fortsatt over mye.',
    },
    {
        id: 'samer-norge',
        navn: 'Samer i Norge',
        land: 'Norge',
        riktig: 2,
        svar: 'Sametinget i Norge kom i 1989. Det er folkevalgt, men det er ikke en egen regjering.',
    },
    {
        id: 'samer-finland',
        navn: 'Samer i Finland',
        land: 'Finland',
        riktig: 2,
        svar: 'Finland fikk sitt sameting i 1996. Samene der står på samme trinn som samene i Norge og Sverige.',
    },
    {
        id: 'samer-russland',
        navn: 'Samer i Russland',
        land: 'Russland',
        riktig: 1,
        svar: 'Russland har ikke noe sameting. Samme folk, men mye mindre stemme, fordi de bor i et annet land.',
    },
];

type Phase = 'active' | 'checked' | 'complete';

export function SelvstyreTrappa({ title = 'Selvstyre-trappa' }: SelvstyreTrappaProps) {
    const [valgt, setValgt] = useState<string | null>(null);
    const [plassering, setPlassering] = useState<Record<string, number>>({});
    const [phase, setPhase] = useState<Phase>('active');

    const alleplassert = GRUPPER.every((g) => plassering[g.id] !== undefined);
    const antallRiktig = GRUPPER.filter((g) => plassering[g.id] === g.riktig).length;

    const velgGruppe = (id: string) => {
        if (phase === 'complete') return;
        setValgt((forrige) => (forrige === id ? null : id));
        if (phase === 'checked') setPhase('active');
    };

    const plasser = (nivaa: number) => {
        if (!valgt || phase === 'complete') return;
        setPlassering((p) => ({ ...p, [valgt]: nivaa }));
        setValgt(null);
        if (phase === 'checked') setPhase('active');
    };

    const sjekk = () => {
        if (!alleplassert) return;
        setPhase(antallRiktig === GRUPPER.length ? 'complete' : 'checked');
    };

    const reset = () => {
        setValgt(null);
        setPlassering({});
        setPhase('active');
    };

    const valgtGruppe = GRUPPER.find((g) => g.id === valgt);
    const ventende = GRUPPER.filter((g) => plassering[g.id] === undefined);

    let feedback: { tone: 'info' | 'feil' | 'ok'; tekst: string };
    if (phase === 'complete') {
        feedback = {
            tone: 'ok',
            tekst: 'Alle står riktig! Legg merke til samene: samme folk står på to ulike trinn. Hvor mye et urfolk får bestemme selv, avhenger av landet det bor i.',
        };
    } else if (phase === 'checked') {
        feedback = {
            tone: 'feil',
            tekst: `${antallRiktig} av ${GRUPPER.length} står riktig. Kortene med rød kant står feil. Klikk på et kort og flytt det til et annet trinn.`,
        };
    } else if (valgtGruppe) {
        feedback = {
            tone: 'info',
            tekst: `Hvor mye bestemmer ${valgtGruppe.navn.toLowerCase()} selv? Klikk på et trinn i trappa.`,
        };
    } else {
        feedback = {
            tone: 'info',
            tekst: alleplassert
                ? 'Alle kortene står i trappa. Trykk «Sjekk trappa».'
                : 'Klikk på et kort, og klikk så på trinnet der du tror det hører hjemme.',
        };
    }

    const feedbackFarge = {
        info: 'bg-blue-50 border-blue-200 text-blue-700',
        feil: 'bg-rose-50 border-rose-200 text-rose-700',
        ok: 'bg-emerald-50 border-emerald-200 text-emerald-700',
    }[feedback.tone];

    const kortKlasse = (g: Gruppe) => {
        const erValgt = valgt === g.id;
        const plassert = plassering[g.id];
        if (phase !== 'active' && plassert !== undefined) {
            return plassert === g.riktig
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-rose-50 border-rose-300 text-rose-800';
        }
        if (erValgt) return 'bg-indigo-50 border-indigo-400 text-indigo-800 shadow-md';
        return 'bg-white border-slate-200 text-slate-700 hover:shadow-md';
    };

    const kort = (g: Gruppe) => (
        <motion.button
            key={g.id}
            layout
            layoutId={g.id}
            type="button"
            onClick={(e) => {
                e.stopPropagation();
                velgGruppe(g.id);
            }}
            whileHover={{ scale: phase === 'complete' ? 1 : 1.03 }}
            whileTap={{ scale: 0.97 }}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-left text-sm shadow-sm ${kortKlasse(g)}`}
        >
            {phase !== 'active' && plassering[g.id] !== undefined &&
                (plassering[g.id] === g.riktig ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                    <XCircle className="h-4 w-4 shrink-0" />
                ))}
            <span>
                <span className="block font-semibold leading-tight">{g.navn}</span>
                <span className="block text-xs opacity-70">{g.land}</span>
            </span>
        </motion.button>
    );

    return (
        <div className="my-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-4">
                <Landmark className="h-5 w-5 text-indigo-500" />
                <div>
                    <h3 className="font-semibold text-slate-800">{title}</h3>
                    <p className="text-sm text-slate-500">
                        Hvor mye får hvert urfolk bestemme selv? Sett hvert kort på riktig trinn.
                    </p>
                </div>
            </div>

            <div className="grid gap-4 p-5 md:grid-cols-[1fr_15rem]">
                <div className="flex flex-col gap-2">
                    {TRINN.map((t) => {
                        const her = GRUPPER.filter((g) => plassering[g.id] === t.nivaa);
                        const klikkbar = valgt !== null && phase !== 'complete';
                        return (
                            <motion.div
                                key={t.nivaa}
                                onClick={() => plasser(t.nivaa)}
                                whileHover={klikkbar ? { scale: 1.01 } : undefined}
                                style={{ marginLeft: `${(4 - t.nivaa) * 1.25}rem` }}
                                className={`flex min-h-[4rem] flex-wrap items-center gap-2 rounded-xl border p-2.5 ${
                                    klikkbar
                                        ? 'cursor-pointer border-indigo-300 bg-indigo-50/60'
                                        : 'border-slate-200 bg-slate-50'
                                }`}
                            >
                                <div className="w-full sm:w-44 sm:shrink-0">
                                    <div className="text-sm font-semibold text-slate-800">
                                        {t.nivaa}. {t.tittel}
                                    </div>
                                    <div className="text-xs leading-snug text-slate-500">
                                        {t.forklaring}
                                    </div>
                                </div>
                                <div className="flex flex-1 flex-wrap gap-2">
                                    {her.map((g) => kort(g))}
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                <div className="flex flex-col gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3">
                    <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Kort som venter
                    </div>
                    {ventende.length === 0 ? (
                        <div className="text-sm text-slate-400">Alle kortene står i trappa.</div>
                    ) : (
                        ventende.map((g) => kort(g))
                    )}
                </div>
            </div>

            <div className="mx-5 mb-4 flex flex-col gap-2">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={feedback.tekst}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className={`rounded-lg border px-4 py-3 text-sm ${feedbackFarge}`}
                    >
                        {phase === 'complete' && (
                            <motion.span
                                initial={{ scale: 0, rotate: -30 }}
                                animate={{ scale: [0, 1.4, 1], rotate: 0 }}
                                transition={{ duration: 0.5 }}
                                className="mr-2 inline-block align-middle"
                            >
                                <Sparkles className="h-4 w-4" />
                            </motion.span>
                        )}
                        {feedback.tekst}
                    </motion.div>
                </AnimatePresence>
                {phase !== 'active' && (
                    <motion.ul
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="grid gap-1 text-xs text-slate-600 sm:grid-cols-2"
                    >
                        {GRUPPER.filter(
                            (g) => phase === 'complete' || plassering[g.id] === g.riktig
                        ).map((g) => (
                            <li key={g.id}>
                                <span className="font-semibold">{g.navn}:</span> {g.svar}
                            </li>
                        ))}
                    </motion.ul>
                )}
            </div>

            <div className="flex items-center justify-between px-5 pb-5">
                <button
                    type="button"
                    onClick={sjekk}
                    disabled={!alleplassert || phase === 'complete'}
                    className="rounded-full bg-indigo-600 px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    Sjekk trappa
                </button>
                <button
                    type="button"
                    onClick={reset}
                    className="flex items-center gap-1.5 rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-200"
                >
                    <RotateCcw className="h-4 w-4" />
                    Tilbakestill
                </button>
            </div>
        </div>
    );
}
