import { type ReactNode, useEffect, useRef, useState } from 'react';
import {
    ArrowDown,
    ArrowUp,
    Award,
    Ban,
    Bell,
    Check,
    Coins,
    Compass,
    Crown,
    Flame,
    Gift,
    type LucideIcon,
    Mail,
    Snowflake,
    Tent,
    X,
} from 'lucide-react';
import { Ansikt } from '../Folk';
import { tegnSkip } from '../hansaTegn';
import { erSmal, HOVED } from '../klasser';
import { BYGG, type Byggslag, type SildVare, SILDVARER, VARENAVN } from '../sild';
import type { SildHud } from '../sildScene';
import { malVogn } from '../sildTegn';
import { Vareikon } from '../Vareikon';
import { VERDENSAAR } from './data';
import type { Ambisjonskort, Slektning as Slektsperson, VerdenHud } from './hud';
import type { VerdenScene } from './verdenScene';

// Kortene som bare finnes i den åpne verdenen: ambisjonene, hendelsene, ryktene og handelshuset.

const FOKUS =
    'focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#2a2833]';
type Hent = () => VerdenScene | null;

const IKON: Record<string, [LucideIcon, string]> = {
    brann: [Flame, '#b3301e'],
    brev: [Mail, '#8a5510'],
    klokke: [Bell, '#3a2a48'],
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
    if (/^[rfs]-/.test(id)) return <Ansikt id={id} str={str} />;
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
                    className={`nv-tittel truncate leading-tight ${smal ? 'text-lg' : a.tittel.length > 14 ? 'text-lg' : a.tittel.length > 11 ? 'text-xl' : 'text-2xl'}`}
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
                        {v.ansikt && <Bilde id={v.ansikt} str={innerHeight < 460 ? 34 : 46} />}
                        <span className="flex-1">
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
                <Bilde id={v.slekt.leder.ansikt} str={40} />
                <span className="min-w-0 flex-1">
                    <span className="block truncate">
                        {v.slekt.leder.navn} {v.slekt.navn}
                    </span>
                    <span className="block text-sm font-bold">{v.grad}</span>
                </span>
            </span>
            <Omdomme v={v} />
            <span className="mt-1 block text-sm font-bold tabular-nums">
                Du har funnet {v.byer[0]} av {v.byer[1]} byer
            </span>
            {v.ledig && (
                <span className="mt-1 block rounded-lg bg-[#ffc928] px-2 py-0.5 text-sm font-extrabold">
                    {v.ledig} vil jobbe for deg
                </span>
            )}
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
                            <span className="flex items-center gap-1.5">
                                {x.navn}
                                {x.rival && (
                                    <span
                                        className="h-3 w-3 rounded-full border-2 border-[#38220f]"
                                        style={{ background: x.rival.farge }}
                                        title={`${x.rival.navn} selger også her`}
                                        role="img"
                                        aria-label={`${x.rival.navn} selger også her`}
                                    />
                                )}
                            </span>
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

type Fane = 'huset' | 'slekta' | 'andre' | 'hjelpere';
/** Siden om handelshuset: det eleven har oppnådd, de andre handelshusene, og hjelperne. */
export function Handelshus({ v, mark, scene }: { v: VerdenHud; mark: number; scene: Hent }) {
    const [fane, setFane] = useState<Fane>('huset');
    const smal = erSmal();
    const faner: [Fane, string][] = [
        ['huset', smal ? 'Ditt hus' : 'Handelshuset ditt'],
        ['slekta', smal ? 'Slekta' : 'Slekta di'],
        ['andre', smal ? 'De andre' : `De andre (${v.rivaler.length})`],
        ['hjelpere', 'Hjelpere'],
    ];
    return (
        <Ark navn="Handelshuset ditt" bredde="max-w-4xl">
            <div className="flex items-center justify-between gap-x-2 gap-y-2">
                <div className="flex flex-wrap gap-1.5" role="tablist">
                    {faner.map(([id, navn]) => (
                        <button
                            key={id}
                            type="button"
                            role="tab"
                            aria-selected={fane === id}
                            onClick={() => setFane(id)}
                            className={`relative rounded-full border-2 px-4 py-1.5 text-lg font-extrabold max-sm:px-2.5 max-sm:py-1 max-sm:text-base ${FOKUS} ${fane === id ? 'border-[#38220f] bg-[#38220f] text-[#fffdf6]' : 'border-[#8a6535] bg-[#fffaf0] hover:brightness-105'}`}
                        >
                            {navn}
                            {id === 'hjelpere' && v.ledig && (
                                <span
                                    className="absolute -right-1 -top-1 h-4 w-4 rounded-full border-2 border-[#38220f] bg-[#ffc928]"
                                    role="img"
                                    aria-label="Noen vil jobbe for deg"
                                />
                            )}
                        </button>
                    ))}
                </div>
                <button
                    type="button"
                    autoFocus
                    aria-label="Tilbake til spillet"
                    onClick={() => scene()?.hus(false)}
                    className={smal ? `rounded-full bg-[#2a2833] p-2 text-white ${FOKUS}` : HOVED}
                >
                    {smal ? <X size={22} aria-hidden /> : 'Tilbake til spillet'}
                </button>
            </div>
            {fane === 'huset' ? (
                <Husfane v={v} scene={scene} />
            ) : fane === 'slekta' ? (
                <Slektsfane s={v.slekt} scene={scene} />
            ) : fane === 'andre' ? (
                <Rivalfane v={v} mark={mark} scene={scene} />
            ) : (
                <Hjelpefane v={v} mark={mark} scene={scene} />
            )}
        </Ark>
    );
}
function Husfane({ v, scene }: { v: VerdenHud; scene: Hent }) {
    const a = v.ambisjon;
    return (
        <div className="mt-4 grid gap-x-6 gap-y-4 md:grid-cols-2">
            <div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-lg font-extrabold">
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
                                <div className="nv-tittel text-2xl leading-none">{a.tittel}</div>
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
                <Kronike v={v} />
            </div>
        </div>
    );
}

/** Krøniken: ett kapittel for hver leder, med det nyeste øverst. */
function Kronike({ v }: { v: VerdenHud }) {
    const { slekt: s, logg } = v;
    const ledere = [
        ...s.tidligere,
        { navn: s.leder.navn, ansikt: s.leder.ansikt, fra: s.fra, til: null },
    ];
    const kapitler = ledere
        .map((l, n) => ({ ...l, n, linjer: logg.filter((x) => (x.leder ?? 0) === n).reverse() }))
        .reverse();
    return (
        <>
            <h3 className="text-lg font-extrabold">Krøniken om familien {s.navn}</h3>
            {!logg.length && (
                <p className="text-base font-bold leading-snug">
                    Her skrives det viktigste som skjer.
                </p>
            )}
            <div className="mt-1 max-h-[380px] overflow-y-auto pr-2">
                {kapitler.map((k) => (
                    <section key={k.n} className="mb-3">
                        <div className="sticky top-0 flex items-center gap-2.5 border-b-2 border-[#8a6535] bg-[#f6e6c2] py-1.5">
                            <Bilde id={k.ansikt} str={38} />
                            <div className="leading-tight">
                                <div className="nv-tittel text-xl leading-none">{k.navn}</div>
                                <div className="text-sm font-bold tabular-nums">
                                    {k.til === null
                                        ? `Leder siden ${k.fra}`
                                        : `${k.fra} til ${k.til}. Etterlot seg ${k.bygg} bygg i ${k.byer} byer`}
                                </div>
                            </div>
                        </div>
                        <ol className="mt-1.5 text-base font-semibold leading-snug">
                            {k.linjer.map((l, i) => (
                                <li key={k.linjer.length - i} className="mb-1.5 flex gap-3">
                                    <span className="font-extrabold tabular-nums">
                                        {VERDENSAAR + l.aar}
                                    </span>
                                    {l.tekst}
                                </li>
                            ))}
                        </ol>
                    </section>
                ))}
            </div>
        </>
    );
}

function Slektning({ p, rolle, str = 56 }: { p: Slektsperson; rolle: string; str?: number }) {
    return (
        <div className="flex items-center gap-3">
            <Bilde id={p.ansikt} str={str} />
            <div className="min-w-0 flex-1">
                <div className={`nv-tittel leading-none ${str > 60 ? 'text-3xl' : 'text-xl'}`}>
                    {p.navn}
                </div>
                <div className="text-base font-extrabold leading-tight">
                    {rolle}, {p.alder ? `${p.alder} år` : 'født i år'}
                </div>
                {p.lynne && (
                    <div className="text-sm font-bold leading-snug">
                        <span className="text-[#17653a]">{p.lynne}:</span> {p.evne}
                    </div>
                )}
            </div>
        </div>
    );
}
function Slektsfane({ s, scene }: { s: VerdenHud['slekt']; scene: Hent }) {
    const kort = 'rounded-2xl border-2 border-[#8a6535] bg-[#fffaf0] p-3';
    return (
        <div className="mt-3 grid gap-x-6 gap-y-3 md:grid-cols-2">
            <div className="flex flex-col gap-3">
                <h3 className="text-lg font-extrabold">Familien {s.navn}</h3>
                <div className={kort}>
                    <Slektning
                        p={s.leder}
                        rolle={s.aar ? `Har ledet huset i ${s.aar} år` : 'Ny leder'}
                        str={76}
                    />
                    {s.kanGi && (
                        <button
                            type="button"
                            onClick={() => scene()?.giSeg()}
                            className={`mt-2 w-full rounded-full border-2 border-[#8a6535] px-3 py-1.5 text-base font-extrabold hover:bg-[#e6cf9f] ${FOKUS}`}
                        >
                            La en ny leder ta over
                        </button>
                    )}
                </div>
                {s.make ? (
                    <div className={kort}>
                        <Slektning p={s.make} rolle="Gift med lederen" />
                    </div>
                ) : (
                    <p className="text-base font-bold leading-snug">
                        {s.leder.navn} er ikke gift. Uten barn tar en niese eller nevø over en dag.
                    </p>
                )}
            </div>
            <div className="flex flex-col gap-3">
                <h3 className="text-lg font-extrabold">Barna</h3>
                {s.barn.length ? (
                    s.barn.map((b) => (
                        <div key={b.navn} className={kort}>
                            <Slektning
                                p={b}
                                rolle={
                                    b.lynne
                                        ? 'Har vært i lære'
                                        : b.alder < 3
                                          ? 'Ligger i vogga'
                                          : 'Leker på kaia'
                                }
                            />
                        </div>
                    ))
                ) : (
                    <p className="text-base font-bold leading-snug">
                        Ingen barn ennå. Når de blir elleve, velger du hva de skal lære.
                    </p>
                )}
                {s.tidligere.length > 0 && (
                    <>
                        <h3 className="text-lg font-extrabold">De som ledet huset før</h3>
                        <ul className="flex flex-wrap gap-x-4 gap-y-2">
                            {s.tidligere.map((p) => (
                                <li key={p.fra} className="flex items-center gap-2">
                                    <Bilde id={p.ansikt} str={40} />
                                    <span className="text-base font-extrabold leading-tight">
                                        {p.navn}
                                        <span className="block text-sm font-bold tabular-nums">
                                            {p.fra} til {p.til}
                                        </span>
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </div>
        </div>
    );
}

const HUMOR = { 1: '#17653a', 0: '#6b431c', [-1]: '#a01414' } as Record<number, string>;
/** Portrettet av en leder, med ring i fargen til huset. */
function Leder({ id, farge, str }: { id: string; farge: string; str: number }) {
    return (
        <span className="shrink-0 rounded-full border-4" style={{ borderColor: farge }}>
            <Bilde id={id} str={str} />
        </span>
    );
}
function Rivalfane({ v, mark, scene }: { v: VerdenHud; mark: number; scene: Hent }) {
    if (!v.rivaler.length)
        return (
            <p className="mt-4 text-lg font-bold leading-snug">
                Foreløpig er det bare deg som handler her. Men ryktet om byene sprer seg, og flere
                kjøpmenn kommer nok snart.
            </p>
        );
    return (
        <>
            <p className="mt-3 text-base font-bold leading-snug">
                De selger til de samme folkene som deg, og da faller prisen. Trykk på huset deres i
                en by for å kjøpe det eller lage en avtale.
            </p>
            <ul className="mt-3 grid gap-3 md:grid-cols-2">
                {v.rivaler.map((r) => (
                    <li
                        key={r.id}
                        className="flex flex-col gap-2 rounded-2xl border-2 border-[#8a6535] bg-[#fffaf0] p-3"
                    >
                        <div className="flex items-center gap-3">
                            <Leder id={`r-${r.id}`} farge={r.farge} str={56} />
                            <div className="min-w-0 flex-1">
                                <div className="nv-tittel text-2xl leading-none">{r.navn}</div>
                                <div className="text-base font-extrabold leading-tight">
                                    {r.leder}
                                </div>
                                <div className="text-sm font-bold leading-snug">{r.lynne}</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 text-base font-extrabold">
                            <span style={{ color: HUMOR[r.smil] }}>{r.forhold}</span>
                            <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#e0cb9c]">
                                <span
                                    className="block h-full transition-[width] duration-500"
                                    style={{
                                        width: `${r.varme * 100}%`,
                                        background: HUMOR[r.smil],
                                    }}
                                />
                            </span>
                        </div>
                        <ul className="flex flex-wrap gap-1.5">
                            {r.hus.map((h) => (
                                <li
                                    key={h.by}
                                    className="flex items-center gap-1 rounded-full bg-[#efdcb2] py-0.5 pl-1 pr-2.5 text-sm font-bold"
                                >
                                    <Vareikon vare={h.vare} str={24} />
                                    {h.by}
                                </li>
                            ))}
                        </ul>
                        {r.gave !== null && (
                            <button
                                type="button"
                                disabled={mark < r.gave}
                                onClick={() => scene()?.gave(r.id)}
                                className={`mt-auto flex items-center justify-center gap-2 rounded-full border-2 border-[#8a6535] px-3 py-1.5 text-base font-extrabold ${FOKUS} ${mark < r.gave ? 'bg-[#dcc696]' : 'bg-[#fffaf0] hover:bg-[#e6cf9f]'}`}
                            >
                                <Gift size={18} aria-hidden />
                                Send en gave for {r.gave} mark
                            </button>
                        )}
                    </li>
                ))}
            </ul>
        </>
    );
}
const ORDRE: [NonNullable<VerdenHud['regioner'][number]['ordre']>, string][] = [
    ['skip', 'Kjøp skip der det er fullt'],
    ['alt', 'Bygg ut alt som lønner seg'],
    ['fri', 'Ta fri'],
];
function Hjelpefane({ v, mark, scene }: { v: VerdenHud; mark: number; scene: Hent }) {
    return (
        <>
            <p className="mt-3 text-base font-bold leading-snug">
                En hjelper passer på byene i en del av verden, så du slipper å gjøre alt selv. De
                bruker aldri mer enn en femdel av pengene dine på én ting.
            </p>
            <ul className="mt-3 grid gap-3 md:grid-cols-2">
                {v.regioner.map((r) => (
                    <li
                        key={r.id}
                        className={`flex flex-col gap-2 rounded-2xl border-2 p-3 ${r.ordre || r.kan ? 'border-[#8a6535] bg-[#fffaf0]' : 'border-dashed border-[#b79a68]'}`}
                    >
                        <div className="flex items-center gap-3">
                            <Leder
                                id={r.ansikt}
                                farge={r.ordre && r.ordre !== 'fri' ? '#1d7a45' : '#b79a68'}
                                str={56}
                            />
                            <div className="min-w-0 flex-1">
                                <div className="nv-tittel text-2xl leading-none">{r.hvem}</div>
                                <div className="text-base font-extrabold leading-tight">
                                    {r.navn}
                                </div>
                                <div className="text-sm font-bold leading-snug">{r.om}</div>
                            </div>
                        </div>
                        {r.ordre ? (
                            <>
                                <div className="flex flex-col gap-1" role="radiogroup">
                                    {ORDRE.map(([id, tekst]) => (
                                        <button
                                            key={id}
                                            type="button"
                                            role="radio"
                                            aria-checked={r.ordre === id}
                                            onClick={() => scene()?.ordre(r.id, id)}
                                            className={`flex items-center gap-2 rounded-xl border-2 px-3 py-1 text-left text-base font-bold ${FOKUS} ${r.ordre === id ? 'border-[#1d7a45] bg-[#e4efd2]' : 'border-[#d9c08c] hover:bg-[#f3e6c4]'}`}
                                        >
                                            <span
                                                className={`h-4 w-4 rounded-full border-2 border-[#6b431c] ${r.ordre === id ? 'bg-[#1d7a45]' : 'bg-[#fffaf0]'}`}
                                            />
                                            {tekst}
                                        </button>
                                    ))}
                                </div>
                                <p className="text-sm font-bold tabular-nums">
                                    Har ordnet {r.gjort} ting for {r.brukt} mark. Lønn: {r.lonn}{' '}
                                    mark i året.
                                </p>
                            </>
                        ) : r.kan ? (
                            <button
                                type="button"
                                disabled={mark < r.pris}
                                onClick={() => scene()?.ansett(r.id)}
                                className={`mt-auto rounded-full px-4 py-2 text-base font-bold ${FOKUS} ${mark < r.pris ? 'bg-[#dcc696]' : 'bg-[#38220f] text-[#fffdf6] hover:bg-[#54361b]'}`}
                            >
                                Ansett for {r.pris} mark, og {r.lonn} i året
                            </button>
                        ) : (
                            <p className="mt-auto text-base font-bold leading-snug">
                                {r.med[0] < r.med[1]
                                    ? `Vil jobbe for deg når du handler i ${r.med[1]} byer her. Nå er det ${r.med[0]}.`
                                    : 'Vil jobbe for deg når du kjenner sju byer.'}
                            </p>
                        )}
                    </li>
                ))}
            </ul>
        </>
    );
}

/** Huset til et annet handelshus i en by, og det eleven kan gjøre med det. */
export function Rivalkort({
    r,
    mark,
    scene,
    klasse,
    stil,
}: {
    r: NonNullable<VerdenHud['rival']>;
    mark: number;
    scene: Hent;
    klasse: string;
    stil?: { left: number; top: number };
}) {
    const lav = innerHeight < 460;
    const valg: ['kjop' | 'avtale' | 'krig', string, string, number, boolean][] = [
        ['kjop', 'Kjøp huset', 'Da blir tomta ledig', r.kjop, true],
        [
            'avtale',
            'Lag en avtale',
            r.ro !== null
                ? 'Dere har en avtale nå'
                : r.vil
                  ? `De selger ingenting i ${r.by} i tre år`
                  : 'De er for sinte til å snakke med deg',
            r.avtale,
            r.vil && r.ro === null && r.krig === null,
        ],
        [
            'krig',
            'Selg billigere enn dem',
            r.krig !== null
                ? 'Dere holder på nå'
                : lav
                  ? 'Kanskje gir de opp'
                  : 'Prisen faller i et år. Kanskje gir de opp',
            r.krigpris,
            r.krig === null,
        ],
    ];
    const igjen = r.krig ?? r.ro;
    return (
        <div
            className={`nv-papir nv-brev rounded-2xl p-3 ${klasse}`}
            style={stil}
            role="dialog"
            aria-label={r.navn}
        >
            <button
                type="button"
                aria-label="Lukk"
                onClick={() => scene()?.avbryt()}
                className={`absolute right-1.5 top-1.5 rounded-full p-1.5 hover:bg-[#e6cf9f] ${FOKUS}`}
            >
                <X size={20} aria-hidden />
            </button>
            <div className="flex items-center gap-3 pr-7">
                <Leder id={`r-${r.id}`} farge={r.farge} str={lav ? 36 : 52} />
                <div>
                    <div className="nv-tittel text-2xl leading-none">{r.navn}</div>
                    {!lav && (
                        <div className="text-base font-extrabold leading-tight">{r.leder}</div>
                    )}
                    <div className="text-sm font-extrabold" style={{ color: HUMOR[r.smil] }}>
                        {r.forhold}
                    </div>
                </div>
            </div>
            <div className="mt-2 flex items-center gap-2 text-base font-bold leading-snug">
                <Vareikon vare={r.vare} str={32} />
                {r.ro === null
                    ? `Selger ${VARENAVN[r.vare]} her. Da får du mindre for din.`
                    : `Selger ikke ${VARENAVN[r.vare]} så lenge avtalen varer.`}
            </div>
            {igjen !== null && (
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#e0cb9c]">
                    <div
                        className="h-full"
                        style={{
                            width: `${igjen * 100}%`,
                            background: r.krig === null ? '#1d7a45' : '#a01414',
                        }}
                    />
                </div>
            )}
            <div className="mt-2.5 flex flex-col gap-1.5">
                {valg.map(([id, navn, hjelp, pris, kan]) => {
                    const ok = kan && mark >= pris;
                    return (
                        <button
                            key={id}
                            type="button"
                            disabled={!ok}
                            onClick={() => scene()?.rivalvalg(id)}
                            className={`flex items-center justify-between gap-2 rounded-xl border-2 border-[#8a6535] px-3 text-left ${lav ? 'py-0.5' : 'py-1.5'} ${FOKUS} ${ok ? 'bg-[#fffaf0] transition-transform hover:translate-x-1' : 'bg-[#dcc696]'}`}
                        >
                            <span>
                                <span className="block text-base font-extrabold leading-tight">
                                    {navn}
                                </span>
                                <span className="block text-sm font-bold leading-snug">
                                    {hjelp}
                                </span>
                            </span>
                            {kan && (
                                <span className="whitespace-nowrap text-base font-extrabold tabular-nums">
                                    {pris} mark
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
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
