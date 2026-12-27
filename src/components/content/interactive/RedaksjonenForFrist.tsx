import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { Button } from '../../ui/Button';

// Signaturkomponent til artikkelen "Den fjerde statsmakt".
// Lyspære-øyeblikket: Et tips er ikke en nyhet. Det blir en nyhet først når noen har
// sjekket det, hørt den andre siden og passet på kilden.
// Kommunen, ordføreren og tipset er oppdiktet.

type ValgId = 'kontrakt' | 'kilde' | 'svar' | 'overskrift' | 'folgere' | 'navn';

interface Valg {
    id: ValgId;
    navn: string;
    /** Det eleven får vite når timen er brukt. */
    funn: string;
    bra: boolean;
}

interface RedaksjonenForFristProps {
    title?: string;
}

const TIMER = 3;

const VALG: Valg[] = [
    {
        id: 'overskrift',
        navn: 'Lag en tøffere overskrift',
        funn: '«SKANDALE I NORDVÅG!» Det ser tøft ut, men du vet ikke mer enn for en time siden.',
        bra: false,
    },
    {
        id: 'kontrakt',
        navn: 'Be kommunen om å få se avtalen',
        funn: 'Avtalen er på 2 millioner kroner, ikke 20. Tipseren husket feil.',
        bra: true,
    },
    {
        id: 'navn',
        navn: 'Skriv hvem som tipset deg',
        funn: 'Tipseren jobber i kommunen og ba om å være hemmelig. Nå kan alle se navnet.',
        bra: false,
    },
    {
        id: 'svar',
        navn: 'La ordføreren svare',
        funn: 'Ordføreren sier: «Ja, han er broren min. Det burde jeg ha sagt fra om.»',
        bra: true,
    },
    {
        id: 'folgere',
        navn: 'Spør følgerne dine hva de tror',
        funn: 'Du får 200 svar, men ingen av dem var der. Og nå sprer ryktet seg.',
        bra: false,
    },
    {
        id: 'kilde',
        navn: 'Ring en til som vet noe',
        funn: 'En ansatt i et annet firma sier: «Ingen spurte oss. Broren fikk jobben med en gang.»',
        bra: true,
    },
];

