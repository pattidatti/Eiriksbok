import { type ReactNode, useEffect, useRef, useState } from 'react';
import {
    Anchor,
    Check,
    ChevronLeft,
    Crown,
    Feather,
    Hammer,
    ScrollText,
    Skull,
    Split,
    Swords,
    Wind,
    X,
} from 'lucide-react';
import { erSmal, erStaaende, HOVED } from '../klasser';
import { Vareikon } from '../Vareikon';
import type { Kampskip, SjoHud } from './hud';
import { malOrdre, type Sjofolk, tegnKrigsskip } from './kampTegn';
import type { Ordre } from './sjoslag';
import type { Skipstype } from './tilstand';
import { Bilde } from './VerdenUi';
import type { VerdenScene } from './verdenScene';

// Alt eleven ser om kampskipene: panelet «Til sjøs», kortet for en flåte, verftet og knappene i et sjøslag.

const FOKUS =
    'focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#2a2833]';
const KNAPP = `rounded-xl border-2 border-[#8a6535] px-3 py-1.5 text-left ${FOKUS}`;
type Hent = () => VerdenScene | null;

/** Et kampskip sett fra siden. */
function Skip({ type, hvem, str }: { type: Skipstype; hvem: Sjofolk; str: number }) {
    const ref = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const l = ref.current;
        const c = l?.getContext('2d');
        if (!l || !c) return;
        const k = Math.min(2, window.devicePixelRatio || 1);
        l.width = l.height = str * k;
        const s = (str * k) / 124;
        c.setTransform(s, 0, 0, s, str * k * 0.5, str * k * 0.88);
        tegnKrigsskip(c, type, hvem, s);
    }, [type, hvem, str]);
    return (
        <canvas ref={ref} style={{ width: str, height: str }} className="shrink-0" aria-hidden />
    );
}
/** Merket for en ordre eller et knep. */
function Merke({
    slag,
    str,
    farge,
}: {
    slag: Parameters<typeof malOrdre>[1];
    str: number;
    farge: string;
}) {
    const ref = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const l = ref.current;
        const c = l?.getContext('2d');
        if (!l || !c) return;
        const k = Math.min(2, window.devicePixelRatio || 1);
        l.width = l.height = str * k;
        c.setTransform((str * k) / 27, 0, 0, (str * k) / 27, (str * k) / 2, (str * k) / 2);
        malOrdre(c, slag, farge);
    }, [slag, str, farge]);
    return (
        <canvas ref={ref} style={{ width: str, height: str }} className="shrink-0" aria-hidden />
    );
}
/** Skipene på rad, med en strek som viser hvor mange folk som er friske. */
function Skipsrad({ skip, hvem, str = 40 }: { skip: Kampskip[]; hvem: Sjofolk; str?: number }) {
    return (
        <span className="flex flex-wrap gap-1">
            {skip.map((x) => (
                <span
                    key={x.id}
                    title={`${x.navn}${x.laant ? ' (lånt av byene)' : ''}: ${Math.round(x.hel * 100)} % av folkene er friske`}
                    className="flex flex-col items-center"
                >
                    <Skip type={x.type} hvem={hvem} str={str} />
                    <span className="h-1.5 w-8 overflow-hidden rounded-full bg-[#d3b983]">
                        <span
                            className={`block h-full ${x.hel < 0.4 ? 'bg-[#a01414]' : 'bg-[#1d7a45]'}`}
                            style={{ width: `${Math.round(x.hel * 100)}%` }}
                        />
                    </span>
                </span>
            ))}
        </span>
    );
}
const STYRKEORD: Record<string, [string, string]> = {
    '1': ['Du er sterkest', '#17653a'],
    '0': ['Omtrent like sterke', '#7a5410'],
    '-1': ['De er sterkest', '#a01414'],
};
const Styrkeord = ({ n }: { n: number }) => {
    const [tekst, farge] = STYRKEORD[`${n}`];
    return (
        <span className="text-sm font-extrabold" style={{ color: farge }}>
            {tekst}
        </span>
    );
};
function Lukk({ paa }: { paa: () => void }) {
    return (
        <button
            type="button"
            aria-label="Lukk"
            onClick={paa}
            className={`float-right -mr-1 -mt-1 flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#e6cf9f] ${FOKUS}`}
        >
            <X size={22} strokeWidth={2.6} aria-hidden />
        </button>
    );
}

