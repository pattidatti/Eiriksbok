// Slutten på saken, der eleven bruker alt: velt dominoen, velg den skyldige, svar motstanderen,
// og si eller skriv dommen med egne ord.
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Check, Copy, Hand, Mic, PenLine } from 'lucide-react';
import { useStepSounds } from '../../hooks/useStepSounds';
import { bildeUrl, lenke } from './adresser';
import { Labramme, Scene, Sporkort, Stor, Svar, Videre } from './deler';
import { fall } from './regler';
import type { Brikke, Mistenkt, Sak, Spor } from './typer';

export function Dommen({ sak, onFerdig }: { sak: Sak; onFerdig: () => void }) {
    const [trinn, setTrinn] = useState<'domino' | 'hvem' | 'motstand' | 'lever'>('domino');
    const [skyldig, setSkyldig] = useState<Mistenkt | null>(null);
    const [bevis, setBevis] = useState<Spor | null>(null);
    const lyd = useStepSounds();

    if (trinn === 'domino') return <Domino sak={sak} onFerdig={() => setTrinn('hvem')} />;
    if (trinn === 'hvem' || !skyldig)
        return (
            <Labramme
                oppgave="Hvem har mest skyld? Det finnes ikke ett riktig svar, men du må kunne forsvare det."
                bunn={null}
            >
                <div className="grid gap-3 sm:grid-cols-3 sm:gap-5">
                    {sak.dommen.mistenkte.map((m) => (
                        <button
                            key={m.id}
                            type="button"
                            onClick={() => {
                                lyd.play('advance');
                                setSkyldig(m);
                                setTrinn('motstand');
                            }}
                            className="pressable focus-ring group flex overflow-hidden rounded-flate bg-white text-left text-blekk sm:flex-col"
                        >
                            <img
                                src={bildeUrl(m.bilde)}
                                alt=""
                                className="h-28 w-28 shrink-0 object-cover object-top transition-transform duration-500 group-hover:scale-105 sm:h-[min(38vh,19rem)] sm:w-full"
                            />
                            <span className="relative block bg-white p-4">
                                <span className="block text-2xl font-extrabold">{m.navn}</span>
                                <span className="block leading-snug text-dempet sm:text-lg">
                                    {m.grunn}
                                </span>
                            </span>
                        </button>
                    ))}
                </div>
            </Labramme>
        );
    if (trinn === 'motstand' || !bevis)
        return (
            <Motstand
                mistenkt={skyldig}
                spor={sak.spor}
                onFerdig={(s) => {
                    setBevis(s);
                    setTrinn('lever');
                }}
            />
        );
    return <Lever sak={sak} skyldig={skyldig} bevis={bevis} onFerdig={onFerdig} />;
}

/** En fast, blandet rekkefølge, så ingen får den riktige servert. */
const bland = (b: Brikke[]) => [b[3], b[0], b[4], b[2], b[1]].filter(Boolean);

