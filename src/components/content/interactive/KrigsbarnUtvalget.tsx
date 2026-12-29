import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Button } from '../../ui/Button';

// Signaturkomponent til artikkelen "Krigsbarna".
// Lyspære-øyeblikket: Utvalget så allerede i 1945 at barna trengte hjelp. Staten lot være,
// og et barn født i 1942 rakk å bli 58 år før noen sa unnskyld på vegne av Norge.
// Svarene fra utvalget og staten er hentet fra kildene i artikkelen. Barnet er tenkt.

interface KrigsbarnUtvalgetProps {
    title?: string;
}

interface Sak {
    sporsmal: string;
    valg: [string, string];
    /** Hvilket av valgene utvalget landet på. */
    utvalget: 0 | 1;
    utvalgetSa: string;
    statenGjorde: string;
}

const SAKER: Sak[] = [
    {
        sporsmal: 'Mange vil sende barna og mødrene til Tyskland. Hva sier du?',
        valg: ['Send dem ut', 'La dem bli i Norge'],
        utvalget: 1,
        utvalgetSa: 'La dem bli i Norge.',
        statenGjorde: 'Lot dem være norske, men prøvde også å få mange adoptert til andre land.',
    },
    {
        sporsmal: 'Mange tror at barna er farlige eller dumme. Hva gjør du?',
        valg: ['Fortell folk at det er feil', 'Si ingenting, så går det kanskje over'],
        utvalget: 0,
        utvalgetSa: 'Fortell hele folket at det er feil.',
        statenGjorde: 'Sa nei. Det var best å ikke snakke om barna.',
    },
    {
        sporsmal: 'Trenger krigsbarna en egen lov?',
        valg: ['Ja, lag en egen lov', 'Nei, de vanlige lovene holder'],
        utvalget: 0,
        utvalgetSa: 'Ja, lag en egen lov.',
        statenGjorde: 'Sa nei. Det kom ingen egen lov.',
    },
];

const FODT = 1942;
const START = 1945;
const SLUTT = 2000;

const HENDELSER = [
    { fra: 1945, tekst: 'Utvalget leverer forslagene sine. Dra året fram og se hva som skjer.' },
    { fra: 1949, tekst: 'Regjeringen skriver at barna ikke trenger noen spesiell hjelp.' },
    { fra: 1952, tekst: 'Skoletida. Mange krigsbarn blir kalt «tyskerunge» og mobbet.' },
    { fra: 1960, tekst: 'Krigsbarna blir voksne. Fortsatt har ingen sagt unnskyld.' },
    { fra: 1986, tekst: 'Krigsbarna lager sin egen forening. Mange leter etter faren sin.' },
    { fra: 2000, tekst: 'Statsministeren sier unnskyld på vegne av staten.' },
];