/** Hvem som leder krigen. Merket flytter seg mot den som taper. */
function Krigsstrek({ n }: { n: number }) {
    return (
        <span
            className="relative block h-4 overflow-hidden rounded-full border-2 border-[#38220f]"
            role="img"
            aria-label={`Krigen: ${n > 0 ? 'du leder' : n < 0 ? 'kongen leder' : 'jevnt'}`}
        >
            <span className="absolute inset-0 bg-[#1f4f9a]" />
            <span
                className="absolute inset-y-0 left-0 bg-[#b3301e] transition-[width] duration-500"
                style={{ width: `${50 + n / 2}%` }}
            />
            <span className="absolute inset-y-0 left-1/2 w-0.5 bg-[#fffaf0]/80" />
        </span>
    );
}

/** Knappen på kartet. Den blir rød når noe haster. */
export function Sjoknapp({ s, scene, smal }: { s: SjoHud; scene: Hent; smal?: boolean }) {
    const haster = !!s.krig || s.trusler.some((t) => !t.paaVei);
    const n = s.flaater.reduce((a, f) => a + f.skip.length, 0);
    const Ikon = s.krig ? Swords : s.trusler.length ? Skull : Anchor;
    const under = s.krig
        ? 'Krig mot kongen'
        : s.trusler.length
          ? `Sjørøvere ved ${s.trusler[0].navn}`
          : `${n} kampskip`;
    if (smal)
        return (
            <button
                type="button"
                aria-expanded={s.aapen}
                aria-label={`Til sjøs. ${under}`}
                onClick={() => scene()?.sjopanel(!s.aapen)}
                className={`flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-bold ${FOKUS} ${s.aapen ? 'nv-valgt' : haster ? 'bg-[#a01414] text-white' : 'nv-papir'}`}
            >
                <Ikon size={18} aria-hidden />
                {s.krig ? 'Krig' : s.trusler.length ? 'Sjørøvere' : n}
            </button>
        );
    return (
        <button
            type="button"
            aria-expanded={s.aapen}
            onClick={() => scene()?.sjopanel(!s.aapen)}
            className={`flex w-[236px] items-center gap-3 rounded-2xl px-4 py-2 text-left hover:brightness-105 ${FOKUS} ${haster ? 'nv-papir !border-[#a01414]' : 'nv-papir'}`}
        >
            <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white ${haster ? 'bg-[#a01414]' : 'bg-[#2f5a68]'}`}
            >
                <Ikon size={20} aria-hidden />
            </span>
            <span className="min-w-0">
                <span className="block text-base font-extrabold leading-tight">Til sjøs</span>
                <span className="block truncate text-sm font-bold">{under}</span>
            </span>
        </button>
    );
}

/** Alt om havet på ett sted: krigen, sjørøverne, flåtene og skip å kjøpe. */
export function Sjopanel({
    s,
    mark,
    scene,
    klasse,
}: {
    s: SjoHud;
    mark: number;
    scene: Hent;
    klasse: string;
}) {
    const { krig } = s;
    // Å gi opp krever to trykk, så ingen gjør det ved et uhell
    const [giOpp, setGiOpp] = useState(false);
    return (
        <div className={`nv-papir rounded-2xl p-3 ${klasse}`} role="dialog" aria-label="Til sjøs">
            <Lukk paa={() => scene()?.sjopanel(false)} />
            <div className="nv-tittel text-2xl leading-tight">Til sjøs</div>
            {krig && (
                <section className="mt-1.5 rounded-xl bg-[#fffaf0]/80 px-3 py-2">
                    <div className="mb-1 flex justify-between text-sm font-extrabold">
                        <span className="text-[#a01414]">Du</span>
                        <span>Krigen om Øresund</span>
                        <span className="text-[#1f4f9a]">Kongen</span>
                    </div>
                    <Krigsstrek n={krig.stilling} />
                    <p className="mt-1 text-sm font-bold leading-snug">{krig.kongen}</p>
                    <Styrkeord n={krig.jevnt} />
                    <p className="mt-0.5 text-sm font-semibold leading-snug">
                        {krig.stengt
                            ? 'København er stengt. Det svekker kongen hver dag.'
                            : 'Vinn slag, hold Øresund eller steng København.'}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {!krig.brev && (
                            <button
                                type="button"
                                disabled={mark < krig.kaperpris}
                                title="Da kan flåtene dine ta kongens handelsskip"
                                onClick={() => scene()?.kaperbrev()}
                                className={`${KNAPP} !px-2 !py-1 text-sm font-extrabold ${mark < krig.kaperpris ? 'bg-[#dcc696]' : 'bg-[#fffaf0] hover:brightness-105'}`}
                            >
                                <ScrollText size={15} className="mr-1 inline" aria-hidden />
                                Kaperbrev {krig.kaperpris} mark
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() =>
                                krig.vilHaFred || giOpp ? scene()?.fred() : setGiOpp(true)
                            }
                            className={`${KNAPP} !px-2 !py-1 text-sm font-extrabold hover:brightness-105 ${giOpp && !krig.vilHaFred ? 'bg-[#a11d1d] text-white' : 'bg-[#fffaf0]'}`}
                        >
                            <Feather size={15} className="mr-1 inline" aria-hidden />
                            {krig.vilHaFred
                                ? 'Slutt fred'
                                : giOpp
                                  ? 'Ja, la kongen få toll'
                                  : 'Gi opp sundet'}
                        </button>
                    </div>
                </section>
            )}
            {s.sund && <p className="mt-1 text-sm font-bold leading-snug">{s.sund}</p>}
            {s.trusler.map((t) => (
                <section key={t.id} className="mt-1.5 rounded-xl bg-[#fffaf0]/80 px-3 py-2">
                    <div className="flex items-center gap-1.5 text-base font-extrabold leading-tight">
                        <Skull size={18} aria-hidden />
                        {t.skip} sjørøverskip
                    </div>
                    <div className="text-sm font-bold">De ligger ved {t.navn}</div>
                    {t.paaVei ? (
                        <div className="flex items-center gap-1 text-sm font-extrabold text-[#17653a]">
                            <Check size={16} strokeWidth={3} aria-hidden /> Flåten er på vei
                        </div>
                    ) : s.betalt ? (
                        <div className="text-sm font-bold">
                            De lar deg være i {s.betalt} s. Du har betalt dem.
                        </div>
                    ) : s.flaater.length ? (
                        <div className="mt-1 flex items-center justify-between gap-2">
                            <Styrkeord n={t.jevnt} />
                            <button
                                type="button"
                                onClick={() => scene()?.sendFlaate(t.id)}
                                className={`rounded-full bg-[#38220f] px-3 py-1 text-sm font-bold text-[#fffdf6] hover:bg-[#54361b] ${FOKUS}`}
                            >
                                Send flåten
                            </button>
                        </div>
                    ) : (
                        <div className="text-sm font-bold">Kjøp kampskip og jag dem bort.</div>
                    )}
                </section>
            ))}
            {s.flaater.length > 0 && (
                <ul className="mt-1.5 flex flex-col gap-1.5">
                    {s.flaater.map((f) => (
                        <li key={f.id}>
                            <button
                                type="button"
                                onClick={() => scene()?.velgFlaate(f.id)}
                                className={`${KNAPP} flex w-full items-center gap-2 bg-[#fffaf0] !px-2 hover:brightness-105`}
                            >
                                <Bilde id={f.ansikt} str={38} />
                                <span className="min-w-0 flex-1">
                                    <span className="block text-base font-extrabold leading-tight">
                                        {f.admiral}, {f.skip.length} skip
                                    </span>
                                    <span className="block truncate text-sm font-bold">
                                        {f.gjor}
                                    </span>
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            <div className="mt-2 grid grid-cols-2 gap-1.5">
                {s.kjop.map((k) => {
                    const kan = s.plass && mark >= k.pris;
                    return (
                        <button
                            key={k.type}
                            type="button"
                            disabled={!kan}
                            onClick={() => scene()?.kjopKampskip(k.type)}
                            className={`${KNAPP} flex items-center gap-1 !px-1.5 !py-1 ${kan ? 'bg-[#fffaf0] hover:brightness-105' : 'bg-[#dcc696]'}`}
                        >
                            <Skip type={k.type} hvem="du" str={38} />
                            <span className="text-sm font-extrabold leading-tight">
                                {k.navn}
                                <span className="block font-bold">
                                    {k.pris ? `${k.pris} mark` : 'Gratis'}
                                </span>
                            </span>
                        </button>
                    );
                })}
            </div>
            <p className="mt-1 text-sm font-semibold leading-snug">
                {!s.plass
                    ? 'Flåtene er fulle.'
                    : s.lonn
                      ? `Sjøfolkene skal ha ${s.lonn} mark hvert nyttår. Et verft lager billigere skip.`
                      : 'På et verft ved vannet blir skipene billigere.'}
            </p>
        </div>
    );
}

/** Kortet for flåten eleven har trykket på. */
export function Flaatekort({
    f,
    scene,
    klasse,
    stil,
}: {
    f: NonNullable<SjoHud['valgt']>;
    scene: Hent;
    klasse: string;
    stil?: { left: number; top: number };
}) {
    return (
        <div
            className={`nv-papir rounded-2xl p-3 ${klasse}`}
            style={stil}
            role="dialog"
            aria-label={`Flåten til ${f.admiral}`}
        >
            <Lukk paa={() => scene()?.velgFlaate(null)} />
            <div className="flex items-center gap-3">
                <Bilde id={f.ansikt} str={50} />
                <div className="leading-tight">
                    <div className="nv-tittel text-2xl leading-none">{f.admiral}</div>
                    <div className="text-sm font-bold">{f.gjor}</div>
                    {f.seire > 0 && (
                        <div className="text-sm font-extrabold text-[#17653a]">
                            {f.seire} {f.seire === 1 ? 'seier' : 'seire'} til sjøs
                        </div>
                    )}
                </div>
            </div>
            <div className="mt-2">
                <Skipsrad skip={f.skip} hvem="du" str={erSmal() ? 34 : 42} />
            </div>
            <p className="mt-1.5 text-sm font-bold leading-snug">
                <span className="font-extrabold">{f.knep.navn}:</span> {f.knep.tekst}
            </p>
            <p className="mt-1.5 rounded-lg bg-[#ffe9a8] px-2 py-1 text-sm font-extrabold leading-snug">
                Trykk på kartet, eller dra flåten dit du vil ha den.
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
                {!f.hjemme && (
                    <button
                        type="button"
                        onClick={() => scene()?.flaateHjem()}
                        className={`flex items-center gap-1.5 rounded-full bg-[#38220f] px-4 py-1.5 text-base font-bold text-[#fffdf6] hover:bg-[#54361b] ${FOKUS}`}
                    >
                        <Anchor size={17} aria-hidden /> Til havn
                    </button>
                )}
                {f.kanDele && (
                    <button
                        type="button"
                        onClick={() => scene()?.delFlaate()}
                        className={`flex items-center gap-1.5 rounded-full border-2 border-[#8a6535] px-3 py-1 text-base font-bold hover:bg-[#e6cf9f] ${FOKUS}`}
                    >
                        <Split size={17} aria-hidden /> Del i to
                    </button>
                )}
            </div>
        </div>
    );
}

/** Skipene verftet kan bygge, inne på kortet for tomta. */
export function Verftvalg({
    v,
    mark,
    scene,
}: {
    v: NonNullable<SjoHud['verft']>;
    mark: number;
    scene: Hent;
}) {
    if (v.bygger)
        return (
            <div className="mt-2 flex items-center gap-2 rounded-xl bg-[#fffaf0]/80 p-2">
                <Skip type={v.bygger.type} hvem="du" str={54} />
                <span className="flex-1">
                    <span className="block h-3 overflow-hidden rounded-full bg-[#e0cb9c]">
                        <span
                            className="block h-full bg-[#1d7a45]"
                            style={{ width: `${Math.round((v.bygger.del ?? 0) * 100)}%` }}
                        />
                    </span>
                    {v.bygger.del === null && (
                        <span className="mt-1 flex flex-wrap gap-x-2 text-sm font-bold">
                            {v.valg
                                .find((x) => x.type === v.bygger!.type)!
                                .varer.map((x) => (
                                    <span key={x.vare} className="flex items-center gap-1">
                                        <Vareikon vare={x.vare} str={22} />
                                        {x.antall}/{x.maal}
                                    </span>
                                ))}
                        </span>
                    )}
                </span>
            </div>
        );
    return (
        <div className="mt-2 flex flex-col gap-1.5">
            {v.valg.map((x) => {
                const kan = !x.hindring && mark >= x.pris;
                return (
                    <button
                        key={x.type}
                        type="button"
                        disabled={!kan}
                        title={x.tekst}
                        onClick={() => scene()?.bestill(x.type)}
                        className={`${KNAPP} flex items-center gap-2 !px-2 !py-1 ${kan ? 'bg-[#fffaf0] transition-transform hover:translate-x-1' : 'bg-[#dcc696]'}`}
                    >
                        <Skip type={x.type} hvem="du" str={46} />
                        <span className="flex-1">
                            <span className="block text-base font-extrabold leading-tight">
                                {x.navn}
                            </span>
                            {x.hindring ? (
                                <span className="text-sm font-bold text-[#a01414]">
                                    {x.hindring}
                                </span>
                            ) : (
                                <span className="flex gap-2 text-sm font-bold">
                                    {x.varer.map((y) => (
                                        <span key={y.vare} className="flex items-center gap-0.5">
                                            <Vareikon vare={y.vare} str={20} />
                                            {y.maal}
                                        </span>
                                    ))}
                                </span>
                            )}
                        </span>
                        <span className="text-right text-base font-extrabold leading-none tabular-nums">
                            {x.pris}
                            <span className="block text-sm font-bold">mark</span>
                        </span>
                    </button>
                );
            })}
        </div>
    );
}

function Ark({ navn, children }: { navn: string; children: ReactNode }) {
    return (
        <div className="absolute inset-0 z-20 flex overflow-y-auto bg-[#2a2833]/40 p-3">
            <div
                className="nv-papir nv-brev m-auto w-full max-w-xl rounded-3xl p-5 max-sm:p-4 [@media(max-height:460px)]:!p-3"
                role="dialog"
                aria-modal="true"
                aria-label={navn}
            >
                {children}
            </div>
        </div>
    );
}

/** To flåter har møtt hverandre. Tida står til eleven har valgt. */
export function Moete({ m, scene }: { m: NonNullable<SjoHud['moete']>; scene: Hent }) {
    const lav = innerHeight < 460;
    const hvem: Sjofolk = m.rover ? 'rover' : 'kongen';
    const str = lav ? 30 : erSmal() ? 34 : 44;
    return (
        <Ark navn={`Fiender ved ${m.sted}`}>
            <h2 className="nv-tittel text-center text-4xl leading-none max-sm:text-3xl [@media(max-height:460px)]:text-2xl">
                {m.mot} ved {m.sted}!
            </h2>
            <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3 [@media(max-height:460px)]:mt-1.5">
                <div className="flex flex-col items-center gap-1">
                    <span className="flex items-center gap-2 text-base font-extrabold">
                        <Bilde id={m.ansikt} str={lav ? 28 : 40} />
                        {m.admiral}
                    </span>
                    <Skipsrad skip={m.vi} hvem="du" str={str} />
                </div>
                <Swords size={lav ? 26 : 40} className="text-[#a01414]" aria-hidden />
                <div className="flex flex-col items-center gap-1">
                    <span className="flex items-center gap-2 text-base font-extrabold">
                        <span
                            className={`flex items-center justify-center rounded-full border-2 border-[#38220f] text-white ${m.rover ? 'bg-[#2f2925]' : 'bg-[#1f4f9a]'} ${lav ? 'h-7 w-7' : 'h-10 w-10'}`}
                        >
                            {m.rover ? (
                                <Skull size={20} aria-hidden />
                            ) : (
                                <Crown size={20} aria-hidden />
                            )}
                        </span>
                        {m.mot}
                    </span>
                    <Skipsrad skip={m.de} hvem={hvem} str={str} />
                </div>
            </div>
            <p className="mt-2 text-center">
                <Styrkeord n={m.jevnt} />
            </p>
            <div className="mt-3 flex flex-col gap-2 [@media(max-height:460px)]:mt-1.5 [@media(max-height:460px)]:gap-1.5">
                {(
                    [
                        ['led', 'Led slaget selv', 'Du gir ordrene. Det tar et halvt minutt.'],
                        [
                            'styr',
                            `La ${m.admiral} styre`,
                            'Du får vite hvordan det gikk med en gang.',
                        ],
                        [
                            'snu',
                            'Snu og seil hjem',
                            m.rover
                                ? 'Sjørøverne blir liggende.'
                                : 'Kongen ler, og krigen heller litt mot ham.',
                        ],
                    ] as const
                ).map(([id, navn, hjelp]) => (
                    <button
                        key={id}
                        type="button"
                        autoFocus={id === 'led'}
                        onClick={() => scene()?.slagvalg(id)}
                        className={`rounded-2xl border-2 px-4 py-2 text-left transition-transform hover:translate-x-1 [@media(max-height:460px)]:py-1 ${FOKUS} ${id === 'led' ? 'border-[#38220f] bg-[#38220f] text-[#fffdf6]' : 'border-[#8a6535] bg-[#fffaf0]'}`}
                    >
                        <span className="block text-lg font-extrabold leading-tight">{navn}</span>
                        <span className="block text-base font-bold leading-snug">{hjelp}</span>
                    </button>
                ))}
            </div>
        </Ark>
    );
}

const ORDRE: {
    id: Exclude<Ordre, 'trekk'>;
    navn: string;
    slaar: Ordre;
    hjelp: string;
    kort: string;
}[] = [
    { id: 'skyt', navn: 'Skyt', slaar: 'lenk', hjelp: 'Best når de er lenket', kort: 'Skyt' },
    { id: 'bord', navn: 'Gå om bord', slaar: 'skyt', hjelp: 'Best når de skyter', kort: 'Om bord' },
    {
        id: 'lenk',
        navn: 'Lenk sammen',
        slaar: 'bord',
        hjelp: 'Best når de vil om bord',
        kort: 'Lenk',
    },
];
const DEGJOR: Record<Ordre, string> = {
    skyt: 'De skyter',
    bord: 'De vil om bord',
    lenk: 'De er lenket',
    trekk: 'De flykter!',
};

/** Knappene og strekene over et sjøslag. */
export function Slagflate({ s, scene }: { s: NonNullable<SjoHud['slag']>; scene: Hent }) {
    const staar = erStaaende();
    const lav = innerHeight < 480;
    // Ingen plass til hjelpeteksten på knappene
    const tett = lav || (!staar && innerWidth < 1100);
    const ferdig = s.ferdig !== null;
    const strek = (n: number, farge: string, snudd: boolean) => (
        <span
            className={`flex h-3.5 overflow-hidden rounded-full border-2 border-[#38220f] bg-[#d3b983] ${snudd ? 'justify-end' : ''}`}
        >
            <span
                className="h-full transition-[width] duration-300"
                style={{ width: `${Math.round(n * 100)}%`, background: farge }}
            />
        </span>
    );
    const fiende = s.rover ? '#2f2925' : '#1f4f9a';
    return (
        <div className="pointer-events-none absolute inset-0 z-10 [&_button]:pointer-events-auto">
            <div
                className={`nv-papir absolute left-1/2 top-2 grid w-[min(720px,calc(100%-16px))] -translate-x-1/2 grid-cols-[1fr_auto_1fr] items-center gap-x-3 rounded-2xl px-3 ${lav ? 'py-1' : 'py-2'}`}
            >
                <div>
                    <div className="flex items-center gap-2 text-base font-extrabold leading-tight max-sm:text-sm">
                        {!lav && <Bilde id={s.ansikt} str={staar ? 30 : 36} />}
                        <span className="min-w-0 truncate">
                            {s.admiral}
                            <span className="block text-sm font-bold">{s.skip[0]} skip</span>
                        </span>
                    </div>
                    <div className="mt-1">{strek(s.folk[0], '#b3301e', false)}</div>
                </div>
                <div
                    className="flex flex-col items-center text-xs font-extrabold"
                    title="Pila viser hvor vinden blåser. Med vinden i ryggen seiler dere fortere og skyter lenger."
                >
                    <span
                        className={`flex items-center justify-center rounded-full border-2 border-[#38220f] bg-[#fffaf0] ${lav ? 'h-8 w-8' : 'h-11 w-11'}`}
                    >
                        <svg
                            viewBox="-12 -12 24 24"
                            className="h-full w-full"
                            style={{ transform: `rotate(${s.vind}rad)` }}
                            aria-hidden
                        >
                            <path
                                d="M-8 0H7M2 -5L8 0L2 5"
                                fill="none"
                                stroke="#2f5a68"
                                strokeWidth={2 + s.styrke * 2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </span>
                    {!lav && (
                        <span className="flex items-center gap-0.5">
                            <Wind size={12} aria-hidden /> Vind
                        </span>
                    )}
                </div>
                <div>
                    <div className="flex items-center justify-end gap-2 text-right text-base font-extrabold leading-tight max-sm:text-sm">
                        <span className="min-w-0 truncate">
                            {s.mot}
                            {!staar && `, ${s.skip[1]} skip`}
                            <span className="flex items-center justify-end gap-1 text-sm font-extrabold text-[#8a1010]">
                                {!ferdig && <Merke slag={s.ordre[1]} str={18} farge="#8a1010" />}
                                {ferdig ? 'Slaget er over' : DEGJOR[s.ordre[1]]}
                            </span>
                        </span>
                        {!lav && (
                            <span
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#38220f] text-white max-sm:h-[30px] max-sm:w-[30px]"
                                style={{ background: fiende }}
                            >
                                {s.rover ? (
                                    <Skull size={18} aria-hidden />
                                ) : (
                                    <Crown size={18} aria-hidden />
                                )}
                            </span>
                        )}
                    </div>
                    <div className="mt-1">{strek(s.folk[1], fiende, true)}</div>
                </div>
            </div>
            {s.tid < 2.1 && !ferdig && (
                <div className="absolute inset-x-0 top-[42%] flex justify-center px-4">
                    <div className="nv-papir nv-brev rounded-3xl px-8 py-3 text-center">
                        <div className="nv-tittel text-4xl leading-tight max-sm:text-3xl">
                            Slaget ved {s.sted}
                        </div>
                        <div className="text-base font-bold leading-snug">
                            {s.ny
                                ? 'Se hva de gjør, og velg svaret. Du kan også dra ett skip mot en fiende.'
                                : 'Gjør klar!'}
                        </div>
                    </div>
                </div>
            )}
            {(ferdig || s.tekst) && (
                <div
                    className={`absolute inset-x-0 flex justify-center px-4 ${ferdig ? 'top-[34%]' : lav ? 'top-[80px]' : 'top-[100px]'}`}
                    aria-live="polite"
                >
                    <div
                        className={`nv-beskjed rounded-2xl px-6 py-2 text-center font-extrabold text-[#fffdf6] ${ferdig ? 'text-4xl max-sm:text-3xl' : 'text-lg max-sm:text-base'}`}
                    >
                        {!ferdig
                            ? s.tekst
                            : s.ferdig === 0
                              ? 'Seier!'
                              : s.ferdig === 1
                                ? 'De vant slaget'
                                : 'Natta kom, og alle trakk seg unna'}
                    </div>
                </div>
            )}
            {!ferdig && (
                <div className="absolute inset-x-2 bottom-2 flex flex-col items-center gap-1.5">
                    <div
                        className={
                            staar
                                ? 'grid w-full max-w-md grid-cols-3 gap-1.5'
                                : 'flex items-stretch justify-center gap-2'
                        }
                    >
                        {ORDRE.map((o) => {
                            const paa = s.ordre[0] === o.id && !s.auto;
                            // I de første slagene lyser svaret på det fienden gjør
                            const best = s.ny && !s.auto && s.ordre[1] === o.slaar && !paa;
                            return (
                                <button
                                    key={o.id}
                                    type="button"
                                    aria-pressed={paa}
                                    onClick={() => scene()?.slagordre(o.id)}
                                    className={`flex items-center rounded-2xl border-[3px] ${FOKUS} ${staar ? 'min-h-[88px] flex-col justify-center gap-0.5 px-1 text-center' : 'gap-2 px-3 text-left'} ${staar ? '' : lav ? 'py-0.5' : tett ? 'py-2' : 'min-w-[196px] py-2'} ${paa ? 'border-[#ffc928] bg-[#38220f] text-[#fffdf6]' : best ? 'nv-svar border-[#1d7a45] bg-[#fffaf0]' : 'border-[#8a6535] bg-[#fffaf0] hover:brightness-105'}`}
                                >
                                    <Merke
                                        slag={o.id}
                                        str={lav ? 26 : 34}
                                        farge={paa ? '#ffd45c' : '#38220f'}
                                    />
                                    <span>
                                        <span className="block text-lg font-extrabold leading-tight max-sm:text-base">
                                            {staar || tett ? o.kort : o.navn}
                                        </span>
                                        {!tett && (
                                            <span className="block text-sm font-bold leading-tight max-sm:text-xs">
                                                {o.hjelp}
                                            </span>
                                        )}
                                    </span>
                                </button>
                            );
                        })}
                        {!staar && <Ekstra s={s} scene={scene} />}
                    </div>
                    {staar && (
                        <div className="flex w-full max-w-md justify-center gap-1.5">
                            <Ekstra s={s} scene={scene} />
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
/** Knepet, admiralen og veien ut. */
function Ekstra({ s, scene }: { s: NonNullable<SjoHud['slag']>; scene: Hent }) {
    const lav = innerHeight < 480;
    const h = lav ? 'py-0.5' : 'py-1.5';
    return (
        <>
            {s.knep && (
                <button
                    type="button"
                    onClick={() => scene()?.slagknep()}
                    className={`flex items-center gap-1.5 rounded-2xl border-[3px] border-[#8a5510] bg-[#ffc928] px-3 text-base font-extrabold leading-tight hover:brightness-105 max-sm:text-sm ${h} ${FOKUS}`}
                >
                    <Merke slag={s.knep.slag} str={26} farge="#38220f" />
                    {s.knep.navn}
                </button>
            )}
            <button
                type="button"
                aria-pressed={s.auto}
                onClick={() => scene()?.slagauto()}
                className={`rounded-2xl border-[3px] px-3 text-sm font-extrabold leading-tight ${h} ${FOKUS} ${s.auto ? 'border-[#ffc928] bg-[#38220f] text-[#fffdf6]' : 'border-[#8a6535] bg-[#efdcb2] hover:brightness-105'}`}
            >
                {s.admiral} styrer
            </button>
            <button
                type="button"
                aria-pressed={s.ordre[0] === 'trekk'}
                onClick={() => scene()?.slagordre('trekk')}
                className={`flex items-center gap-1 rounded-2xl border-[3px] px-3 text-sm font-extrabold leading-tight ${h} ${FOKUS} ${s.ordre[0] === 'trekk' ? 'border-[#ffc928] bg-[#38220f] text-[#fffdf6]' : 'border-[#8a6535] bg-[#efdcb2] hover:brightness-105'}`}
            >
                <ChevronLeft size={17} strokeWidth={3} aria-hidden />
                Trekk ut
            </button>
        </>
    );
}

/** Hvordan slaget gikk. */
export function Resultat({ r, scene }: { r: NonNullable<SjoHud['resultat']>; scene: Hent }) {
    const liste = (l: string[]) =>
        l.length > 1 ? `${l.slice(0, -1).join(', ')} og ${l[l.length - 1]}` : l[0];
    const linjer: [typeof Check, string, string][] = [];
    if (r.tok.length)
        linjer.push([Anchor, `Dere tok ${liste(r.tok)}. Nå seiler de for deg.`, '#17653a']);
    if (r.senket) linjer.push([Check, `${r.senket} av skipene deres gikk til bunns.`, '#17653a']);
    if (r.mistet.length) linjer.push([X, `Du mistet ${liste(r.mistet)}.`, '#a01414']);
    else if (!r.uavgjort) linjer.push([Check, 'Alle skipene dine kom seg gjennom.', '#17653a']);
    if (r.hel)
        linjer.push([
            Hammer,
            r.vant
                ? 'Folkene er slitne. I havn blir de friske igjen.'
                : 'Resten av flåten er på vei til havn.',
            '#38220f',
        ]);
    return (
        <Ark navn="Slik gikk slaget">
            <h2
                className="nv-tittel text-center text-5xl leading-none max-sm:text-4xl [@media(max-height:460px)]:text-3xl"
                style={{ color: r.vant ? '#17653a' : r.uavgjort ? undefined : '#a01414' }}
            >
                {r.vant ? 'Seier!' : r.uavgjort ? 'Uavgjort' : 'Tapt'}
            </h2>
            <p className="mt-1 text-center text-lg font-bold">Slaget ved {r.sted}</p>
            <ul className="mt-3 flex flex-col gap-1.5">
                {linjer.map(([Ikon, tekst, farge]) => (
                    <li
                        key={tekst}
                        className="flex items-start gap-2 text-lg font-bold leading-snug max-sm:text-base"
                    >
                        <Ikon
                            size={22}
                            className="mt-0.5 shrink-0"
                            style={{ color: farge }}
                            aria-hidden
                        />
                        {tekst}
                    </li>
                ))}
            </ul>
            <div className="mt-4 flex items-center justify-between gap-3">
                <button
                    type="button"
                    autoFocus
                    onClick={() => scene()?.lukkSlag()}
                    className={HOVED}
                >
                    Videre
                </button>
                {r.penger > 0 && (
                    <span className="text-2xl font-extrabold text-[#17653a]">+{r.penger} mark</span>
                )}
            </div>
        </Ark>
    );
}