function Domino({ sak, onFerdig }: { sak: Sak; onFerdig: () => void }) {
    const { brikker, faller } = sak.dommen;
    const lyd = useStepSounds();
    const [rekke, setRekke] = useState<Brikke[]>([]);
    /** Så mange som har falt til nå. Null når ingen har dyttet. */
    const [falt, setFalt] = useState<number | null>(null);
    const [hint, setHint] = useState<string | null>(null);
    const igjen = bland(brikker).filter((b) => !rekke.includes(b));
    const maal = fall(rekke);
    const helt = falt === brikker.length + 1;

    // Brikkene faller én etter én. Stopper det, får eleven vite hva som mangler.
    useEffect(() => {
        if (falt === null || helt) return;
        const ferdig = falt >= maal && maal < brikker.length;
        const tid = setTimeout(
            () => {
                if (ferdig) {
                    lyd.play('incorrect');
                    setHint(rekke[maal].hint);
                    setRekke(rekke.slice(0, maal));
                    setFalt(null);
                } else {
                    lyd.play(falt === brikker.length ? 'complete' : 'drop');
                    setFalt(falt + 1);
                }
            },
            ferdig ? 900 : 380
        );
        return () => clearTimeout(tid);
    }, [falt, helt, maal, rekke, brikker.length, lyd]);

    return (
        <Labramme
            oppgave={
                helt
                    ? 'Republikken falt.'
                    : 'Hva førte til hva? Sett brikkene på rad, og dytt den første.'
            }
            bunn={
                helt ? (
                    <Svar tekst={faller} bra>
                        <Videre onClick={onFerdig}>Hvem har skylda?</Videre>
                    </Svar>
                ) : (
                    hint && falt === null && <Svar tekst={hint} />
                )
            }
        >
            <div className="flex flex-col gap-5">
                <ol className="grid gap-2 lg:grid-cols-[repeat(5,1fr)_7rem] lg:items-end lg:gap-3">
                    {brikker.map((_, i) => {
                        const b = rekke[i];
                        const nede = falt !== null && i < falt;
                        return (
                            <li
                                key={i}
                                className={`lg:h-48 ${i > rekke.length ? 'max-lg:hidden' : ''}`}
                            >
                                {b ? (
                                    <motion.button
                                        type="button"
                                        layoutId={b.id}
                                        disabled={falt !== null}
                                        onClick={() => {
                                            lyd.play('drop');
                                            setRekke(rekke.filter((x) => x !== b));
                                        }}
                                        animate={{ rotate: nede ? 15 : 0 }}
                                        style={{ transformOrigin: '100% 100%' }}
                                        className={`focus-ring flex min-h-14 w-full items-center gap-3 rounded-xl border-b-4 border-[#cdbf9f] px-4 py-2 text-left text-lg leading-tight font-extrabold text-blekk lg:h-full lg:flex-col lg:items-start lg:justify-between lg:p-4 ${nede ? 'bg-gul' : 'bg-[#fff8e3]'}`}
                                    >
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blekk text-base text-white">
                                            {i + 1}
                                        </span>
                                        {b.tekst}
                                    </motion.button>
                                ) : (
                                    <div className="flex min-h-14 items-center justify-center rounded-xl border-2 border-dashed border-white/40 text-xl font-bold text-white/60 lg:h-full">
                                        {i + 1}
                                    </div>
                                )}
                            </li>
                        );
                    })}
                    <li
                        className={`flex flex-col items-center ${igjen.length ? 'max-lg:hidden' : ''}`}
                        aria-label="Republikken"
                    >
                        <motion.svg
                            viewBox="0 0 100 190"
                            className="h-24 lg:h-48"
                            aria-hidden="true"
                            animate={{ rotate: helt ? 78 : 0 }}
                            style={{ transformOrigin: '85% 100%' }}
                            transition={{ type: 'spring', stiffness: 60, damping: 9 }}
                        >
                            <path d="M8 46 L50 12 L92 46Z" fill="#f3e8cf" />
                            <rect x="6" y="46" width="88" height="14" fill="#dccca6" />
                            {[14, 42, 70].map((x) => (
                                <rect key={x} x={x} y="60" width="16" height="108" fill="#fffaf0" />
                            ))}
                            <rect x="6" y="168" width="88" height="10" fill="#dccca6" />
                            <rect x="0" y="178" width="100" height="12" fill="#c5b387" />
                        </motion.svg>
                        <span className="font-extrabold lg:sr-only">Republikken</span>
                    </li>
                </ol>
                {igjen.length > 0 ? (
                    <div className="grid gap-2 lg:grid-cols-5">
                        {igjen.map((b) => (
                            <motion.button
                                key={b.id}
                                layoutId={b.id}
                                type="button"
                                onClick={() => {
                                    lyd.play('pick');
                                    setHint(null);
                                    setRekke([...rekke, b]);
                                }}
                                className="focus-ring min-h-14 rounded-xl bg-white px-4 py-2 text-left text-lg leading-tight font-bold text-blekk hover:bg-gul"
                            >
                                {b.tekst}
                            </motion.button>
                        ))}
                    </div>
                ) : (
                    falt === null && (
                        <button
                            type="button"
                            autoFocus
                            onClick={() => setFalt(0)}
                            className="pressable focus-ring inline-flex min-h-14 items-center gap-2 self-start rounded-full bg-gul px-8 text-lg font-extrabold text-blekk"
                        >
                            <Hand className="h-5 w-5" strokeWidth={3} /> Dytt den første
                        </button>
                    )
                )}
            </div>
        </Labramme>
    );
}