export function KrigsbarnUtvalget({
    title = 'Året er 1945: Hva skal skje med barna?',
}: KrigsbarnUtvalgetProps) {
    const [svar, setSvar] = useState<number[]>([]);
    const [visSvar, setVisSvar] = useState(false);
    const [aar, setAar] = useState(START);

    const steg = svar.length - (visSvar ? 1 : 0);
    const sak = SAKER[steg];
    const spoler = !sak;
    const ferdig = aar === SLUTT;
    const hendelse = [...HENDELSER].reverse().find((h) => aar >= h.fra) ?? HENDELSER[0];

    const velg = (i: number) => {
        if (visSvar) return;
        setSvar((s) => [...s, i]);
        setVisSvar(true);
    };

    const tilbakestill = () => {
        setSvar([]);
        setVisSvar(false);
        setAar(START);
    };

    return (
        <div className="oppgave my-8">
            <div className="oppgave-topp">
                <div>
                    <h3 className="oppgave-tittel">{title}</h3>
                    <p className="oppgave-under">
                        {spoler
                            ? 'Dra året fram til noen sier unnskyld.'
                            : `Du sitter i Krigsbarnutvalget. Velg svar på sak ${steg + 1} av ${SAKER.length}.`}
                    </p>
                </div>
            </div>

            <div className="p-5 sm:p-6">
                <AnimatePresence mode="wait">
                    {sak ? (
                        <motion.div
                            key={`sak-${steg}`}
                            initial={{ opacity: 0, x: 24 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -24 }}
                            transition={{ duration: 0.2 }}
                        >
                            <p className="mb-4 text-lg font-bold text-blekk">{sak.sporsmal}</p>
                            <div className="grid gap-3 sm:grid-cols-2">
                                {sak.valg.map((v, i) => {
                                    const valgt = visSvar && svar[steg] === i;
                                    return (
                                        <motion.button
                                            key={v}
                                            type="button"
                                            onClick={() => velg(i)}
                                            disabled={visSvar}
                                            aria-pressed={valgt}
                                            whileTap={{ scale: 0.96 }}
                                            className={`focus-ring min-h-16 rounded-rad border-2 p-4 text-left font-bold text-blekk ${
                                                valgt
                                                    ? 'border-blekk bg-valgt'
                                                    : 'border-linje bg-side'
                                            }`}
                                        >
                                            {v}
                                        </motion.button>
                                    );
                                })}
                            </div>
                            <div className="mt-4 sm:min-h-28" aria-live="polite">
                                {visSvar ? (
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="rounded-rad bg-band p-4 text-under text-blekk"
                                        >
                                            <p className="font-bold">
                                                {svar[steg] === sak.utvalget
                                                    ? 'Utvalget var enig med deg'
                                                    : 'Utvalget mente noe annet'}
                                            </p>
                                            <p className="mt-1">{sak.utvalgetSa}</p>
                                        </motion.div>
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.5 }}
                                            className="rounded-rad bg-rose-50 p-4 text-under text-rose-900"
                                        >
                                            <p className="font-bold">Dette gjorde staten</p>
                                            <p className="mt-1">{sak.statenGjorde}</p>
                                        </motion.div>
                                    </div>
                                ) : (
                                    <p className="rounded-rad bg-band px-4 py-3 text-under text-dempet">
                                        Når du har valgt, får du se hva utvalget og staten gjorde.
                                    </p>
                                )}
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="spol"
                            initial={{ opacity: 0, x: 24 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            <div className="flex items-end justify-between gap-4">
                                <div>
                                    <p className="text-under text-dempet">Året er</p>
                                    <p className="text-4xl font-bold tabular-nums text-blekk">
                                        {aar}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="text-under text-dempet">
                                        Et barn født i {FODT} er nå
                                    </p>
                                    <p className="text-4xl font-bold tabular-nums text-blekk">
                                        {aar - FODT} år
                                    </p>
                                </div>
                            </div>
                            <input
                                type="range"
                                min={START}
                                max={SLUTT}
                                value={aar}
                                onChange={(e) => setAar(Number(e.target.value))}
                                aria-label="Dra året fram"
                                className="focus-ring mt-4 h-11 w-full cursor-pointer accent-aksent"
                            />
                            <div className="mt-3 sm:min-h-28" aria-live="polite">
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={hendelse.fra}
                                        initial={{ opacity: 0, scale: ferdig ? 0.92 : 1, y: 6 }}
                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        transition={
                                            ferdig
                                                ? { type: 'spring', stiffness: 220, damping: 16 }
                                                : { duration: 0.15 }
                                        }
                                        className={`rounded-rad px-4 py-3 text-under ${
                                            ferdig
                                                ? 'bg-emerald-50 text-emerald-900'
                                                : 'bg-band text-blekk'
                                        }`}
                                    >
                                        <p className={ferdig ? 'font-bold' : ''}>
                                            {hendelse.tekst}
                                        </p>
                                        {ferdig && (
                                            <p className="mt-1">
                                                Utvalget så problemet i 1945. Staten valgte å ikke
                                                si noe. Barnet på tre år rakk å bli {SLUTT - FODT}{' '}
                                                før unnskyldningen kom.
                                            </p>
                                        )}
                                    </motion.div>
                                </AnimatePresence>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    {spoler ? (
                        <span className="text-under font-bold text-blekk">
                            {ferdig ? 'Du er ferdig' : ''}
                        </span>
                    ) : (
                        <Button onClick={() => setVisSvar(false)} disabled={!visSvar}>
                            {steg === SAKER.length - 1 ? 'Se hvordan det gikk' : 'Neste sak'}
                        </Button>
                    )}
                    <Button variant="rolig" onClick={tilbakestill}>
                        Tilbakestill
                    </Button>
                </div>
            </div>
        </div>
    );
}