export function RedaksjonenForFrist({
    title = 'Tre timer til avisen skal ut',
}: RedaksjonenForFristProps) {
    const [brukt, setBrukt] = useState<ValgId[]>([]);
    const [ferdig, setFerdig] = useState(false);

    const igjen = TIMER - brukt.length;
    const siste = VALG.find((v) => v.id === brukt[brukt.length - 1]);
    const har = (id: ValgId) => brukt.includes(id);
    const antallBra = VALG.filter((v) => v.bra && har(v.id)).length;
    const altBra = antallBra === TIMER;

    const velg = (id: ValgId) => {
        if (ferdig || igjen === 0 || har(id)) return;
        setBrukt((b) => [...b, id]);
    };

    const tilbakestill = () => {
        setBrukt([]);
        setFerdig(false);
    };

    const dom = [
        {
            ok: har('kontrakt'),
            tekst: har('kontrakt')
                ? 'Beløpet stemmer, for du sjekket avtalen.'
                : 'Beløpet er feil. Avtalen var på 2 millioner, og avisen må rette saken.',
        },
        {
            ok: har('kilde'),
            tekst: har('kilde')
                ? 'To ulike kilder sier at broren fikk jobben.'
                : 'Alt bygger på én person. Du vet ikke om andre har sett det samme.',
        },
        {
            ok: har('svar'),
            tekst: har('svar')
                ? 'Ordføreren fikk svare i den samme saken.'
                : 'Ordføreren fikk ikke svare, og klager på avisen.',
        },
        {
            ok: !har('navn'),
            tekst: har('navn')
                ? 'Du røpet tipseren. Hen er redd for jobben sin, og neste gang tør ingen å tipse deg.'
                : 'Tipseren er fortsatt hemmelig.',
        },
    ];

    return (
        <div className="oppgave my-8">
            <div className="oppgave-topp">
                <div>
                    <h3 className="oppgave-tittel">{title}</h3>
                    <p className="oppgave-under">
                        Du er journalist. Hvert valg tar én time, og du rekker bare tre.
                    </p>
                </div>
            </div>

            <div className="p-5 sm:p-6">
                <AnimatePresence mode="wait" initial={false}>
                    {!ferdig ? (
                        <motion.div
                            key="arbeid"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.15 }}
                        >
                            <p className="rounded-rad bg-band px-4 py-3 text-blekk">
                                <span className="font-bold">Hemmelig tips:</span> «Ordføreren i
                                Nordvåg ga broren sin en byggejobb til 20 millioner kroner.»
                            </p>

                            <div className="my-4 flex items-center gap-3">
                                <div className="flex flex-1 gap-1.5" aria-hidden="true">
                                    {Array.from({ length: TIMER }, (_, i) => (
                                        <div
                                            key={i}
                                            className="h-3 flex-1 overflow-hidden rounded-full bg-band"
                                        >
                                            <motion.div
                                                className="h-full rounded-full bg-aksent"
                                                initial={false}
                                                animate={{ width: i < igjen ? '100%' : '0%' }}
                                                transition={{ duration: 0.35 }}
                                            />
                                        </div>
                                    ))}
                                </div>
                                <span className="text-under font-bold text-blekk">
                                    {igjen === 1 ? '1 time igjen' : `${igjen} timer igjen`}
                                </span>
                            </div>

                            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                                {VALG.map((v) => {
                                    const valgt = har(v.id);
                                    return (
                                        <motion.button
                                            key={v.id}
                                            type="button"
                                            onClick={() => velg(v.id)}
                                            disabled={valgt || igjen === 0}
                                            aria-pressed={valgt}
                                            whileTap={{ scale: 0.95 }}
                                            className={`focus-ring min-h-16 rounded-rad border-2 p-3 text-left text-under font-bold text-blekk ${
                                                valgt
                                                    ? 'border-blekk bg-valgt'
                                                    : igjen === 0
                                                      ? 'border-linje bg-band'
                                                      : 'border-linje bg-side'
                                            }`}
                                        >
                                            {v.navn}
                                        </motion.button>
                                    );
                                })}
                            </div>

                            <div className="mt-4 sm:min-h-20" aria-live="polite">
                                <motion.p
                                    key={siste?.id ?? 'start'}
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.2 }}
                                    className="rounded-rad bg-band px-4 py-3 text-under text-blekk"
                                >
                                    {siste
                                        ? siste.funn
                                        : 'Hva gjør du først? Trykk på et valg for å bruke en time.'}
                                </motion.p>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="avis"
                            initial={{ opacity: 0, scale: 0.9, rotate: -2 }}
                            animate={{ opacity: 1, scale: 1, rotate: 0 }}
                            transition={{ type: 'spring', stiffness: 200, damping: 16 }}
                            aria-live="polite"
                        >
                            <div className="rounded-rad border-2 border-blekk px-4 py-4 text-center">
                                <p className="text-under text-dempet">Nordvåg Avis</p>
                                <p className="mt-1 text-2xl font-bold text-blekk">
                                    {har('overskrift') && 'Skandale! '}
                                    Ordførerens bror fikk jobb til {har('kontrakt') ? '2' : '20'}{' '}
                                    millioner
                                </p>
                            </div>

                            <ul className="mt-4 grid list-none gap-2 p-0 md:grid-cols-2">
                                {dom.map((d, i) => (
                                    <motion.li
                                        key={d.tekst}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.25 + i * 0.15 }}
                                        className={`flex gap-2 rounded-rad px-4 py-3 text-under ${
                                            d.ok
                                                ? 'bg-emerald-50 text-emerald-900'
                                                : 'bg-rose-50 text-rose-900'
                                        }`}
                                    >
                                        {d.ok ? (
                                            <Check
                                                className="mt-0.5 h-5 w-5 shrink-0"
                                                aria-label="Bra"
                                            />
                                        ) : (
                                            <X
                                                className="mt-0.5 h-5 w-5 shrink-0"
                                                aria-label="Ikke bra"
                                            />
                                        )}
                                        <span>{d.tekst}</span>
                                    </motion.li>
                                ))}
                            </ul>

                            <p className="mt-4 text-blekk">
                                <span className="font-bold">
                                    {altBra ? 'Denne saken holder! ' : 'Saken holder ikke ennå. '}
                                </span>
                                {altBra
                                    ? 'Tipset var delvis feil, men du fant ut hva som faktisk hadde skjedd.'
                                    : 'Tipset var bare starten. Prøv igjen, og bruk timene på å finne ut hva som er sant.'}
                            </p>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <Button onClick={() => setFerdig(true)} disabled={ferdig || igjen > 0}>
                        Trykk avisen
                    </Button>
                    <Button variant="rolig" onClick={tilbakestill}>
                        {ferdig && !altBra ? 'Prøv igjen' : 'Tilbakestill'}
                    </Button>
                </div>
                <p className="mt-3 text-under text-dempet">
                    Nordvåg, ordføreren og tipset er oppdiktet.
                </p>
            </div>
        </div>
    );
}
