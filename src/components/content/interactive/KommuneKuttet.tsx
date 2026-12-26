import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Lock, Scissors } from 'lucide-react';
import { Button } from '../../ui/Button';

// Signaturkomponent til artikkelen "Kommunen".
// Lyspære-øyeblikket: Loven sier hva kommunen må ha. Derfor havner kuttene ofte på det
// kommunen velger selv, som ungdomsklubben og kveldsbadingen.
// Kommunen og beløpene er oppdiktet. Hva som er lovpålagt, er ekte.

interface Tilbud {
    id: string;
    navn: string;
    /** Millioner kroner. */
    belop: number;
    /** Satt når loven krever at tilbudet finnes. */
    lov?: string;
    /** Hvem som merker det når tilbudet blir borte. */
    merkes?: string;
}

interface KommuneKuttetProps {
    title?: string;
    /** Hvor mange millioner som må spares. */
    mal?: number;
}

const TILBUD: Tilbud[] = [
    {
        id: 'skole',
        navn: 'Grunnskolen',
        belop: 90,
        lov: 'Alle barn har rett til grunnskole, og kommunen må sørge for den.',
    },
    {
        id: 'klubb',
        navn: 'Ungdomsklubben',
        belop: 3,
        merkes: 'Ungdommene mister et gratis sted å være om kvelden.',
    },
    {
        id: 'bibliotek',
        navn: 'Biblioteket',
        belop: 4,
        lov: 'Folkebibliotekloven sier at alle kommuner skal ha et folkebibliotek.',
    },
    {
        id: 'bading',
        navn: 'Kveldsbading for alle',
        belop: 4,
        merkes: 'Familier og pensjonister får ikke svømme. Skolene har fortsatt svømmetimer.',
    },
    {
        id: 'sykehjem',
        navn: 'Sykehjemmet',
        belop: 70,
        lov: 'Kommunen må gi hjelp og omsorg til dem som trenger det.',
    },
    {
        id: 'festival',
        navn: 'Festivalen',
        belop: 2,
        merkes: 'Lokale band mister scenen sin, og kafeene mister mange gjester.',
    },
    {
        id: 'kulturskole',
        navn: 'Kulturskolen',
        belop: 5,
        lov: 'Opplæringsloven sier at kommunen skal ha et tilbud om kulturskole.',
    },
    {
        id: 'turist',
        navn: 'Turistkontoret',
        belop: 3,
        merkes: 'Hotellet og butikkene er redde for at færre turister kommer.',
    },
];