function Motstand({
    mistenkt,
    spor,
    onFerdig,
}: {
    mistenkt: Mistenkt;
    spor: Spor[];
    onFerdig: (bevis: Spor) => void;
}) {
    const lyd = useStepSounds();
    const [brukt, setBrukt] = useState<Spor[]>([]);
    const siste = brukt[brukt.length - 1];
    const svar = siste && mistenkt.svar[siste.id];
    return (
        <Scene bilde={mistenkt.bilde} utsnitt="50% 20%">
            <div className="relative max-w-2xl rounded-flate rounded-bl-md bg-white p-5 text-blekk">
                <p className="text-under font-bold text-dempet">Motstanderen din sier</p>
                <p className="text-xl leading-snug font-bold sm:text-2xl">{mistenkt.motstander}</p>
            </div>
            {!svar?.treff && (
                <>
                    <p className="text-lg font-bold">Hvilket spor svarer du med?</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                        {spor.map((s) => (
                            <Sporkort
                                key={s.id}
                                spor={s}
                                brukt={brukt.includes(s)}
                                onClick={() => {
                                    lyd.play(mistenkt.svar[s.id].treff ? 'correct' : 'incorrect');
                                    setBrukt([...brukt, s]);
                                }}
                            />
                        ))}
                    </div>
                </>
            )}
            {svar && (
                <Svar tekst={svar.tekst} bra={svar.treff}>
                    {svar.treff && <Videre onClick={() => onFerdig(siste)} />}
                </Svar>
            )}
        </Scene>
    );
}

