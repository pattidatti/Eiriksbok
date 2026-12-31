import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { Button } from '../../ui/Button';

// Signaturkomponent til artikkelen "Regjeringen".
// Lyspære-øyeblikket: En regjering trenger ikke flertallet med seg. Den må bare unngå å få
// flertallet mot seg. Derfor kan 52 plasser holde, mens 74 plasser ikke gjør det.
// Partiene er oppdiktet, slik at eleven tenker på reglene og ikke på ekte partier.

interface RegjeringsTestenProps {
    title?: string;
}

type PartiId = 'fjord' | 'by' | 'skog' | 'hav' | 'stjerne';
type Utfall = 'flertall' | 'mindretall' | 'felt';

interface Parti {
    id: PartiId;
    navn: string;
    plasser: number;
    /** Partiet stemmer mot alle regjeringer der dette partiet er med. */
    motstander: PartiId;
}

const PARTIER: Parti[] = [
    { id: 'fjord', navn: 'Fjordpartiet', plasser: 52, motstander: 'by' },
    { id: 'by', navn: 'Bypartiet', plasser: 41, motstander: 'fjord' },
    { id: 'skog', navn: 'Skogpartiet', plasser: 33, motstander: 'hav' },
    { id: 'hav', navn: 'Havpartiet', plasser: 27, motstander: 'skog' },
    { id: 'stjerne', navn: 'Stjernepartiet', plasser: 16, motstander: 'by' },
];

const ALLE = 169;
const FLERTALL = 85;

const OPPDRAG: { id: Utfall; tekst: string }[] = [
    { id: 'flertall', tekst: 'En med flertall' },
    { id: 'mindretall', tekst: 'En uten flertall som overlever' },
    { id: 'felt', tekst: 'En som blir felt' },
];

const finn = (id: PartiId) => PARTIER.find((p) => p.id === id) as Parti;
const tell = (partier: Parti[]) => partier.reduce((sum, p) => sum + p.plasser, 0);

