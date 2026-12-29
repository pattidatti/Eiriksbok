import { type ReactNode, useEffect, useRef } from 'react';
import {
    ArrowDown,
    ArrowUp,
    Award,
    Ban,
    Check,
    Coins,
    Compass,
    Crown,
    Flame,
    House,
    type LucideIcon,
    Mail,
    Snowflake,
    Tent,
    X,
} from 'lucide-react';
import { tegnSkip } from '../hansaTegn';
import { erSmal, HOVED } from '../klasser';
import { BYGG, type Byggslag, type SildVare, SILDVARER, VARENAVN } from '../sild';
import type { SildHud } from '../sildScene';
import { malVogn } from '../sildTegn';
import { Vareikon } from '../Vareikon';
import { VERDENSAAR } from './data';
import type { Ambisjonskort, VerdenHud } from './hud';
import type { VerdenScene } from './verdenScene';

// Kortene som bare finnes i den åpne verdenen: ambisjonene, hendelsene, ryktene og handelshuset.

const FOKUS =
    'focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#2a2833]';
type Hent = () => VerdenScene | null;

const IKON: Record<string, [LucideIcon, string]> = {
    brann: [Flame, '#b3301e'],
    brev: [Mail, '#8a5510'],
    is: [Snowflake, '#2f6f92'],
    kompass: [Compass, '#1d6a5a'],
    krone: [Crown, '#a8720a'],
    mynt: [Coins, '#a8720a'],
    telt: [Tent, '#7b3f8a'],
};
function Farkostbilde({ slag, str }: { slag: string; str: number }) {
    const ref = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const l = ref.current;
        const c = l?.getContext('2d');
        if (!l || !c) return;
        const k = Math.min(2, window.devicePixelRatio || 1);
        l.width = l.height = str * k;
        const s = (str * k) / (slag === 'vogn' ? 52 : 74);
        c.setTransform(s, 0, 0, s, (str * k) / 2, (str * k) / 2);
        c.lineCap = c.lineJoin = 'round';
        if (slag === 'vogn') {
            c.translate(-10, 2);
            malVogn(c, 2);
        } else {
            c.translate(0, 8);
            tegnSkip(c, '#b3301e', 'kogge', s);
        }
    }, [slag, str]);
    return (
        <canvas ref={ref} style={{ width: str, height: str }} className="shrink-0" aria-hidden />
    );
}
/** Bildet på et kort: en vare, et bygg, et skip eller et merke i lakk. */
export function Bilde({ id, str }: { id: string; str: number }) {
    if ((SILDVARER as string[]).includes(id)) return <Vareikon vare={id as SildVare} str={str} />;
    if (id in BYGG) return <Vareikon bygg={id as Byggslag} str={str} />;
    if (id === 'skip' || id === 'vogn') return <Farkostbilde slag={id} str={str} />;
    const [Ikon, farge] = IKON[id] ?? IKON.kompass;
    return (
        <span
            className="flex shrink-0 items-center justify-center rounded-full border-2 border-[#38220f] text-white"
            style={{ width: str, height: str, background: farge }}
            aria-hidden
        >
            <Ikon size={str * 0.58} strokeWidth={2.4} />
        </span>
    );
}

/** Tre segl: så langt er eleven kommet med ambisjonen. */
function Trinn({ n, neste }: { n: number; neste?: boolean }) {
    return (
        <span className="flex gap-1" role="img" aria-label={`${n} av 3 trinn`}>
            {[0, 1, 2].map((i) => (
                <span
                    key={i}
                    className={`h-3 w-3 rounded-full border-2 border-[#6b431c] ${i < n ? 'bg-[#b3301e]' : neste && i === n ? 'bg-[#ffc928]' : 'bg-[#fffaf0]'}`}
                />
            ))}
        </span>
    );
}

/** Et kort midt på skjermen, som dekker kartet så ingen bygger mens de leser. */
function Ark({
    navn,
    bredde = 'max-w-xl',
    children,
}: {
    navn: string;
    bredde?: string;
    children: ReactNode;
}) {
    return (
        <div className="absolute inset-0 z-20 flex overflow-y-auto bg-[#2a2833]/40 p-3">
            <div
                className={`nv-papir nv-brev m-auto w-full ${bredde} rounded-3xl p-5 max-sm:p-4 [@media(max-height:460px)]:!p-3`}
                role="dialog"
                aria-modal="true"
                aria-label={navn}
            >
                {children}
            </div>
        </div>
    );
}

