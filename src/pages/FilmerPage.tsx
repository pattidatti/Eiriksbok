import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Eye, House, Search, X } from 'lucide-react';
import { setteFilmer } from '../features/film/filmIndex';
import { Avatar, Filmkort } from '../features/film/Filmkort';
import { finnKanal, KANALER, kanalLenke, type Kanal } from '../features/film/kanaler';
import { Serieplan } from '../features/film/Serieplan';
import { nyestForst, useFilmer, type Film } from '../features/film/useFilmer';
import { getSubjectColor } from '../utils/subjectColors';

// Filmer (/oving/filmer): forsida viser de nye videoene først, så youtuber-kanalene, så arkivet
// fag for fag. Velger eleven kanal, fag eller emne, eller søker, vises ett rutenett. Alle valg
// står i adressen, så en lærer kan dele en lenke til «alle KRLE-filmene» eller til en kanal.

type Sortering = 'rekkefolge' | 'nyeste' | 'kortest' | 'alfabetisk';

const FAG_REKKEFOLGE = ['historie', 'norsk', 'krle', 'samfunnskunnskap', 'musikk'];
const RUTENETT = 'grid gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4';
/** Så mange kort vises av gangen, så siden ikke laster over hundre bilder på én gang. */
const PULJE = 24;

export function FilmerPage() {
    const { filmer, isLoading } = useFilmer();
    const [sett] = useState(setteFilmer);
    const [params, setParams] = useSearchParams();

    const kanal = finnKanal(params.get('kanal') ?? '');
    const fag = params.get('fag') ?? '';
    const emne = params.get('emne') ?? '';
    const sok = params.get('sok') ?? '';
    // En serie skal ses i rekkefølge, så der kommer episode 1 først.
    const standard: Sortering = kanal?.serie ? 'rekkefolge' : 'nyeste';
    const sortering = (params.get('sorter') as Sortering) || standard;
    const ikkeSett = params.get('vis') === 'ikke-sett';
    const forside = !(kanal || fag || emne || sok || ikkeSett || sortering !== 'nyeste');

    const oppdater = (endring: Record<string, string>) => {
        const neste = new URLSearchParams(params);
        for (const [k, v] of Object.entries(endring)) {
            if (v) neste.set(k, v);
            else neste.delete(k);
        }
        setParams(neste, { replace: true });
    };

    // En youtuber vises i menyen først når kanalen har en video.
    const kanaler = useMemo(
        () => KANALER.filter((k) => filmer.some((f) => f.kanal.id === k.id)),
        [filmer]
    );
    const fagene = useMemo(
        () => FAG_REKKEFOLGE.filter((id) => filmer.some((f) => f.fag === id)),
        [filmer]
    );
    const emner = useMemo(() => {
        const m = new Map<string, { tittel: string; antall: number }>();
        for (const f of filmer) {
            if ((fag && f.fag !== fag) || (kanal && f.kanal.id !== kanal.id)) continue;
            const e = m.get(f.emneId) ?? { tittel: f.emne, antall: 0 };
            e.antall++;
            m.set(f.emneId, e);
        }
        return [...m.entries()].sort((a, b) => a[1].tittel.localeCompare(b[1].tittel, 'nb'));
    }, [filmer, fag, kanal]);

    const synlige = useMemo(() => {
        const q = sok.trim().toLowerCase();
        return filmer
            .filter(
                (f) =>
                    (!kanal || f.kanal.id === kanal.id) &&
                    (!fag || f.fag === fag) &&
                    (!emne || f.emneId === emne) &&
                    (!ikkeSett || !sett.has(f.sti)) &&
                    (!q ||
                        `${f.tittel} ${f.emne} ${f.kanal.navn} ${f.avsender ?? ''} ${f.beskrivelse ?? ''}`
                            .toLowerCase()
                            .includes(q))
            )
            .sort((a, b) => {
                if (sortering === 'kortest')
                    return (a.varighet ?? Infinity) - (b.varighet ?? Infinity);
                if (sortering === 'rekkefolge') return (a.episode ?? 0) - (b.episode ?? 0);
                if (sortering === 'alfabetisk') return a.tittel.localeCompare(b.tittel, 'nb');
                return nyestForst(a, b);
            });
    }, [filmer, kanal, fag, emne, sok, sortering, ikkeSett, sett]);

    const menyvalg = [
        {
            id: 'hjem',
            navn: 'Hjem',
            ikon: <House className="h-5 w-5" />,
            aktiv: forside,
            velg: () => setParams({}, { replace: true }),
        },
        {
            id: 'ikke-sett',
            navn: 'Ikke sett ennå',
            ikon: <Eye className="h-5 w-5" />,
            aktiv: ikkeSett,
            velg: () => oppdater({ vis: ikkeSett ? '' : 'ikke-sett' }),
        },
    ];
    const kanalvalg = kanaler.map((k) => ({
        id: k.id,
        navn: k.navn,
        ikon: <Avatar kanal={k} className="h-7 w-7" />,
        aktiv: kanal?.id === k.id,
        velg: () => setParams({ kanal: k.id }),
    }));
    const fagvalg = fagene.map((id) => ({
        id,
        navn: getSubjectColor(id).label,
        ikon: (
            <span className="flex w-5 justify-center">
                <span className={`h-3 w-3 rounded-full ${getSubjectColor(id).dot}`} />
            </span>
        ),
        aktiv: fag === id,
        velg: () => oppdater({ fag: fag === id ? '' : id, emne: '' }),
    }));

    return (
        <div className="min-h-screen pb-16">
            <div className="mx-auto max-w-[1700px] pt-5">
                <header className="mb-5 flex flex-col gap-4 md:flex-row md:items-center">
                    <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 lg:w-56">
                        Filmer
                    </h1>
                    <label className="relative w-full max-w-2xl md:mx-auto">
                        <span className="sr-only">Søk i filmene</span>
                        <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400" />
                        <input
                            type="search"
                            value={sok}
                            onChange={(e) => oppdater({ sok: e.target.value })}
                            placeholder="Søk etter film, emne eller kanal"
                            className="w-full rounded-full border border-slate-300 bg-white py-3 pr-4 pl-12 text-base text-slate-900 placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                        />
                    </label>
                </header>

                <div className="lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-8">
                    <nav
                        aria-label="Kanaler og fag"
                        className="mb-6 flex gap-2 overflow-x-auto pb-2 lg:sticky lg:top-20 lg:mb-0 lg:block lg:self-start lg:overflow-visible lg:pb-0"
                    >
                        <Menygruppe valg={menyvalg} />
                        <Menygruppe tittel="Kanaler" valg={kanalvalg} />
                        <Menygruppe tittel="Fag" valg={fagvalg} />
                    </nav>

                    <main className="min-w-0">
                        {kanal && (
                            <Kanaltopp
                                kanal={kanal}
                                antall={filmer.filter((f) => f.kanal.id === kanal.id).length}
                            />
                        )}
                        {isLoading ? (
                            <div className={RUTENETT}>
                                {Array.from({ length: 8 }, (_, i) => (
                                    <div
                                        key={i}
                                        className="aspect-video animate-pulse rounded-xl bg-slate-200/70"
                                    />
                                ))}
                            </div>
                        ) : forside ? (
                            <Forside
                                filmer={filmer}
                                sett={sett}
                                kanaler={kanaler}
                                fagene={fagene}
                            />
                        ) : (
                            <>
                                <div className="mb-5 flex flex-wrap items-center gap-3">
                                    <p className="mr-auto text-lg font-bold text-slate-900">
                                        {synlige.length} {synlige.length === 1 ? 'film' : 'filmer'}
                                    </p>
                                    {emner.length > 1 && (
                                        <select
                                            value={emne}
                                            onChange={(e) => oppdater({ emne: e.target.value })}
                                            aria-label="Emne"
                                            className="max-w-56 min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700"
                                        >
                                            <option value="">Alle emner</option>
                                            {emner.map(([id, e]) => (
                                                <option key={id} value={id}>
                                                    {e.tittel} ({e.antall})
                                                </option>
                                            ))}
                                        </select>
                                    )}
                                    <select
                                        value={sortering}
                                        onChange={(e) =>
                                            oppdater({
                                                sorter:
                                                    e.target.value === standard
                                                        ? ''
                                                        : e.target.value,
                                            })
                                        }
                                        aria-label="Sorter"
                                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700"
                                    >
                                        {kanal?.serie && (
                                            <option value="rekkefolge">I rekkefølge</option>
                                        )}
                                        <option value="nyeste">Nyeste først</option>
                                        <option value="kortest">Kortest først</option>
                                        <option value="alfabetisk">A-Å</option>
                                    </select>
                                    <button
                                        type="button"
                                        onClick={() => setParams({}, { replace: true })}
                                        className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-slate-900"
                                    >
                                        <X className="h-4 w-4" /> Nullstill
                                    </button>
                                </div>
                                {synlige.length > 0 ? (
                                    <Rutenett
                                        key={params.toString()}
                                        filmer={synlige}
                                        sett={sett}
                                    />
                                ) : (
                                    <p className="rounded-xl border border-dashed border-slate-300 px-6 py-14 text-center text-lg font-semibold text-slate-700">
                                        {kanal && !kanaler.includes(kanal)
                                            ? 'Den første videoen er ikke klar ennå.'
                                            : kanal?.serie && sok
                                              ? 'Ingen ferdige filmer passer med søket. Se om den er planlagt under.'
                                              : 'Ingen filmer passer med det du har valgt.'}
                                    </p>
                                )}
                                {kanal?.serie && <Serieplan kanal={kanal} sok={sok} />}
                            </>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
}

interface Valg {
    id: string;
    navn: string;
    ikon: React.ReactNode;
    aktiv: boolean;
    velg: () => void;
}

/** En gruppe i menyen til venstre. På smale skjermer blir valgene til knapper på én linje. */
function Menygruppe({ tittel, valg }: { tittel?: string; valg: Valg[] }) {
    if (valg.length === 0) return null;
    return (
        <div className="contents lg:mb-5 lg:block">
            {tittel && (
                <h2 className="mb-1 hidden px-3 text-sm font-bold text-slate-500 lg:block">
                    {tittel}
                </h2>
            )}
            {valg.map((v) => (
                <button
                    key={v.id}
                    type="button"
                    onClick={v.velg}
                    aria-pressed={v.aktiv}
                    className={`flex shrink-0 items-center gap-3 rounded-full px-3 py-2 text-left text-sm font-semibold whitespace-nowrap transition-colors lg:w-full lg:rounded-xl lg:text-[15px] ${
                        v.aktiv
                            ? 'bg-slate-900 text-white'
                            : 'text-slate-700 max-lg:bg-white max-lg:ring-1 max-lg:ring-slate-200 hover:bg-slate-200/70'
                    }`}
                >
                    {v.ikon}
                    {v.navn}
                </button>
            ))}
        </div>
    );
}

function Kanaltopp({ kanal, antall }: { kanal: Kanal; antall: number }) {
    return (
        <section aria-label={kanal.navn} className="mb-8">
            <div
                className={`h-32 overflow-hidden rounded-2xl sm:h-44 lg:h-56 ${kanal.banner ? 'bg-slate-200' : kanal.farge}`}
            >
                {kanal.banner && (
                    <img src={kanal.banner} alt="" className="h-full w-full object-cover" />
                )}
            </div>
            <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
                <Avatar kanal={kanal} className="h-24 w-24 sm:h-32 sm:w-32" />
                <div className="min-w-0">
                    <h2 className="text-3xl font-extrabold text-slate-900">{kanal.navn}</h2>
                    <p className="mt-1 font-semibold text-slate-600">
                        {kanal.slagord}
                        {antall > 0 && ` · ${antall} ${antall === 1 ? 'film' : 'filmer'}`}
                    </p>
                    <p className="mt-2 max-w-2xl leading-relaxed text-slate-600">{kanal.om}</p>
                </div>
            </div>
        </section>
    );
}

function Rutenett({ filmer, sett }: { filmer: Film[]; sett: Set<string> }) {
    const [antall, setAntall] = useState(PULJE);
    return (
        <>
            <div className={RUTENETT}>
                {filmer.slice(0, antall).map((f) => (
                    <Filmkort key={f.sti} film={f} sett={sett.has(f.sti)} />
                ))}
            </div>
            {filmer.length > antall && (
                <button
                    type="button"
                    onClick={() => setAntall((n) => n + PULJE)}
                    className="mx-auto mt-10 block rounded-full bg-slate-900 px-6 py-3 font-bold text-white hover:bg-slate-700"
                >
                    Vis flere
                </button>
            )}
        </>
    );
}

function Forside({
    filmer,
    sett,
    kanaler,
    fagene,
}: {
    filmer: Film[];
    sett: Set<string>;
    kanaler: Kanal[];
    fagene: string[];
}) {
    // Youtuberne har egne hyller, men de nyeste videoene deres er også med øverst.
    const nye = filmer.filter((f) => f.ny);
    const resten = nye.slice(2, 10);
    return (
        <div className="space-y-12">
            {nye.length > 0 && (
                <section aria-labelledby="nye-filmer">
                    <h2 id="nye-filmer" className="mb-4 text-2xl font-extrabold text-slate-900">
                        Nye filmer
                    </h2>
                    <div className="grid gap-6 md:grid-cols-2">
                        {nye.slice(0, 2).map((f) => (
                            <Filmkort key={f.sti} film={f} sett={sett.has(f.sti)} stor />
                        ))}
                    </div>
                    {resten.length > 0 && (
                        <div className={`mt-8 ${RUTENETT}`}>
                            {resten.map((f) => (
                                <Filmkort key={f.sti} film={f} sett={sett.has(f.sti)} />
                            ))}
                        </div>
                    )}
                </section>
            )}
            {kanaler
                .filter((k) => k.serie || k.vert || k.id === 'klipp')
                .map((k) => (
                    <Hylle
                        key={k.id}
                        tittel={k.navn}
                        ikon={<Avatar kanal={k} className="h-10 w-10" />}
                        lenke={kanalLenke(k.id)}
                        filmer={filmer.filter((f) => f.kanal.id === k.id)}
                        sett={sett}
                    />
                ))}
            {fagene.map((id) => (
                <Hylle
                    key={id}
                    tittel={getSubjectColor(id).label}
                    ikon={<span className={`h-4 w-4 rounded-full ${getSubjectColor(id).dot}`} />}
                    lenke={`/oving/filmer?fag=${id}`}
                    filmer={filmer.filter((f) => f.fag === id && !f.ny)}
                    sett={sett}
                />
            ))}
        </div>
    );
}

/** En rad som rulles sidelengs. */
function Hylle({
    tittel,
    ikon,
    lenke,
    filmer,
    sett,
}: {
    tittel: string;
    ikon: React.ReactNode;
    lenke: string;
    filmer: Film[];
    sett: Set<string>;
}) {
    if (filmer.length === 0) return null;
    return (
        <section aria-label={tittel}>
            <div className="mb-4 flex items-center gap-3">
                {ikon}
                <h2 className="min-w-0 text-xl font-extrabold break-words sm:text-2xl text-slate-900">
                    {tittel}
                </h2>
                <Link
                    to={lenke}
                    className="ml-auto inline-flex shrink-0 items-center gap-1 text-sm font-bold text-indigo-700 hover:underline"
                >
                    Se alle <ArrowRight className="h-4 w-4" />
                </Link>
            </div>
            <div className="flex snap-x gap-5 overflow-x-auto pb-3">
                {filmer.slice(0, 10).map((f) => (
                    <div key={f.sti} className="w-72 shrink-0 snap-start">
                        <Filmkort film={f} sett={sett.has(f.sti)} />
                    </div>
                ))}
            </div>
        </section>
    );
}

export default FilmerPage;