export function RegjeringsTesten({
    title = 'Hvilken regjering overlever?',
}: RegjeringsTestenProps) {
    const [valgte, setValgte] = useState<PartiId[]>([]);
    const [stemt, setStemt] = useState(false);
    const [krangel, setKrangel] = useState('');
    const [funnet, setFunnet] = useState<Partial<Record<Utfall, number>>>({});

    const inne = PARTIER.filter((p) => valgte.includes(p.id));
    const motstandere = PARTIER.filter(
        (p) => !valgte.includes(p.id) && valgte.includes(p.motstander)
    );
    const plasser = tell(inne);
    const mot = tell(motstandere);
    const felt = mot >= FLERTALL;
    const ferdig = OPPDRAG.every((o) => funnet[o.id] !== undefined);

    const velg = (parti: Parti) => {
        setStemt(false);
        if (valgte.includes(parti.id)) {
            setKrangel('');
            setValgte(valgte.filter((id) => id !== parti.id));
            return;
        }
        const uvenn = inne.find((p) => p.motstander === parti.id || parti.motstander === p.id);
        if (uvenn) {
            setKrangel(`${parti.navn} og ${uvenn.navn} vil ikke sitte i samme regjering.`);
            return;
        }
        setKrangel('');
        setValgte([...valgte, parti.id]);
    };

    const stem = () => {
        const utfall: Utfall = felt ? 'felt' : plasser >= FLERTALL ? 'flertall' : 'mindretall';
        setStemt(true);
        setKrangel('');
        setFunnet((f) => ({ ...f, [utfall]: plasser }));
    };

    const tilbakestill = () => {
        setValgte([]);
        setStemt(false);
        setKrangel('');
        setFunnet({});
    };

    let farge = 'bg-band text-dempet';
    let overskrift = '';
    let melding = 'Hvem vil stemme mot regjeringen din? Se på kortene før du stemmer.';
    if (krangel) {
        farge = 'bg-band text-blekk';
        melding = krangel;
    } else if (stemt && felt) {
        farge = 'bg-rose-50 text-rose-900';
        overskrift = 'Regjeringen er felt';
        melding = `${mot} stemte mot. Det er flertallet på Stortinget, så regjeringen må gå av.`;
    } else if (stemt) {
        farge = 'bg-emerald-50 text-emerald-900';
        overskrift = 'Regjeringen blir sittende';
        melding =
            plasser >= FLERTALL
                ? `Den har ${plasser} plasser selv. Da kan ikke de andre få flertall mot den.`
                : `Den har bare ${plasser} plasser. Men ${mot} stemmer mot er for få til å felle den.`;
    }

    return (
        <div className="oppgave my-8">
            <div className="oppgave-topp">
                <div>
                    <h3 className="oppgave-tittel">{title}</h3>
                    <p className="oppgave-under">
                        Trykk på partiene du vil ha i regjeringen. Klarer du å lage alle tre typene?
                    </p>
                </div>
            </div>

            <div className="p-5 sm:p-6">
                <ul className="mb-4 flex list-none flex-wrap gap-2 p-0">
                    {OPPDRAG.map((o) => {
                        const klart = funnet[o.id] !== undefined;
                        return (
                            <motion.li
                                key={o.id}
                                animate={klart ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                                className={`m-0 flex items-center gap-1.5 rounded-rad px-3 py-1.5 text-under ${
                                    klart
                                        ? 'bg-emerald-50 font-bold text-emerald-900'
                                        : 'bg-band text-blekk'
                                }`}
                            >
                                {klart && <Check size={16} aria-label="Klart:" />}
                                {o.tekst}
                            </motion.li>
                        );
                    })}
                </ul>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {PARTIER.map((p) => {
                        const med = valgte.includes(p.id);
                        const stemteMot = stemt && motstandere.includes(p);
                        let status = '';
                        if (med) status = 'I regjeringen';
                        else if (stemteMot) status = 'Stemte mot';
                        else if (stemt) status = 'Lot den sitte';
                        return (
                            <motion.button
                                key={p.id}
                                type="button"
                                onClick={() => velg(p)}
                                aria-pressed={med}
                                whileTap={{ scale: 0.96 }}
                                className={`focus-ring rounded-rad border-2 p-3 text-left text-blekk ${
                                    med
                                        ? 'border-blekk bg-valgt'
                                        : stemteMot
                                          ? 'border-rose-300 bg-rose-50'
                                          : 'border-linje bg-side'
                                }`}
                            >
                                <span className="flex items-baseline justify-between gap-2 font-bold">
                                    {p.navn}
                                    <span className="tabular-nums">{p.plasser}</span>
                                </span>
                                <span className="block text-under text-dempet">
                                    Vil ikke ha {finn(p.motstander).navn}
                                </span>
                                <span className="block min-h-6 text-under font-bold">{status}</span>
                            </motion.button>
                        );
                    })}
                </div>

                <div className="mt-4 grid gap-2">
                    <Stolpe navn="I regjeringen" antall={plasser} farge="bg-blekk" />
                    <Stolpe
                        navn="Stemmer mot"
                        antall={stemt ? mot : 0}
                        ukjent={!stemt}
                        farge="bg-rose-500"
                    />
                    <p className="text-under text-dempet">
                        Streken viser {FLERTALL} av {ALLE} plasser. Det er flertall.
                    </p>
                </div>

                <div className="mt-3 sm:min-h-20" aria-live="polite">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={overskrift + melding}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.15 }}
                            className={`rounded-rad px-4 py-3 text-under ${farge}`}
                        >
                            {overskrift && <p className="font-bold">{overskrift}</p>}
                            <p>{melding}</p>
                            {stemt && ferdig && (
                                <motion.p
                                    initial={{ opacity: 0, scale: 0.92 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ type: 'spring', stiffness: 220, damping: 16 }}
                                    className="mt-2 rounded-rad bg-side px-3 py-2 text-blekk"
                                >
                                    <strong>Du klarte alle tre!</strong> Regjeringen med{' '}
                                    {funnet.mindretall} plasser overlevde. Den med {funnet.felt} ble
                                    felt. Det viktigste er ikke hvor mange som er med regjeringen,
                                    men hvor mange som er mot den.
                                </motion.p>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <Button onClick={stem} disabled={valgte.length === 0 || stemt}>
                        La Stortinget stemme
                    </Button>
                    <Button variant="rolig" onClick={tilbakestill}>
                        Tilbakestill
                    </Button>
                </div>
            </div>
        </div>
    );
}

interface StolpeProps {
    navn: string;
    antall: number;
    farge: string;
    ukjent?: boolean;
}

function Stolpe({ navn, antall, farge, ukjent = false }: StolpeProps) {
    return (
        <div className="flex items-center gap-3 text-under text-blekk">
            <span className="w-28 shrink-0">{navn}</span>
            <div className="relative h-6 grow overflow-hidden rounded-rad bg-band">
                <motion.div
                    initial={false}
                    animate={{ width: `${(antall / ALLE) * 100}%` }}
                    transition={{ type: 'spring', stiffness: 160, damping: 22 }}
                    className={`h-full ${farge}`}
                />
                <div
                    className="absolute inset-y-0 w-0.5 bg-aksent"
                    style={{ left: `${(FLERTALL / ALLE) * 100}%` }}
                />
            </div>
            <span className="w-8 shrink-0 text-right font-bold tabular-nums">
                {ukjent ? '?' : antall}
            </span>
        </div>
    );
}
