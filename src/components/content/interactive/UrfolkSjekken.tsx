import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Feather, Landmark, RotateCcw, Users, XCircle } from 'lucide-react';

// UrfolkSjekken: eleven sorterer sju folkegrupper i tre kurver: urfolk, nasjonal minoritet
// eller ingen av delene. Etter hvert valg ser eleven hvilke kjennetegn som avgjør svaret.
//
// Lyspære-øyeblikket: Et urfolk er ikke bare «de som kom først». Det er et folk som bodde i
// området før staten eller koloniherrene kom, og som har holdt på sin egen kultur. En nasjonal
// minoritet har også lang historie i landet, men er ikke urfolk. Derfor får de ulike rettigheter.
//
// Klassifiseringen følger kildene i artikkelen (SNL og ILO-konvensjon 169).

type Kurv = 'urfolk' | 'minoritet' | 'ingen';

interface Gruppe {
    id: string;
    navn: string;
    beskrivelse: string;
    svar: Kurv;
    forklaring: string;
}

interface UrfolkSjekkenProps {
    title?: string;
}

const GRUPPER: Gruppe[] = [
    {
        id: 'samer',
        navn: 'Samer i Norge',
        beskrivelse: 'Har bodd i nord lenge før det fantes et Norge. Egne språk, joik og reindrift.',
        svar: 'urfolk',
        forklaring:
            'Samene bodde i Sápmi før dagens grenser ble trukket, og de har holdt på egne språk og egen kultur. Norge regner samene som urfolk.',
    },
    {
        id: 'kvener',
        navn: 'Kvener',
        beskrivelse: 'Har bodd lenge i Nord-Norge og har sitt eget språk, kvensk.',
        svar: 'minoritet',
        forklaring:
            'Kvenene har lang historie i Norge og eget språk. Norge regner dem som en nasjonal minoritet, ikke som urfolk.',
    },
    {
        id: 'inuitter',
        navn: 'Inuitter på Grønland',
        beskrivelse: 'Bodde i Arktis før landet ble en koloni under et europeisk land.',
        svar: 'urfolk',
        forklaring:
            'Inuittene bodde der før koloniseringen og har holdt på sin egen kultur. De er et av de mest kjente urfolkene i verden.',
    },
    {
        id: 'skogfinner',
        navn: 'Skogfinner',
        beskrivelse: 'En gruppe med finsk bakgrunn som har bodd i Norge i lang tid.',
        svar: 'minoritet',
        forklaring:
            'Skogfinnene har lang historisk tilknytning til Norge. De er en av de fem nasjonale minoritetene.',
    },
    {
        id: 'maorier',
        navn: 'Maorier på New Zealand',
        beskrivelse: 'Bodde på øyene før landet ble en koloni.',
        svar: 'urfolk',
        forklaring:
            'Maoriene var der før koloniseringen og har beholdt språk og skikker. De er urfolk på New Zealand.',
    },
    {
        id: 'jøder',
        navn: 'Jøder i Norge',
        beskrivelse: 'Har vært en del av Norge i lang tid, med egne synagoger og egen religion.',
        svar: 'minoritet',
        forklaring:
            'Jødene har lang historisk tilknytning til Norge. De er en av de fem nasjonale minoritetene.',
    },
    {
        id: 'svensker',
        navn: 'Svensker som flyttet til Oslo i fjor',
        beskrivelse: 'Fikk seg jobb i Norge og flyttet hit for et år siden.',
        svar: 'ingen',
        forklaring:
            'De har ikke den lange historiske tilknytningen som kreves for å være nasjonal minoritet, og de var ikke her før staten. De er innvandrere.',
    },
];

const KURVER: { id: Kurv; navn: string; hint: string; ikon: typeof Feather }[] = [
    { id: 'urfolk', navn: 'Urfolk', hint: 'Var her før staten kom', ikon: Feather },
    { id: 'minoritet', navn: 'Nasjonal minoritet', hint: 'Lang historie i landet', ikon: Users },
    { id: 'ingen', navn: 'Ingen av delene', hint: 'Kom nylig', ikon: Landmark },
];

const KURV_FARGE: Record<Kurv, string> = {
    urfolk: 'bg-amber-50 border-amber-200 text-amber-800',
    minoritet: 'bg-sky-50 border-sky-200 text-sky-800',
    ingen: 'bg-slate-50 border-slate-200 text-slate-700',
};

type Svar = { valgt: Kurv; riktig: boolean };