/** Målet eleven har valgt. */
export function Ambisjon({ a, scene }: { a: NonNullable<VerdenHud['ambisjon']>; scene: Hent }) {
    const smal = erSmal();
    const strek = (
        <div className="flex items-center gap-2">
            <div
                className={`flex-1 overflow-hidden rounded-full bg-[#e0cb9c] ${smal ? 'h-1.5' : 'h-3'}`}
            >
                <div
                    className="h-full bg-[#1d7a45] transition-[width] duration-300"
                    style={{ width: `${(a.naa / a.maal) * 100}%` }}
                />
            </div>
            <span className={`font-extrabold tabular-nums ${smal ? 'text-sm' : 'text-base'}`}>
                {a.naa}/{a.maal}
            </span>
        </div>
    );
    return (
        <button
            key={`${a.id}${a.trinn}`}
            type="button"
            onClick={() => scene()?.hus(true)}
            title="Se handelshuset ditt"
            className={`nv-papir nv-aar rounded-2xl text-left hover:brightness-105 ${FOKUS} ${smal ? 'order-last min-w-0 basis-full px-3 py-1 sm:order-none sm:max-w-[420px] sm:flex-1 sm:basis-0' : 'w-[236px] px-4 py-3'}`}
        >
            <span className="flex items-center justify-between gap-2">
                <span
                    className={`nv-tittel truncate leading-tight ${smal ? 'text-lg' : a.tittel.length > 11 ? 'text-xl' : 'text-2xl'}`}
                >
                    {a.tittel}
                </span>
                <Trinn n={a.trinn} neste />
            </span>
            <span
                className={`block font-bold leading-snug ${smal ? 'text-sm' : 'mb-1.5 text-base'}`}
            >
                {a.tekst}
            </span>
            {strek}
        </button>
    );
}

/** De tre ambisjonene eleven kan velge mellom. */
export function Velg({ v, scene }: { v: NonNullable<VerdenHud['velg']>; scene: Hent }) {
    return (
        <Ark navn="Hva vil du satse på?" bredde="max-w-4xl">
            {v.naadd ? (
                <div className="mb-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 rounded-2xl bg-[#1d7a45] px-4 py-2 text-white">
                    <span className="nv-tittel text-3xl leading-tight !text-white">
                        Du klarte det!
                    </span>
                    <span className="text-lg font-extrabold">+{v.naadd.lonn} mark</span>
                    <span className="text-base font-bold">{v.naadd.evnenaa}. Det varer.</span>
                </div>
            ) : v.forste ? (
                <p className="text-center text-lg font-bold leading-snug">
                    Nå er det du som bestemmer. Finn byer, bygg det du vil, og velg et mål.
                </p>
            ) : null}
            <h2 className="nv-tittel text-center text-4xl leading-tight max-sm:text-3xl [@media(max-height:460px)]:text-2xl">
                {v.naadd ? 'Hva blir det neste?' : 'Hva vil du satse på?'}
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-3 [@media(max-height:460px)]:mt-1.5">
                {v.tilbud.map((a) => (
                    <Ambisjonsvalg key={a.id} a={a} velg={() => scene()?.velgAmbisjon(a.id)} />
                ))}
            </div>
        </Ark>
    );
}
function Ambisjonsvalg({ a, velg }: { a: Ambisjonskort; velg: () => void }) {
    return (
        <button
            type="button"
            onClick={velg}
            className={`group flex flex-col items-center rounded-2xl border-2 border-[#8a6535] bg-[#fffaf0] p-4 text-center transition-transform hover:-translate-y-1 hover:brightness-105 max-sm:flex-row max-sm:flex-wrap max-sm:gap-x-3 max-sm:p-2.5 max-sm:text-left [@media(max-height:460px)]:p-2 ${FOKUS}`}
        >
            <Bilde id={a.bilde} str={erSmal() ? 44 : 84} />
            <span className="max-sm:min-w-0 max-sm:flex-1">
                <span className="nv-tittel mt-2 block text-2xl leading-tight max-sm:mt-0 max-sm:text-xl">
                    {a.tittel}
                </span>
                <span className="block text-lg font-extrabold leading-snug max-sm:text-base">
                    {a.tekst}
                </span>
            </span>
            <span className="mb-2 mt-1.5 max-sm:my-0">
                <Trinn n={a.trinn} neste />
            </span>
            <span className="mt-auto w-full rounded-xl bg-[#efdcb2] px-3 py-2 text-base font-bold leading-snug max-sm:mt-1.5 max-sm:py-1 max-sm:text-sm">
                <span className="flex items-center justify-center gap-1 font-extrabold text-[#17653a] max-sm:justify-start">
                    <Coins size={18} aria-hidden /> {a.lonn} mark
                </span>
                {a.evne}
            </span>
        </button>
    );
}

