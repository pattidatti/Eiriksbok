// Kureren: menyen, kurerskolen og de tre nettene. Trenger verken ruter eller toppmeny, så den kan
// også pakkes som en egen side.

import { useCallback, useState } from 'react';
import { Gruppetavle } from './Gruppetavle';
import type { Strek } from './gruppa';
import { finnSted, STEDER, type StedId } from './kart';
import { Kort } from './Kort';
import { lagreKlart, lagreStil, lesKlart, lesStil } from './lagring';
import { settLyd } from './lyd';
import { ANTALL_NETTER, kjennerDeg, nattbrett, roptAv, type Nett } from './netter';
import type { Brett, Natt } from './sim';
import { SKOLEN } from './skolen';
import { Spill } from './Spill';
import { klikk } from './trykk';
import { STILER, type Stil } from './stiler';
import { Stilgalleri } from './Stilgalleri';

interface Props {
    onUt?: () => void;
}

interface Okt {
    /** Nummer i skolen. Etter den siste kommer de tre nettene. */
    nr: number;
    runde: number;
    nett: Nett;
    brett?: Brett;
    tatt: number;
}

type Resultat = { type: 'fanget'; grunn: string } | { type: 'klart'; til?: StedId };

const NETTENE = SKOLEN.length;

function Nettet({ nett }: { nett: Nett }) {
    const kjenner = kjennerDeg(nett);
    return (
        <div className="flex flex-wrap items-center justify-center gap-2 text-base">
            {STEDER.filter((s) => s.slag === 'menneske').map((s) => {
                const vet = kjenner.includes(s);
                return (
                    <span
                        key={s.id}
                        className={`rounded-full border-2 px-3 py-1 font-bold ${
                            vet ? 'border-orange-500 text-orange-700' : 'border-linje text-dempet'
                        }`}
                    >
                        {s.navn} {vet ? 'vet hvem du er' : 'vet ingenting'}
                    </span>
                );
            })}
        </div>
    );
}