export function KommuneKuttet({
    title = 'Fjordvik kommune må spare 9 millioner',
    mal = 9,
}: KommuneKuttetProps) {
    const [kuttet, setKuttet] = useState<string[]>([]);
    const [sist, setSist] = useState<string | null>(null);
    const [laaser, setLaaser] = useState<string[]>([]);
    const [ferdig, setFerdig] = useState(false);

    const spart = TILBUD.filter((t) => kuttet.includes(t.id)).reduce((s, t) => s + t.belop, 0);
    const iMal = spart >= mal;
    const sisteTilbud = TILBUD.find((t) => t.id === sist);

    const trykk = (t: Tilbud) => {
        if (ferdig) return;
        setSist(t.id);
        if (t.lov) {
            setLaaser((l) => (l.includes(t.id) ? l : [...l, t.id]));
            return;
        }
        setKuttet((k) => (k.includes(t.id) ? k.filter((id) => id !== t.id) : [...k, t.id]));
    };

    const tilbakestill = () => {
        setKuttet([]);
        setSist(null);
        setLaaser([]);
        setFerdig(false);
    };

    let melding = 'Trykk på et tilbud for å stryke det. Trykk en gang til for å angre.';
    let farge = 'bg-band text-blekk';
    if (sisteTilbud?.lov) {
        melding = `Stopp! ${sisteTilbud.lov} Du kan spare litt på det, men ikke stryke det.`;
        farge = 'bg-rose-50 text-rose-900';
    } else if (sisteTilbud && kuttet.includes(sisteTilbud.id)) {
        melding = `Strøket: ${sisteTilbud.navn}. ${sisteTilbud.merkes}`;
    } else if (sisteTilbud) {
        melding = `${sisteTilbud.navn} er tilbake i budsjettet.`;
    }

    return (
        <div className="oppgave my-8">
            <div className="oppgave-topp">
                <div>
                    <h3 className="oppgave-tittel">{title}</h3>
                    <p className="oppgave-under">
                        Du sitter i kommunestyret. Velg hva Fjordvik skal slutte med.
                    </p>
                </div>
            </div>

            <div className="p-5 sm:p-6">
                <div className="mb-4">
                    <div className="mb-1.5 flex justify-between text-under font-bold text-blekk">
                        <span>Spart</span>
                        <span>
                            {spart} av {mal} millioner
                        </span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-band">
                        <motion.div
                            initial={false}
                            animate={{ width: `${Math.min(100, (spart / mal) * 100)}%` }}
                            transition={{ type: 'spring', stiffness: 160, damping: 20 }}
                            className={`h-full rounded-full ${iMal ? 'bg-emerald-500' : 'bg-aksent'}`}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {TILBUD.map((t) => {
                        const strok = kuttet.includes(t.id);
                        const laast = Boolean(t.lov) && (laaser.includes(t.id) || ferdig);
                        return (
                            <motion.button
                                key={t.id}
                                type="button"
                                onClick={() => trykk(t)}
                                disabled={ferdig}
                                aria-pressed={strok}
                                whileTap={{ scale: 0.95 }}
                                animate={
                                    laast && sist === t.id && !ferdig
                                        ? { x: [0, -7, 7, -4, 4, 0] }
                                        : { x: 0 }
                                }
                                transition={{ duration: 0.35 }}
                                className={`focus-ring flex min-h-20 flex-col items-start justify-between rounded-rad border-2 p-3 text-left ${
                                    strok
                                        ? 'border-blekk bg-valgt'
                                        : laast
                                          ? 'border-linje bg-band'
                                          : 'border-linje bg-side'
                                }`}
                            >
                                <span
                                    className={`text-under font-bold text-blekk ${strok ? 'line-through' : ''}`}
                                >
                                    {t.navn}
                                </span>
                                <span className="flex items-center gap-1.5 text-under text-dempet">
                                    {strok && <Scissors className="h-4 w-4" aria-hidden="true" />}
                                    {laast && <Lock className="h-4 w-4" aria-hidden="true" />}
                                    {laast ? 'Loven krever det' : `${t.belop} millioner`}
                                </span>
                            </motion.button>
                        );
                    })}
                </div>

                <div className="mt-4 sm:min-h-24" aria-live="polite">
                    <AnimatePresence mode="wait">
                        {ferdig ? (
                            <motion.div
                                key="ferdig"
                                initial={{ opacity: 0, scale: 0.94 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ type: 'spring', stiffness: 220, damping: 16 }}
                                className="rounded-rad bg-emerald-50 px-4 py-3 text-under text-emerald-900"
                            >
                                <p className="font-bold">Budsjettet er vedtatt!</p>
                                <p className="mt-1">
                                    Alt du strøk, var noe kommunen har valgt selv. Skolen,
                                    sykehjemmet, biblioteket og kulturskolen måtte bli. Derfor er det
                                    ofte ungdomsklubber og kveldstilbud som ryker når en kommune har
                                    dårlig råd.
                                </p>
                            </motion.div>
                        ) : (
                            <motion.p
                                key={`${sist}-${kuttet.length}`}
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.15 }}
                                className={`rounded-rad px-4 py-3 text-under ${farge}`}
                            >
                                {melding}
                            </motion.p>
                        )}
                    </AnimatePresence>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <Button onClick={() => setFerdig(true)} disabled={!iMal || ferdig}>
                        Vedta budsjettet
                    </Button>
                    <Button variant="rolig" onClick={tilbakestill}>
                        Tilbakestill
                    </Button>
                </div>
                <p className="mt-3 text-under text-dempet">
                    Fjordvik og tallene er oppdiktet. Det loven krever, er ekte.
                </p>
            </div>
        </div>
    );
}