/** En hendelse, med to eller tre svar. */
export function Hendelse({ k, scene }: { k: NonNullable<VerdenHud['kort']>; scene: Hent }) {
    return (
        <Ark navn={k.tittel}>
            <div className="flex items-center gap-4">
                <Bilde id={k.bilde} str={innerHeight < 460 ? 36 : erSmal() ? 52 : 76} />
                <h2 className="nv-tittel text-4xl leading-none max-sm:text-3xl [@media(max-height:460px)]:text-2xl">
                    {k.tittel}
                </h2>
            </div>
            <p className="mt-3 text-lg font-bold leading-snug max-sm:text-base [@media(max-height:460px)]:mt-1 [@media(max-height:460px)]:text-base">
                {k.tekst}
            </p>
            <div className="mt-4 flex flex-col gap-2 [@media(max-height:460px)]:mt-2 [@media(max-height:460px)]:gap-1.5">
                {k.valg.map((v, i) => (
                    <button
                        key={v.knapp}
                        type="button"
                        disabled={!v.kan}
                        onClick={() => scene()?.svarHendelse(i)}
                        className={`flex items-center justify-between gap-3 rounded-2xl border-2 border-[#8a6535] px-4 py-2 text-left [@media(max-height:460px)]:py-1 ${FOKUS} ${v.kan ? 'bg-[#fffaf0] transition-transform hover:translate-x-1' : 'bg-[#dcc696]'}`}
                    >
                        <span>
                            <span className="block text-lg font-extrabold leading-tight">
                                {v.knapp}
                            </span>
                            <span className="block text-base font-bold leading-snug">
                                {v.hjelp}
                            </span>
                        </span>
                        {v.pris > 0 && (
                            <span className="whitespace-nowrap text-lg font-extrabold tabular-nums">
                                {v.pris} mark
                            </span>
                        )}
                    </button>
                ))}
            </div>
        </Ark>
    );
}

/** Det som skjedde etter valget, og hvordan det var på ordentlig. */
export function Svar({ s, scene }: { s: NonNullable<VerdenHud['svar']>; scene: Hent }) {
    return (
        <Ark navn={s.tittel}>
            <div className="flex items-center gap-4">
                <Bilde id={s.bilde} str={erSmal() ? 48 : 64} />
                <p className="text-xl font-extrabold leading-snug max-sm:text-lg">{s.tekst}</p>
            </div>
            {s.fakta && (
                <div className="mt-3 rounded-2xl bg-[#fffaf0]/80 px-4 py-3 text-base font-semibold leading-snug">
                    <span className="block text-sm font-extrabold">Slik var det på ordentlig</span>
                    {s.fakta}
                </div>
            )}
            <button
                type="button"
                autoFocus
                onClick={() => scene()?.lukkSvarkort()}
                className={`mt-4 ${HOVED}`}
            >
                Videre
            </button>
        </Ark>
    );
}

/** Hendelsen som virker nå. Streken blir kortere til den er over. */
export function Virker({ h }: { h: NonNullable<VerdenHud['hendelse']> }) {
    const farge = h.slag === 'ond' ? '#a01414' : '#17653a';
    return (
        <div className="nv-papir pointer-events-none w-[236px] rounded-2xl px-4 py-2 max-lg:w-auto max-lg:px-3 max-lg:py-1">
            <div
                className="flex items-baseline justify-between gap-2 text-base font-extrabold leading-tight max-lg:text-sm"
                style={{ color: farge }}
            >
                {h.merke}
                {h.sted && <span className="truncate text-sm text-[#38220f]">{h.sted}</span>}
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#e0cb9c]">
                <div
                    className="h-full transition-[width] duration-300"
                    style={{ width: `${h.igjen * 100}%`, background: farge }}
                />
            </div>
        </div>
    );
}