export function UrfolkSjekken({ title = 'Urfolk-sjekken' }: UrfolkSjekkenProps) {
    const [indeks, setIndeks] = useState(0);
    const [svar, setSvar] = useState<Record<string, Svar>>({});
    const [feilForsok, setFeilForsok] = useState<Kurv | null>(null);

    const ferdig = indeks >= GRUPPER.length;
    const gruppe = ferdig ? null : GRUPPER[indeks];
    const sisteSvar = gruppe ? svar[gruppe.id] : undefined;
    const antallRiktigForste = Object.values(svar).filter((s) => s.riktig).length;

    const velg = (kurv: Kurv) => {
        if (!gruppe || sisteSvar) return;
        if (kurv === gruppe.svar) {
            setSvar((s) => ({ ...s, [gruppe.id]: { valgt: kurv, riktig: feilForsok === null } }));
            setFeilForsok(null);
        } else {
            setFeilForsok(kurv);
        }
    };

    const neste = () => {
        setIndeks((i) => i + 1);
        setFeilForsok(null);
    };

    const nullstill = () => {
        setIndeks(0);
        setSvar({});
        setFeilForsok(null);
    };

    const sortert = (kurv: Kurv) => GRUPPER.filter((g) => svar[g.id] && g.svar === kurv);

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden my-8">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
                <Feather className="w-5 h-5 text-amber-600 shrink-0" />
                <div>
                    <h3 className="font-semibold text-slate-800">{title}</h3>
                    <p className="text-sm text-slate-500">
                        Er gruppen et urfolk, en nasjonal minoritet eller ingen av delene? Trykk på
                        riktig kurv.
                    </p>
                </div>
                <span className="ml-auto text-xs font-medium text-slate-500 shrink-0">
                    {Math.min(indeks + (sisteSvar ? 1 : 0), GRUPPER.length)}/{GRUPPER.length}
                </span>
            </div>

            <div className="p-5">
                <AnimatePresence mode="wait">
                    {gruppe ? (
                        <motion.div
                            key={gruppe.id}
                            initial={{ opacity: 0, x: 30 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -30 }}
                            transition={{ duration: 0.25 }}
                            className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-4 text-center"
                        >
                            <p className="text-lg font-semibold text-slate-800">{gruppe.navn}</p>
                            <p className="mt-1 text-sm text-slate-600">{gruppe.beskrivelse}</p>
                        </motion.div>
                    ) : (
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
                                Ferdig! {antallRiktigForste} av {GRUPPER.length} riktig på første
                                forsøk.
                            </p>
                            <p className="mt-1 text-sm">
                                Se mønsteret: urfolkene bodde i området før staten eller
                                koloniherrene kom. De nasjonale minoritetene har også lang historie
                                i Norge, men de er ikke urfolk.
                            </p>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {KURVER.map((k) => {
                        const Ikon = k.ikon;
                        const erFeil = feilForsok === k.id;
                        const erRiktig = sisteSvar?.valgt === k.id;
                        return (
                            <motion.button
                                key={k.id}
                                type="button"
                                onClick={() => velg(k.id)}
                                disabled={ferdig || !!sisteSvar}
                                animate={
                                    erFeil
                                        ? { x: [0, -6, 6, -4, 4, 0] }
                                        : erRiktig
                                          ? { scale: [1, 1.05, 1] }
                                          : { x: 0, scale: 1 }
                                }
                                transition={{ duration: 0.35 }}
                                whileHover={!ferdig && !sisteSvar ? { y: -2 } : undefined}
                                className={`rounded-xl border-2 px-3 py-3 text-left ${
                                    erFeil
                                        ? 'border-rose-300 bg-rose-50'
                                        : erRiktig
                                          ? 'border-emerald-300 bg-emerald-50'
                                          : `${KURV_FARGE[k.id]} border`
                                } ${!ferdig && !sisteSvar ? 'cursor-pointer shadow-sm hover:shadow-md' : 'cursor-default'}`}
                            >
                                <div className="flex items-center gap-2">
                                    <Ikon className="w-4 h-4 shrink-0" />
                                    <span className="font-semibold text-sm">{k.navn}</span>
                                </div>
                                <p className="text-xs mt-0.5 opacity-80">{k.hint}</p>
                                <div className="mt-2 flex flex-wrap gap-1 min-h-[1.5rem]">
                                    {sortert(k.id).map((g) => (
                                        <motion.span
                                            key={g.id}
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            className="rounded-full bg-white/80 border border-current/20 px-2 py-0.5 text-[11px] font-medium"
                                        >
                                            {g.navn.split(' ')[0]}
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
                    {gruppe && sisteSvar ? (
                        <motion.div
                            key={`ok-${gruppe.id}`}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex gap-2"
                        >
                            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                            <span>{gruppe.forklaring}</span>
                        </motion.div>
                    ) : gruppe && feilForsok ? (
                        <motion.div
                            key={`feil-${gruppe.id}-${feilForsok}`}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm flex gap-2"
                        >
                            <XCircle className="w-4 h-4 mt-0.5 shrink-0" />
                            <span>
                                Ikke helt. Spør deg selv: Var gruppen her før staten kom? Eller har
                                den bare lang historie i landet? Prøv en annen kurv.
                            </span>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="tom"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="px-4 py-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-sm"
                        >
                            {ferdig
                                ? 'Like rettigheter betyr ikke alltid lik behandling. Et folk som har vært presset til å slutte å bruke språket sitt, kan trenge ekstra vern.'
                                : 'Tips: Et urfolk bodde i området før erobringen, koloniseringen eller de nye grensene - og har holdt på sin egen kultur.'}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <div className="px-5 pb-5 flex items-center justify-between">
                <button
                    type="button"
                    onClick={neste}
                    disabled={!sisteSvar}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-full px-6 py-2 text-sm font-medium transition-colors"
                >
                    {indeks === GRUPPER.length - 1 ? 'Se resultatet' : 'Neste gruppe'}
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