function Lever({
    sak,
    skyldig,
    bevis,
    onFerdig,
}: {
    sak: Sak;
    skyldig: Mistenkt;
    bevis: Spor;
    onFerdig: () => void;
}) {
    const lyd = useStepSounds();
    const [maate, setMaate] = useState<'si' | 'skriv' | null>(null);
    const [tekst, setTekst] = useState('');
    const [kopiert, setKopiert] = useState<'ja' | 'nei' | null>(null);
    const [levert, setLevert] = useState(false);
    const navn = skyldig.navn === 'Cæsar' ? 'Cæsar' : skyldig.navn.toLowerCase();
    const hjelp = [
        `Jeg mener at ${navn} har mest skyld, fordi ...`,
        `Det ser vi på «${bevis.navn}», for ...`,
        'Noen vil si at ..., men ...',
    ];

    if (levert)
        return (
            <Scene bilde={sak.dommen.bilde} dempet>
                <div className="my-auto flex flex-col gap-6">
                    <h2 className="text-[clamp(2rem,1.4rem+3vw,3.6rem)] leading-none font-extrabold">
                        Saken er løst
                    </h2>
                    <Stor>
                        Du har forklart hvorfor en hel republikk falt. Nå vet du nok til å lese
                        artiklene som en ekspert.
                    </Stor>
                    <div className="grid gap-2 sm:grid-cols-3">
                        {sak.artikler.map((a) => (
                            <a
                                key={a.url}
                                href={lenke(a.url)}
                                target="_blank"
                                rel="noreferrer"
                                className="focus-ring flex min-h-14 items-center gap-3 rounded-bilde bg-white/15 px-4 py-3 text-lg leading-tight font-bold text-white no-underline hover:bg-white/25"
                            >
                                <BookOpen className="h-5 w-5 shrink-0" /> {a.tittel}
                            </a>
                        ))}
                    </div>
                    <Videre onClick={onFerdig}>Tilbake til kartet</Videre>
                </div>
            </Scene>
        );

    return (
        <Labramme
            oppgave="Nå gir du dommen med dine egne ord."
            bunn={
                maate && (
                    <div className="flex flex-wrap items-center gap-3">
                        <Videre
                            disabled={maate === 'skriv' && tekst.trim().length < 20}
                            onClick={() => {
                                lyd.play('complete');
                                setLevert(true);
                            }}
                        >
                            {maate === 'si' ? 'Jeg har sagt det' : 'Ferdig'}
                        </Videre>
                        {maate === 'skriv' && tekst.trim().length >= 20 && (
                            <button
                                type="button"
                                onClick={() =>
                                    navigator.clipboard
                                        .writeText(tekst)
                                        .then(() => setKopiert('ja'))
                                        .catch(() => setKopiert('nei'))
                                }
                                className="focus-ring inline-flex min-h-14 items-center gap-2 rounded-full bg-white/15 px-6 font-bold"
                            >
                                {kopiert === 'ja' ? (
                                    <Check className="h-5 w-5" />
                                ) : (
                                    <Copy className="h-5 w-5" />
                                )}
                                {kopiert === 'ja'
                                    ? 'Kopiert'
                                    : kopiert === 'nei'
                                      ? 'Merk teksten og kopier selv'
                                      : 'Kopier teksten'}
                            </button>
                        )}
                    </div>
                )
            }
        >
            <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
                <div className="flex flex-col gap-3 rounded-flate bg-[#fff8e3] p-5 text-blekk">
                    <p className="font-extrabold">Tre setninger er nok. Begynn slik:</p>
                    <ol className="flex flex-col gap-3">
                        {hjelp.map((h, i) => (
                            <li key={h} className="flex gap-3 text-lg leading-snug font-semibold">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gul font-extrabold">
                                    {i + 1}
                                </span>
                                <span className="pt-0.5">{h}</span>
                            </li>
                        ))}
                    </ol>
                </div>
                <div className="flex flex-col justify-center gap-3">
                    {maate === 'skriv' ? (
                        <textarea
                            id="dommen"
                            aria-label="Dommen din"
                            value={tekst}
                            onChange={(e) => {
                                setTekst(e.target.value);
                                setKopiert(null);
                            }}
                            placeholder="Skriv dommen din her"
                            className="focus-ring min-h-56 w-full flex-1 resize-none rounded-flate bg-white p-5 text-lg leading-relaxed text-blekk placeholder:text-dempet"
                        />
                    ) : maate === 'si' ? (
                        <p className="text-xl leading-snug font-bold sm:text-2xl">
                            Snu deg til den som sitter ved siden av deg. Si de tre setningene høyt.
                            Så bytter dere.
                        </p>
                    ) : (
                        <>
                            {(
                                [
                                    [
                                        'si',
                                        Mic,
                                        'Si det høyt',
                                        'til den som sitter ved siden av deg',
                                    ],
                                    ['skriv', PenLine, 'Skriv det', 'og lever til læreren'],
                                ] as const
                            ).map(([id, Ikon, navnet, under]) => (
                                <button
                                    key={id}
                                    type="button"
                                    onClick={() => {
                                        lyd.play('select');
                                        setMaate(id);
                                    }}
                                    className="pressable focus-ring flex items-center gap-4 rounded-flate bg-white p-5 text-left text-blekk hover:bg-gul"
                                >
                                    <Ikon className="h-8 w-8 shrink-0" />
                                    <span>
                                        <span className="block text-2xl font-extrabold">
                                            {navnet}
                                        </span>
                                        <span className="block text-dempet">{under}</span>
                                    </span>
                                </button>
                            ))}
                        </>
                    )}
                    {maate && (
                        <button
                            type="button"
                            onClick={() => setMaate(maate === 'si' ? 'skriv' : 'si')}
                            className="focus-ring min-h-11 self-start rounded font-bold text-himmel underline underline-offset-4"
                        >
                            {maate === 'si'
                                ? 'Jeg vil heller skrive'
                                : 'Jeg vil heller si det høyt'}
                        </button>
                    )}
                </div>
            </div>
        </Labramme>
    );
}