/** Graden eleven har fått, og veien til den neste. Åpner siden om handelshuset. */
export function Husknapp({ v, scene }: { v: VerdenHud; scene: Hent }) {
    return (
        <button
            type="button"
            onClick={() => scene()?.hus(true)}
            className={`nv-papir w-[236px] rounded-2xl px-4 py-2 text-left hover:brightness-105 ${FOKUS}`}
        >
            <span className="flex items-center gap-2 text-base font-extrabold leading-tight">
                <House size={18} className="shrink-0 text-[#b9770a]" aria-hidden />
                <span className="flex-1">{v.grad}</span>
            </span>
            <Omdomme v={v} />
            <span className="mt-1 block text-sm font-bold tabular-nums">
                Du har funnet {v.byer[0]} av {v.byer[1]} byer
            </span>
        </button>
    );
}
function Omdomme({ v }: { v: VerdenHud }) {
    return (
        <span
            className="mt-1.5 block h-2 overflow-hidden rounded-full bg-[#e0cb9c]"
            role="img"
            aria-label={`Omdømme ${v.omdomme} av 100`}
        >
            <span
                className="block h-full bg-[#c98a2c] transition-[width] duration-500"
                style={{ width: `${v.omdomme}%` }}
            />
        </span>
    );
}

/** Kortet for en by eleven bare har hørt om. */
export function Speid({
    s,
    mark,
    scene,
    klasse,
    stil,
}: {
    s: NonNullable<VerdenHud['speid']>;
    mark: number;
    scene: Hent;
    klasse: string;
    stil?: { left: number; top: number };
}) {
    const rad = mark >= s.pris;
    const hva = s.land ? 'en vogn' : 'et skip';
    return (
        <div
            className={`nv-papir nv-brev rounded-2xl p-4 ${klasse}`}
            style={stil}
            role="dialog"
            aria-label="Et rykte om en by"
        >
            <button
                type="button"
                onClick={() => scene()?.avbryt()}
                aria-label="Lukk"
                className={`absolute right-1.5 top-1.5 rounded-full p-1.5 hover:bg-[#e6cf9f] ${FOKUS}`}
            >
                <X size={20} aria-hidden />
            </button>
            <div className="nv-tittel pr-7 text-2xl leading-tight">Et rykte om en by</div>
            <p className="mt-1 text-base font-bold leading-snug">{s.rykte}</p>
            {s.igjen === null ? (
                <button
                    type="button"
                    disabled={!rad}
                    onClick={() => scene()?.speid()}
                    className={`mt-3 w-full rounded-xl border-2 px-4 py-2 text-left ${FOKUS} ${rad ? 'border-[#17653a] bg-[#1d7a45] text-white hover:brightness-110' : 'border-[#8a6535] bg-[#dcc696]'}`}
                >
                    <span className="flex justify-between gap-2 text-lg font-extrabold leading-tight">
                        Send {hva} for å lete
                        <span className="whitespace-nowrap tabular-nums">{s.pris} mark</span>
                    </span>
                    <span className="block text-base font-bold">
                        {rad
                            ? `Fra ${s.fra}. Framme om ${s.tar} sekunder.`
                            : `Du mangler ${s.pris - mark} mark`}
                    </span>
                </button>
            ) : (
                <p className="mt-2 text-base font-extrabold text-[#17653a]">
                    {s.land ? 'Vogna' : 'Skipet'} fra {s.fra} er framme om {s.igjen} sekunder.
                </p>
            )}
        </div>
    );
}

export function Pil({ pil }: { pil?: number }) {
    if (!pil) return null;
    return pil > 0 ? (
        <ArrowUp
            size={15}
            strokeWidth={3.4}
            className="inline text-[#17653a]"
            aria-label="Høy pris"
        />
    ) : (
        <ArrowDown
            size={15}
            strokeWidth={3.4}
            className="inline text-[#a01414]"
            aria-label="Lav pris"
        />
    );
}