export function Kureren({ onUt }: Props) {
    const [stil, setStil] = useState(() => STILER.find((s) => s.id === lesStil()) ?? null);
    const [galleri, setGalleri] = useState(!stil);
    const byttStil = (ny: Stil) => {
        setStil(ny);
        lagreStil(ny.id);
        setGalleri(false);
    };
    const [klart, setKlart] = useState(lesKlart);
    const [okt, setOkt] = useState<Okt | null>(null);
    const [resultat, setResultat] = useState<Resultat | null>(null);
    const [streker, setStreker] = useState<Strek[]>([]);
    const [lyd, setLyd] = useState(true);

    const aapne = useCallback((nr: number, nett: Nett = { levert: [] }, tatt = 0) => {
        setResultat(null);
        setStreker([]);
        setOkt((o) => ({
            nr,
            runde: (o?.runde ?? 0) + 1,
            nett,
            tatt,
            brett: nr < NETTENE ? SKOLEN[nr].brett : nattbrett(nett),
        }));
    }, []);

    const bestaatt = (id: string) => {
        if (klart.includes(id)) return;
        const ny = [...klart, id];
        setKlart(ny);
        lagreKlart(ny);
    };

    const slutt = (n: Natt, grunn: string) => {
        if (!okt) return;
        if (n.slutt === 'fanget') return setResultat({ type: 'fanget', grunn });
        const leksjon = SKOLEN[okt.nr];
        if (leksjon) bestaatt(leksjon.id);
        else if (okt.nett.levert.length === ANTALL_NETTER - 1) bestaatt('netter');
        setResultat({
            type: 'klart',
            til: leksjon ? undefined : (n.brukt.at(-1) as StedId),
        });
    };

    const ramme =
        'absolute inset-0 touch-manipulation select-none overflow-hidden bg-[#1d2433] text-white';

    if (!stil || galleri)
        return (
            <div className={`${ramme} overflow-y-auto`}>
                <Stilgalleri naa={stil} onVelg={byttStil} />
            </div>
        );

    if (!okt) {
        const brikker = [
            ...SKOLEN.map((l) => ({ id: l.id, navn: l.navn })),
            { id: 'netter', navn: 'Tre netter' },
        ];
        const neste = Math.max(
            0,
            brikker.findIndex((b) => !klart.includes(b.id))
        );
        return (
            <div className={`${ramme} overflow-y-auto`}>
                <div className="mx-auto flex min-h-full max-w-2xl flex-col justify-center gap-5 p-5">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <h1 className="text-4xl font-extrabold">Kureren</h1>
                            <p className="mt-1 text-lg text-white/80">
                                Norge, 1943. Få nyhetene fram uten å bli tatt.
                            </p>
                        </div>
                        <div className="flex shrink-0 gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    settLyd(!lyd);
                                    setLyd(!lyd);
                                }}
                                className="min-h-11 rounded-full bg-white/10 px-4 font-bold"
                            >
                                Lyd {lyd ? 'på' : 'av'}
                            </button>
                            {onUt && (
                                <button
                                    type="button"
                                    onClick={onUt}
                                    className="min-h-11 rounded-full bg-white/10 px-4 font-bold"
                                >
                                    Ut
                                </button>
                            )}
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={klikk(() => setGalleri(true))}
                        className="min-h-12 rounded-full bg-white/10 px-6 font-bold"
                    >
                        Stil: {stil.navn}. Se alle {STILER.length}
                    </button>
                    <button
                        type="button"
                        onClick={klikk(() => aapne(neste))}
                        className="min-h-14 rounded-full bg-aksent px-8 text-xl font-bold"
                    >
                        Spill: {brikker[neste].navn}
                    </button>
                    <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {brikker.map((b, i) => (
                            <li key={b.id}>
                                <button
                                    type="button"
                                    onClick={klikk(() => aapne(i))}
                                    className={`flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left font-bold ${
                                        i === neste
                                            ? 'bg-white/20 ring-2 ring-white'
                                            : 'bg-white/10'
                                    }`}
                                >
                                    <span
                                        className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm ${
                                            klart.includes(b.id)
                                                ? 'bg-[#7fd6c2] text-black'
                                                : 'bg-black/40'
                                        }`}
                                    >
                                        {klart.includes(b.id) ? '✓' : i + 1}
                                    </span>
                                    {b.navn}
                                </button>
                            </li>
                        ))}
                    </ol>
                </div>
            </div>
        );
    }

    const leksjon = SKOLEN[okt.nr];
    const meny = () => setOkt(null);
    const igjen = () => aapne(okt.nr, okt.nett, okt.tatt + 1);
    const til = resultat?.type === 'klart' && resultat.til ? finnSted(resultat.til) : null;
    const etter: Nett = til ? { levert: [...okt.nett.levert, til.id] } : okt.nett;
    const ropt = roptAv(etter);
    const kjenner = kjennerDeg(etter);
    const sisteNatt = etter.levert.length === ANTALL_NETTER;

    return (
        <div className={ramme}>
            {leksjon?.gruppe ? (
                <Gruppetavle
                    key={okt.runde}
                    brett={leksjon.gruppe}
                    streker={streker}
                    setStreker={setStreker}
                    onMeny={meny}
                    onKlart={() => {
                        bestaatt(leksjon.id);
                        setResultat({ type: 'klart' });
                    }}
                />
            ) : (
                <Spill
                    key={okt.runde}
                    brett={okt.brett!}
                    vis={leksjon?.vis}
                    vent={okt.nr === 0 && okt.tatt === 0}
                    stil={stil}
                    onStil={() => byttStil(STILER[(STILER.indexOf(stil) + 1) % STILER.length])}
                    navn={leksjon?.navn ?? `Natt ${okt.nett.levert.length + 1}`}
                    onMeny={meny}
                    onSlutt={slutt}
                />
            )}
            {resultat?.type === 'fanget' && (
                <Kort tittel="Du ble tatt" knapp="Prøv igjen" onKnapp={igjen}>
                    <p>{resultat.grunn}</p>
                    {leksjon ? (
                        <p className="text-dempet">{leksjon.hint}</p>
                    ) : (
                        <Nettet nett={etter} />
                    )}
                </Kort>
            )}
            {resultat?.type === 'klart' && leksjon && (
                <Kort
                    tittel="Klart!"
                    knapp={
                        okt.nr + 1 < NETTENE ? `Neste: ${SKOLEN[okt.nr + 1].navn}` : 'Tre netter'
                    }
                    onKnapp={() => aapne(okt.nr + 1)}
                >
                    <p className="font-bold">{leksjon.laert}</p>
                    <p className="rounded-xl bg-band p-3 text-base">{leksjon.fakta}</p>
                </Kort>
            )}
            {til && !sisteNatt && (
                <Kort
                    tittel="Avisene er levert"
                    knapp={`Natt ${etter.levert.length + 1}`}
                    onKnapp={() => aapne(NETTENE, etter, okt.tatt)}
                >
                    <p>
                        {til.slag === 'menneske'
                            ? `${til.navn} åpnet døra og så ansiktet ditt.`
                            : 'Avisene ligger gjemt. Ingen så hvem som la dem der.'}
                    </p>
                    <Nettet nett={etter} />
                    <p>
                        {ropt
                            ? `Neste dag blir ${ropt.navn} tatt og avhørt. Nå leter vaktene ved huset ditt, og der du var i natt.`
                            : etter.levert.length === 2
                              ? 'Neste dag blir en i gruppa tatt og avhørt. Han vet ikke hvem du er, så huset ditt er trygt. Men de vokter stedet du var i natt.'
                              : `Noen har sett at det skjer noe her. I morgen går det en vakt ved ${
                                    til.slag === 'menneske'
                                        ? `døra til ${til.navn}`
                                        : 'gjemmestedet'
                                }.`}
                    </p>
                </Kort>
            )}
            {til && sisteNatt && (
                <Kort
                    tittel="Tre netter, og avisene kom fram"
                    knapp="Spill igjen"
                    onKnapp={() => aapne(NETTENE)}
                    andre={{ tekst: 'Meny', onKlikk: meny }}
                >
                    <Nettet nett={etter} />
                    <p>
                        {kjenner.length === 0
                            ? 'Ingen kan røpe deg, for ingen vet hvem du er. Slik prøvde ekte motstandsgrupper å jobbe.'
                            : `${kjenner.map((s) => s.navn).join(' og ')} kan røpe deg i et avhør. Greier du det uten at noen ser deg?`}
                    </p>
                    <p className="rounded-xl bg-band p-3 text-base">
                        Mellom 3000 og 4000 mennesker ble arrestert for arbeid med hemmelige aviser.
                        Mange av dem døde.
                    </p>
                </Kort>
            )}
        </div>
    );
}