/** Hvor varen selges, og for hva. Kommer når eleven trykker på en vare i lista over lageret. */
export function Prisliste({
    p,
    by,
    scene,
    klasse,
}: {
    p: NonNullable<VerdenHud['pris']>;
    by: NonNullable<SildHud['by']>;
    scene: Hent;
    klasse: string;
}) {
    const her = by.lager.find((x) => x.vare === p.vare);
    return (
        <div
            className={`nv-papir nv-brev rounded-2xl p-4 ${klasse}`}
            role="dialog"
            aria-label={`Hvem kjøper ${VARENAVN[p.vare]}?`}
        >
            <button
                type="button"
                onClick={() => scene()?.visPris(null)}
                aria-label="Lukk"
                className={`absolute right-1.5 top-1.5 rounded-full p-1.5 hover:bg-[#e6cf9f] ${FOKUS}`}
            >
                <X size={20} aria-hidden />
            </button>
            <div className="flex items-center gap-2 pr-7">
                <Vareikon vare={p.vare} str={40} />
                <div className="nv-tittel text-2xl leading-none">
                    Hvem kjøper {VARENAVN[p.vare]}?
                </div>
            </div>
            {p.byer.length ? (
                <ul className="mt-2 flex flex-col gap-0.5">
                    {p.byer.map((x) => (
                        <li
                            key={x.navn}
                            className={`flex justify-between rounded-lg px-2 text-base font-bold tabular-nums ${x.navn === by.navn ? 'bg-[#efdcb2]' : ''}`}
                        >
                            {x.navn}
                            <span>
                                <Pil pil={x.pil} /> {x.pris} mark
                            </span>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="mt-2 text-base font-bold leading-snug">
                    Ingen byer du kjenner, vil kjøpe dette. Det brukes til å lage andre ting.
                </p>
            )}
            <p className="mt-2 text-sm font-bold leading-snug">
                Får folk mye av en vare, synker prisen. Får de lite, stiger den.
            </p>
            {her && her.sperret !== undefined && (
                <button
                    type="button"
                    aria-pressed={her.sperret}
                    onClick={() => scene()?.sperr(p.vare)}
                    className={`mt-2 flex w-full items-center justify-center gap-2 rounded-full border-2 px-3 py-1.5 text-base font-extrabold ${FOKUS} ${her.sperret ? 'border-[#a01414] bg-[#a01414] text-white' : 'border-[#8a6535] bg-[#fffaf0] hover:brightness-105'}`}
                >
                    <Ban size={18} aria-hidden />
                    {her.sperret ? `Selges ikke i ${by.navn}` : `Ikke selg i ${by.navn}`}
                </button>
            )}
        </div>
    );
}

/** Siden om handelshuset: graden, det eleven har oppnådd, og historien til nå. */
export function Handelshus({ v, scene }: { v: VerdenHud; scene: Hent }) {
    const a = v.ambisjon;
    return (
        <Ark navn="Handelshuset ditt" bredde="max-w-4xl">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <h2 className="nv-tittel text-4xl leading-none">Handelshuset ditt</h2>
                <button
                    type="button"
                    autoFocus
                    onClick={() => scene()?.hus(false)}
                    className={HOVED}
                >
                    Tilbake til spillet
                </button>
            </div>
            <div className="mt-4 grid gap-x-6 gap-y-4 md:grid-cols-2">
                <div>
                    <div className="flex items-baseline justify-between text-lg font-extrabold">
                        {v.grad}
                        <span className="text-base tabular-nums">Omdømme {v.omdomme} av 100</span>
                    </div>
                    <Omdomme v={v} />
                    <p className="mt-1 text-base font-bold leading-snug">
                        {v.neste
                            ? `Med ${v.neste[1]} i omdømme blir du ${v.neste[0].toLowerCase()}. Folk stoler på dem som holder det de lover.`
                            : 'Ingen i hele hansaen er mer kjent enn deg.'}
                    </p>
                    {a && (
                        <div className="mt-3 rounded-2xl bg-[#fffaf0]/80 p-3">
                            <div className="flex items-center gap-3">
                                <Bilde id={a.bilde} str={48} />
                                <div className="flex-1">
                                    <div className="nv-tittel text-2xl leading-none">
                                        {a.tittel}
                                    </div>
                                    <div className="text-base font-bold">
                                        {a.tekst}. Du har {a.naa}.
                                    </div>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => scene()?.byttAmbisjon()}
                                className={`mt-1 rounded text-base font-extrabold underline underline-offset-4 ${FOKUS}`}
                            >
                                Jeg vil heller ha et annet mål
                            </button>
                        </div>
                    )}
                    <h3 className="mt-3 flex items-center gap-1.5 text-lg font-extrabold">
                        <Award size={20} className="text-[#b9770a]" aria-hidden />
                        Det du har fått til ({v.evnetall[0]} av {v.evnetall[1]})
                    </h3>
                    {v.evner.length ? (
                        <ul className="mt-1 flex flex-col gap-1.5">
                            {v.evner.map((e) => (
                                <li key={e.tittel} className="flex items-center gap-2">
                                    <Bilde id={e.bilde} str={32} />
                                    <span className="flex-1 text-base font-bold leading-tight">
                                        <span className="block font-extrabold">{e.tittel}</span>
                                        {e.tekst}
                                    </span>
                                    <Trinn n={e.trinn} />
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-base font-bold leading-snug">
                            Når du når et mål, får du noe som varer resten av spillet. Det står her.
                        </p>
                    )}
                </div>
                <div>
                    <h3 className="text-lg font-extrabold">Historien din</h3>
                    {v.logg.length ? (
                        <ol className="mt-1 max-h-[340px] overflow-y-auto pr-2 text-base font-semibold leading-snug">
                            {[...v.logg].reverse().map((l, i) => (
                                <li key={v.logg.length - i} className="mb-1.5 flex gap-3">
                                    <span className="font-extrabold tabular-nums">
                                        {VERDENSAAR + l.aar}
                                    </span>
                                    {l.tekst}
                                </li>
                            ))}
                        </ol>
                    ) : (
                        <p className="text-base font-bold leading-snug">
                            Her skrives det viktigste som skjer.
                        </p>
                    )}
                </div>
            </div>
        </Ark>
    );
}

/** Et stort byggverk i en storby: trinnene, hva de gir, og hvor langt arbeiderne er kommet. */
export function Byggverk({
    v,
    mark,
    scene,
    klasse,
    stil,
}: {
    v: NonNullable<VerdenHud['verk']>;
    mark: number;
    scene: Hent;
    klasse: string;
    stil?: { left: number; top: number };
}) {
    const bygges = v.del !== null;
    const raad = v.pris !== null && mark >= v.pris;
    return (
        <div
            className={`nv-papir rounded-2xl p-3 ${klasse}`}
            style={stil}
            role="dialog"
            aria-label={v.navn}
        >
            <button
                type="button"
                aria-label="Lukk"
                onClick={() => scene()?.avbryt()}
                className={`float-right -mr-1 -mt-1 flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#e6cf9f] ${FOKUS}`}
            >
                <X size={22} strokeWidth={2.6} aria-hidden />
            </button>
            <div className="nv-tittel text-2xl">{v.navn}</div>
            <p className="mt-1 text-base leading-snug">{v.tekst}</p>
            <ol className="mt-2 flex flex-col gap-1.5">
                {v.trinn.map((t, i) => (
                    <li
                        key={t.navn}
                        className={`flex items-center gap-2 rounded-xl border-2 px-2 py-1 ${i < v.naa ? 'border-[#1d7a45] bg-[#e4efd2]' : i === v.naa ? 'border-[#8a6535] bg-[#fffaf0]' : 'border-dashed border-[#b79a68]'}`}
                    >
                        <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-base font-extrabold ${i < v.naa ? 'bg-[#1d7a45] text-white' : 'bg-[#e0cb9c]'}`}
                        >
                            {i < v.naa ? <Check size={18} strokeWidth={3} aria-hidden /> : i + 1}
                        </span>
                        <span className="leading-tight">
                            <span className="block text-base font-extrabold">{t.navn}</span>
                            <span className="block text-sm font-bold">{t.gir}</span>
                        </span>
                    </li>
                ))}
            </ol>
            {bygges ? (
                <>
                    <div className="mt-2.5 h-3 overflow-hidden rounded-full bg-[#e0cb9c]">
                        <div
                            className="h-full bg-[#1d7a45]"
                            style={{ width: `${Math.round(v.del! * 100)}%` }}
                        />
                    </div>
                    <p className="mt-1 text-base font-bold leading-snug">
                        {v.tom
                            ? 'Arbeiderne mangler ved, så det går sakte.'
                            : `Ferdig om omtrent ${v.sek} s.`}
                    </p>
                </>
            ) : v.pris === null ? (
                <p className="mt-2 text-base font-bold">Ferdig. Det blir stående for alltid.</p>
            ) : v.opptatt ? (
                <p className="mt-2 text-base font-bold leading-snug">
                    Byggmesteren er opptatt med {v.opptatt.toLowerCase()} nå.
                </p>
            ) : (
                <button
                    type="button"
                    disabled={!raad}
                    onClick={() => scene()?.byggVerk()}
                    className={`mt-2.5 w-full rounded-full px-4 py-2 text-lg font-bold ${FOKUS} ${raad ? 'bg-[#38220f] text-[#fffdf6] hover:bg-[#54361b]' : 'bg-[#dcc696]'}`}
                >
                    {raad ? `Bygg for ${v.pris} mark` : `Koster ${v.pris} mark`}
                </button>
            )}
        </div>
    );
}
