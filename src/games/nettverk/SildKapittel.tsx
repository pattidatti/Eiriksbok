import { useEffect, useRef, useState } from 'react';
import {
    ArrowLeft,
    ArrowRight,
    ArrowUp,
    BookOpen,
    Check,
    Coins,
    Crown,
    Flame,
    House,
    Minus,
    Music,
    Package,
    Plus,
    Route,
    Shield,
    Skull,
    Star,
    X,
    ZoomIn,
    ZoomOut,
} from 'lucide-react';
import { Knapper, Kort } from './Deler';
import { BI, erSmal, erStaaende, funnklasse, HOVED, RUND, useSkjerm } from './klasser';
import { BYGG, type Byggslag, type SildVare, TALL, type Tilstand, VARENAVN } from './sild';
import { DELER, varer } from './sildDeler';
import { KARTSKRIFT } from './hansaKart';
import { SildScene, type SildHud } from './sildScene';
import { lagreReise, lesReise } from './sildLagring';
import { Bestillinger, Byvenn, Post, Vennerad } from './Folk';
import { funnI } from './funn';
import { Bokknapp, Funnkort, Reisebok, Turkort } from './Reise';
import { Vareikon } from './Vareikon';
import { Veiknapp, Veiliste } from './Veier';
import { aapneVerden, lagreVerden } from './verden/lagring';
import { STARTOPPDRAG } from './verden/verden';
import type { Grunn } from './verden/storby';
import { VerdenScene } from './verden/verdenScene';
import {
    Ambisjon,
    Byggverk,
    Handelshus,
    Hendelse,
    Husknapp,
    Pil,
    Prisliste,
    Rivalkort,
    Speid,
    Svar,
    Velg,
    Virker,
} from './verden/VerdenUi';

// Knappene og kortene i den rolige utgaven av Hansaen. Reglene står i sild.ts, tegningen i sildScene.ts.

/** Hva som går inn og hva som kommer ut. */
function Oppskrift({ slag }: { slag: Byggslag }) {
    const b = BYGG[slag];
    if (!b.ut) return null;
    return (
        <span className="flex items-center gap-1 text-sm font-bold">
            {b.inn.map((v) => (
                <span key={v} className="flex items-center">
                    <Vareikon vare={v} str={24} />
                    <span className="sr-only">{VARENAVN[v]}</span>
                </span>
            ))}
            {b.inn.length > 0 && <span aria-label="blir til">→</span>}
            <Vareikon vare={b.ut} str={24} />
            {VARENAVN[b.ut]}
        </span>
    );
}

const AARSTIDER = ['Vinter', 'Vår', 'Sommer', 'Høst'];

/** Kortet nederst på en telefon som står, og ved siden av det det gjelder på en som ligger. */
const ark = (x: number, brev = false) =>
    `max-w-none overflow-y-auto overscroll-contain ${
        erStaaende()
            ? 'absolute inset-x-2 bottom-2 mx-auto max-h-[52%] max-w-[520px]'
            : `absolute z-[2] h-fit ${brev ? 'top-2 max-h-[calc(100%-16px)] w-[370px]' : 'top-[72px] max-h-[calc(100%-80px)] w-[332px]'} ${x > window.innerWidth / 2 ? 'left-2' : 'right-2'}`
    }`;

/** Lukker et kort på en liten skjerm, der det ikke alltid er noe ledig sted å trykke ved siden av. */
function Lukk({ scene }: { scene: () => SildScene | null }) {
    if (!erSmal()) return null;
    return (
        <button
            type="button"
            onClick={() => scene()?.avbryt()}
            aria-label="Lukk"
            className="float-right -mr-1 -mt-1 rounded-full p-2 hover:bg-[#e6cf9f] focus-visible:outline-4 focus-visible:outline-[#2a2833]"
        >
            <X size={22} aria-hidden />
        </button>
    );
}

function Topp({ hud }: { hud: SildHud }) {
    const smal = erSmal();
    const d = hud.dag;
    const tid = d < 0.16 || d > 0.92 ? 0 : d < 0.42 ? 1 : d < 0.58 ? 2 : 3;
    return (
        <div
            className={`nv-papir pointer-events-none rounded-2xl ${smal ? 'w-[172px] px-2.5 py-1' : 'absolute left-3 top-3 flex items-center gap-4 px-4 py-2'}`}
        >
            {smal && (
                <div className="flex items-center justify-between text-lg font-extrabold leading-6 tabular-nums">
                    <span className="flex items-center gap-1">
                        <Coins
                            key={hud.mark}
                            size={18}
                            className="nv-penger text-[#b9770a]"
                            aria-hidden
                        />
                        {hud.mark}
                        <span className="text-xs">mark</span>
                    </span>
                    <span className="text-xs">{hud.aarstall}</span>
                </div>
            )}
            <div className={smal ? '' : 'w-40'}>
                <div
                    className={`flex justify-between text-lg font-extrabold leading-tight tabular-nums ${smal ? 'hidden' : ''}`}
                >
                    <span>{hud.aarstall}</span>
                    <span>{AARSTIDER[tid]}</span>
                </div>
                <div className="relative mt-1 h-2.5 overflow-hidden rounded-full bg-[#e0cb9c]">
                    {hud.soner.map((z) => (
                        <div
                            key={z.fra}
                            className="absolute inset-y-0"
                            style={{
                                left: `${z.fra * 100}%`,
                                width: `${(z.til - z.fra) * 100}%`,
                                background: z.farge,
                            }}
                        />
                    ))}
                    <div
                        className="absolute inset-y-0 w-1.5 bg-[#38220f]"
                        style={{ left: `${hud.dag * 97}%` }}
                    />
                </div>
                <div
                    className={`mt-0.5 whitespace-nowrap font-bold tabular-nums ${smal ? 'text-xs' : 'text-sm'}`}
                >
                    {hud.neste.tekst} {hud.neste.sek} s
                </div>
            </div>
            <div
                className={`flex items-center gap-1.5 text-2xl font-extrabold tabular-nums ${smal ? 'hidden' : ''}`}
            >
                <Coins key={hud.mark} size={24} className="nv-penger text-[#b9770a]" aria-hidden />
                {hud.mark} mark
            </div>
        </div>
    );
}

function Oppdrag({ o, kapittel }: { o: NonNullable<SildHud['oppdrag']>; kapittel: number }) {
    const antall = kapittel ? DELER[kapittel - 1].oppdrag.length : STARTOPPDRAG;
    if (erSmal())
        return (
            <div
                key={o.nr}
                className="nv-papir nv-aar pointer-events-none order-last min-w-0 basis-full rounded-2xl px-3 py-1 sm:order-none sm:max-w-[420px] sm:flex-1 sm:basis-0"
            >
                <div className="flex items-baseline justify-between gap-2">
                    <span className="nv-tittel truncate text-lg leading-6">{o.tittel}</span>
                    <span className="whitespace-nowrap text-xs font-bold">
                        Oppdrag {o.nr}/{antall}
                    </span>
                </div>
                <div className="flex items-center gap-2 text-sm font-bold leading-tight">
                    <span className="flex-1">{o.tekst}</span>
                    <span className="font-extrabold tabular-nums">
                        {o.naa}/{o.maal}
                    </span>
                </div>
                <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-[#e0cb9c]">
                    <div
                        className="h-full bg-[#1d7a45] transition-[width] duration-300"
                        style={{ width: `${(o.naa / o.maal) * 100}%` }}
                    />
                </div>
            </div>
        );
    return (
        <div
            key={o.nr}
            className="nv-papir nv-aar pointer-events-none w-[236px] rounded-2xl px-4 py-3"
        >
            <div className="text-sm font-bold">
                {kapittel ? `Kapittel ${kapittel}` : 'Kom i gang'} · Oppdrag {o.nr} av {antall}
            </div>
            <div className="nv-tittel text-2xl leading-tight">{o.tittel}</div>
            <div className="text-base font-bold leading-snug">{o.tekst}</div>
            <div className="mt-2 flex items-center gap-2">
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-[#e0cb9c]">
                    <div
                        className="h-full bg-[#1d7a45] transition-[width] duration-300"
                        style={{ width: `${(o.naa / o.maal) * 100}%` }}
                    />
                </div>
                <span className="text-base font-extrabold tabular-nums">
                    {o.naa}/{o.maal}
                </span>
            </div>
        </div>
    );
}

/** Kampen mellom byene og kongen, med det flåten trenger for å holde ut. */
function Kongen({ k }: { k: NonNullable<SildHud['kongen']> }) {
    if (k.fred) return null;
    const pil = k.retning < 0 ? 'minker' : k.retning > 0 ? 'vokser' : 'er på topp';
    return (
        <div className="nv-papir pointer-events-none w-[236px] rounded-2xl px-4 py-3">
            <div className="flex items-baseline justify-between">
                <span className="nv-tittel text-2xl leading-tight">Kongens makt</span>
                <span className="text-lg font-extrabold tabular-nums">{k.makt}</span>
            </div>
            <div className="relative mt-1 h-4 overflow-hidden rounded-full bg-[#e0cb9c]">
                <div
                    className="h-full bg-[#b3301e] transition-[width] duration-500"
                    style={{ width: `${k.makt}%` }}
                />
                <div
                    className="absolute inset-y-0 w-0.5 bg-[#38220f]"
                    style={{ left: `${k.grense}%` }}
                />
            </div>
            <div className="mt-1 text-sm font-bold">
                {k.kogger === 0
                    ? 'Skipene hans tar varer i Øresund'
                    : k.sulten
                      ? 'Vokser: flåten har ikke korn'
                      : `Makta ${pil}`}
            </div>
            {k.kogger > 0 && (
                <div className="mt-1 flex justify-between text-base font-bold tabular-nums">
                    <span>
                        Flåte {k.kogger}/{k.maks}
                    </span>
                    <span className={k.korn < 3 ? 'text-[#a01414]' : ''}>Korn {k.korn}</span>
                </div>
            )}
        </div>
    );
}

/** Sjørøverne i Østersjøen: ett merke for hvert skip som er igjen i farvannet. */
function Sjorovere({
    v,
    mark,
    send,
}: {
    v: NonNullable<SildHud['rovere']>;
    mark: number;
    send: (farvann: string) => void;
}) {
    return (
        <div className="nv-papir w-[236px] rounded-2xl px-4 py-3">
            <div className="nv-tittel text-2xl leading-tight">Sjørøvere</div>
            <ul className="mt-1 flex flex-col gap-1.5">
                {v.farvann.map((w) => (
                    <li
                        key={w.id}
                        className="flex flex-wrap items-center justify-between text-base font-bold"
                    >
                        {w.navn}
                        {w.skip ? (
                            <span className="flex gap-1" role="img" aria-label={`${w.skip} skip`}>
                                {Array.from({ length: Math.max(v.maks, w.skip) }, (_, i) => (
                                    <span
                                        key={i}
                                        className={`h-3.5 w-2.5 rounded-sm ${i < w.skip ? 'bg-[#2f2925]' : 'bg-[#e0cb9c]'}`}
                                    />
                                ))}
                            </span>
                        ) : (
                            <span className="flex items-center gap-1 text-[#17653a]">
                                <Check size={18} strokeWidth={4} aria-hidden />
                                Fritt
                            </span>
                        )}
                        {w.skip > 0 && w.vei && (
                            <button
                                type="button"
                                disabled={mark < v.vaktpris}
                                onClick={() => send(w.id)}
                                title={`Passer på veien ${w.vei}`}
                                className="mt-1 flex w-full items-center justify-between gap-1 rounded-full border-2 border-[#8a6535] bg-[#fffaf0] px-3 py-1 text-sm font-extrabold hover:brightness-105 focus-visible:outline-4 focus-visible:outline-[#2a2833] disabled:opacity-50"
                            >
                                <span className="flex items-center gap-1.5">
                                    <Shield size={16} strokeWidth={2.5} aria-hidden />
                                    Send vakt
                                    <span className="sr-only"> til {w.navn}</span>
                                </span>
                                <span className="tabular-nums">
                                    {v.vaktpris ? `${v.vaktpris} mark` : 'Gratis'}
                                </span>
                            </button>
                        )}
                    </li>
                ))}
            </ul>
            <div className="mt-1 text-sm font-bold">
                {v.betalt
                    ? `De lar deg være i ${v.betalt} sekunder`
                    : v.vakter
                      ? `Du har vaktskip på ${v.vakter} ${v.vakter === 1 ? 'vei' : 'veier'}`
                      : 'De tar halve lasten på skip uten vakt'}
            </div>
        </div>
    );
}

/** Ekstramålene. De ligger bak en knapp til oppdragene er løst, og helt i øst, der lista ville dekket Novgorod. */
function Bragder({ hud, neste, bare }: { hud: SildHud; neste: () => void; bare?: boolean }) {
    const [aapen, setAapen] = useState(false);
    const knapp = !bare && (!!hud.oppdrag || DELER[hud.kapittel - 1].id === 'pels');
    const vis = aapen || !knapp;
    const klare = hud.bragder.filter((b) => b.klar).length;
    // Det er mange mål mot slutten. Da vises de som er igjen, og ikke flere enn det er plass til
    const igjen =
        hud.bragder.length > 4 ? hud.bragder.filter((b) => !b.klar).slice(0, 4) : hud.bragder;
    return (
        <div className="flex flex-col items-end gap-2">
            {!bare && !hud.oppdrag && hud.kapittel < DELER.length && (
                <button
                    type="button"
                    onClick={neste}
                    className="nv-valgt flex w-[236px] items-center justify-between gap-2 rounded-2xl px-4 py-3 text-left text-lg font-extrabold leading-tight hover:brightness-105 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#2a2833]"
                >
                    Videre til kapittel {hud.kapittel + 1}
                    <ArrowRight size={22} aria-hidden />
                </button>
            )}
            {knapp && (
                <button
                    type="button"
                    aria-expanded={vis}
                    onClick={() => setAapen(!aapen)}
                    className="nv-papir flex items-center gap-1.5 rounded-full px-3 py-1.5 text-base font-bold hover:brightness-105 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#2a2833]"
                >
                    <Star size={18} className="text-[#b9770a]" aria-hidden />
                    Ekstramål {klare}/{hud.bragder.length}
                </button>
            )}
            {vis && (
                <div className="nv-papir w-[236px] rounded-2xl px-4 py-3">
                    {!knapp && (
                        <div className="nv-tittel text-2xl">
                            Ekstramål {klare}/{hud.bragder.length}
                        </div>
                    )}
                    <ul className="flex flex-col gap-2">
                        {igjen.map((b) => (
                            <li key={b.tittel} className="flex gap-2 leading-snug">
                                <span
                                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-[#6b431c] ${b.klar ? 'bg-[#1d7a45] text-white' : 'bg-[#fffaf0]'}`}
                                >
                                    {b.klar && (
                                        <Check size={14} strokeWidth={4} aria-label="Nådd" />
                                    )}
                                </span>
                                <span>
                                    <span className="block text-base font-extrabold">
                                        {b.tittel}
                                    </span>
                                    <span className="block text-sm font-bold">{b.tekst}</span>
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

/** Hva folk trenger før byen kan vokse, og knappen som får den til å gjøre det. */
function Vekst({
    by,
    mark,
    voks,
}: {
    by: NonNullable<SildHud['by']>;
    mark: number;
    voks: () => void;
}) {
    if (!by.behov.length && !by.senere)
        return (
            <div className="nv-papir rounded-2xl px-4 py-2 text-base font-bold">
                {by.navn} er blitt en storby!
            </div>
        );
    const rad = mark >= by.vokspris;
    return (
        <div className="nv-papir rounded-2xl px-4 py-3">
            <div className="flex items-baseline justify-between">
                <span className="nv-tittel text-xl leading-tight">
                    {by.klar ? 'Klar til å vokse!' : 'Folk trenger'}
                </span>
                <span className="text-sm font-bold">
                    {by.nivaa ? `Trinn ${by.nivaa}` : 'Liten by'}
                </span>
            </div>
            {!by.klar &&
                by.behov.map((x) => (
                    <div key={x.vare} className="mt-1 flex items-center gap-2">
                        <Vareikon vare={x.vare} str={24} />
                        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#e0cb9c]">
                            <div
                                className="h-full bg-[#1d7a45] transition-[width] duration-300"
                                style={{ width: `${Math.min(1, x.antall / x.maal) * 100}%` }}
                            />
                        </div>
                        <span className="text-sm font-extrabold tabular-nums">
                            <span className="sr-only">{VARENAVN[x.vare]} </span>
                            {Math.min(x.maal, Math.floor(x.antall))}/{x.maal}
                        </span>
                    </div>
                ))}
            {by.senere && (
                <p className="mt-1 text-sm font-bold leading-snug">
                    {by.behov.length ? 'Resten' : 'Det'} byen trenger for å vokse, kan du ikke lage
                    ennå. Det kommer senere.
                </p>
            )}
            {by.klar && (
                <button
                    type="button"
                    disabled={!rad}
                    onClick={voks}
                    className={`mt-2 flex w-full items-center justify-center gap-2 rounded-full px-3 py-2 text-base font-extrabold focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#2a2833] ${rad ? 'nv-puls bg-[#1d7a45] text-white hover:brightness-110' : 'bg-[#dcc696]'}`}
                >
                    <ArrowUp size={22} strokeWidth={3} className="shrink-0" aria-hidden />
                    <span className="leading-tight">
                        La byen vokse
                        <span className="block text-sm">
                            {rad ? `${by.vokspris} mark` : `Du mangler ${by.vokspris - mark} mark`}
                        </span>
                    </span>
                </button>
            )}
        </div>
    );
}

function Lager(p: {
    by: NonNullable<SildHud['by']>;
    mark: number;
    ut: () => void;
    voks: () => void;
    /** Viser hvem som kjøper varen. Bare i den åpne verdenen. */
    pris?: (v: SildVare) => void;
}) {
    const { by, ut, pris } = p;
    // Mange varer på en lav skjerm: da står de to og to uten navn, så ingen havner under kanten
    const smal = erSmal();
    const staaende = smal && erStaaende();
    const tett = smal || by.lager.length * 34 + 430 > window.innerHeight;
    return (
        <div
            className={
                staaende
                    ? 'grid max-h-[270px] grid-cols-[auto_1fr] items-start gap-1.5 overflow-y-auto [&>*:nth-child(n+3)]:col-span-2'
                    : smal
                      ? 'absolute bottom-2 left-2 top-[72px] flex w-[220px] flex-col gap-1.5 overflow-y-auto'
                      : 'absolute bottom-3 left-3 top-[104px] flex w-[236px] flex-col gap-2 overflow-y-auto'
            }
        >
            <button
                type="button"
                onClick={ut}
                className="nv-papir flex items-center gap-2 rounded-full px-4 py-2 text-lg font-bold hover:brightness-105 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#2a2833]"
            >
                <ArrowLeft size={20} aria-hidden /> Til kartet
            </button>
            <Vekst by={by} mark={p.mark} voks={p.voks} />
            <div className={`nv-papir rounded-2xl ${smal ? 'px-3 py-2' : 'px-4 py-3'}`}>
                <div>
                    <div className={`nv-tittel leading-tight ${smal ? 'text-2xl' : 'text-3xl'}`}>
                        {by.navn}
                    </div>
                    <div className="text-sm font-bold">Plass til {by.plass} av hver vare</div>
                    {by.toll > 0 && (
                        <div className="text-sm font-bold text-[#a01414]">
                            Byen tar {by.toll} % av salget i toll
                        </div>
                    )}
                    {by.venn && <Byvenn id={by.venn} />}
                </div>
                {by.lager.length === 0 && (
                    <p className="text-base leading-snug">Tomt. Bygg noe på en ledig tomt.</p>
                )}
                {by.lager.length > 0 && !tett && (
                    <div className="mt-1 flex gap-1 text-xs font-bold text-[#6b431c]" aria-hidden>
                        <span className="flex-1">Vare</span>
                        <span>{by.lager.some((x) => x.kjoper !== null) && 'Folk betaler'}</span>
                        <span className="w-9 text-right">Lager</span>
                    </div>
                )}
                {tett && (
                    <p className="text-xs font-bold text-[#17653a]">
                        Grønt tall: mark folk betaler
                    </p>
                )}
                {tett && (
                    <ul
                        className={`mt-1 grid gap-y-1 ${staaende ? 'grid-cols-4 gap-x-3 sm:grid-cols-6' : 'grid-cols-2 gap-x-3'}`}
                    >
                        {by.lager.map((x) => (
                            <li key={x.vare}>
                                <button
                                    type="button"
                                    disabled={!pris}
                                    onClick={() => pris?.(x.vare)}
                                    title={VARENAVN[x.vare]}
                                    className="flex w-full items-center gap-1 rounded text-base font-extrabold leading-none tabular-nums enabled:hover:bg-[#efdcb2] enabled:max-lg:py-0.5 focus-visible:outline-4 focus-visible:outline-[#2a2833]"
                                >
                                    <Vareikon vare={x.vare} str={24} />
                                    <span className="sr-only">{VARENAVN[x.vare]}</span>
                                    {x.antall}
                                    {x.kjoper !== null && (
                                        <span
                                            className={`ml-auto whitespace-nowrap text-sm font-bold ${x.sperret ? 'text-[#a01414] line-through' : 'text-[#17653a]'}`}
                                        >
                                            <Pil pil={x.pil} />
                                            {x.kjoper}
                                            <span className="sr-only"> mark</span>
                                        </span>
                                    )}
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
                {(tett ? [] : by.lager).map((x) => (
                    <button
                        key={x.vare}
                        type="button"
                        disabled={!pris}
                        onClick={() => pris?.(x.vare)}
                        title={pris && 'Se hvem som kjøper'}
                        className="-mx-1.5 mt-0.5 flex w-[calc(100%+12px)] items-center gap-2 rounded-lg px-1.5 py-0.5 text-left enabled:hover:bg-[#efdcb2] focus-visible:outline-4 focus-visible:outline-[#2a2833]"
                    >
                        <Vareikon vare={x.vare} str={24} />
                        <div className="flex-1">
                            <div className="flex items-baseline gap-1 text-base font-bold leading-tight">
                                <span className="flex-1">{VARENAVN[x.vare]}</span>
                                {x.kjoper !== null && (
                                    <span
                                        className={`whitespace-nowrap text-sm tabular-nums ${x.sperret ? 'text-[#a01414] line-through' : 'text-[#17653a]'}`}
                                        title={by.toll > 0 ? 'Du får etter toll' : 'Folk betaler'}
                                    >
                                        <Pil pil={x.pil} /> {x.kjoper} mark
                                    </span>
                                )}
                                <span className="w-5 text-right tabular-nums">{x.antall}</span>
                            </div>
                            <div className="h-1 overflow-hidden rounded-full bg-[#e0cb9c]">
                                <div
                                    className="h-full bg-[#38220f]"
                                    style={{ width: `${(x.antall / by.plass) * 100}%` }}
                                />
                            </div>
                        </div>
                    </button>
                ))}
            </div>
            {by.sparer && (
                <p className="nv-papir rounded-2xl px-4 py-2 text-base font-bold leading-snug">
                    Folk sparer korn til vinteren
                </p>
            )}
        </div>
    );
}

/**
 * Legger et kort ved siden av det eleven trykket på: til høyre, venstre, under eller over, der det dekker minst
 * av det andre på skjermen.
 */
function plasser(
    p: { x: number; y: number },
    b: number,
    h: number,
    luft: number,
    iBy: boolean,
    unna: { x: number; y: number }[] = []
) {
    const [w, hh] = [window.innerWidth, window.innerHeight];
    // Tida og pengene, knappene, oppdraget og beskjeden. Inne i byen også lista til venstre
    const opptatt = [
        [0, 0, iBy ? 256 : 390, iBy ? hh : 100],
        [w - 330, 0, 330, 66],
        [w - 256, 66, 256, 190],
        [w / 2 - 320, hh - 76, 640, 76],
        ...[p, ...unna].map((q) => [q.x - 45, q.y - 40, 90, 80]),
    ];
    const steder = [
        [p.x + luft, p.y - h / 2],
        [p.x - luft - b, p.y - h / 2],
        [p.x - b / 2, p.y + luft * 0.7],
        [p.x - b / 2, p.y - luft * 0.7 - h],
    ].map(([x, y]) => {
        const left = Math.max(12, Math.min(w - b - 12, x));
        const top = Math.max(76, Math.min(hh - h - 16, y));
        const dekker = opptatt.reduce(
            (sum, [x0, y0, b0, h0]) =>
                sum +
                Math.max(0, Math.min(left + b, x0 + b0) - Math.max(left, x0)) *
                    Math.max(0, Math.min(top + h, y0 + h0) - Math.max(top, y0)),
            0
        );
        return { left, top, dekker };
    });
    return steder.reduce((a, x) => (x.dekker < a.dekker ? x : a));
}

/** Det som er godt eller dårlig med å bygge akkurat her. */
function Grunner({ g, kort }: { g?: Grunn[]; kort?: boolean }) {
    if (!g?.length) return null;
    return (
        <span className={`flex flex-col ${kort ? '' : 'mt-1.5 gap-0.5'}`}>
            {g.map((x) => (
                <span
                    key={x.id}
                    className={`flex items-center gap-1 text-sm font-bold leading-tight ${x.god ? 'text-[#17653a]' : 'text-[#a01414]'}`}
                >
                    {x.god ? (
                        <ArrowUp size={14} strokeWidth={3} aria-hidden />
                    ) : (
                        <Flame size={14} strokeWidth={2.6} aria-hidden />
                    )}
                    {x.tekst}
                </span>
            ))}
        </span>
    );
}

function Tomt(p: {
    tomt: NonNullable<SildHud['tomt']>;
    mark: number;
    tilKontor: number | null;
    scene: () => SildScene | null;
}) {
    const { bygg, valg, x, y } = p.tomt;
    const bredde = 340;
    // Radene blir lavere når det er mange av dem på en lav skjerm, så alle er synlige
    const antall = valg.length + (p.tilKontor === null ? 0 : 1);
    const smal = erSmal();
    const rad = smal ? 52 : Math.max(44, Math.min(62, (window.innerHeight - 156) / antall - 6));
    // Er det farlig å bygge her uansett hva, sies det én gang øverst
    const fare = valg.filter((v) => v.grunner?.some((x) => x.id === 'fare')).length > 1;
    const synes = (g?: Grunn[]) => g?.filter((x) => !fare || x.id !== 'fare');
    const ekstra = valg.reduce((n, v) => n + (synes(v.grunner)?.length ?? 0) * 18, fare ? 40 : 0);
    const hoyde = Math.min(
        window.innerHeight - 92,
        bygg ? 260 : 64 + antall * (rad + 6) + (rad < 56 ? ekstra : 0)
    );
    const { left, top } = plasser({ x, y }, bredde, hoyde, 100, true);
    // Å rive kan ikke angres, så eleven må trykke to ganger
    const [river, setRiver] = useState(false);
    return (
        <div
            className={`nv-papir rounded-2xl p-3 ${smal ? ark(x) : 'absolute'}`}
            style={
                smal
                    ? undefined
                    : {
                          left,
                          top,
                          width: bredde,
                          maxHeight: window.innerHeight - 88,
                          overflowY: 'auto',
                      }
            }
            role="dialog"
            aria-label={bygg ? BYGG[bygg.slag].navn : 'Hva vil du bygge?'}
        >
            <Lukk scene={p.scene} />
            {bygg ? (
                <>
                    <div className="nv-tittel text-2xl">{BYGG[bygg.slag].navn}</div>
                    <Oppskrift slag={bygg.slag} />
                    <Grunner g={p.tomt.grunner} />
                    <p className="mt-1 text-base leading-snug">{BYGG[bygg.slag].tekst}</p>
                    <p className="mt-1 text-base font-bold leading-snug">{bygg.status}</p>
                    {bygg.flid !== null && (
                        <div className="mt-1.5 flex items-center gap-2 text-sm font-bold">
                            <span>I arbeid {bygg.flid} % av tida</span>
                            <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#e0cb9c]">
                                <span
                                    className={`block h-full ${bygg.flid < 40 ? 'bg-[#a8412a]' : 'bg-[#1d7a45]'}`}
                                    style={{ width: `${bygg.flid}%` }}
                                />
                            </span>
                        </div>
                    )}
                    <div className="mt-2 flex flex-wrap gap-2">
                        {bygg.utvid !== null && (
                            <button
                                type="button"
                                disabled={p.mark < bygg.utvid}
                                onClick={() => p.scene()?.utvid()}
                                className={`rounded-full px-4 py-1.5 text-base font-bold focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#2a2833] ${p.mark < bygg.utvid ? 'bg-[#dcc696]' : 'bg-[#38220f] text-[#fffdf6] hover:bg-[#54361b]'}`}
                            >
                                {bygg.slag === 'katedral' ? 'Bygg videre' : 'Utvid'} for{' '}
                                {bygg.utvid} mark
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => (river ? p.scene()?.riv() : setRiver(true))}
                            className={`rounded-full border-2 px-3 py-1 text-base font-bold focus-visible:outline-4 focus-visible:outline-[#2a2833] ${river ? 'border-[#a01414] bg-[#a01414] text-white hover:brightness-110' : 'border-[#8a6535] hover:bg-[#e6cf9f]'}`}
                        >
                            {river ? `Ja, riv og få ${bygg.riv} mark` : 'Riv'}
                        </button>
                    </div>
                    {bygg.utvid !== null && (
                        <p className="mt-1 text-sm font-bold">
                            {bygg.slag === 'lager'
                                ? `Utvidelsen gir plass til ${TALL.lagerhus} mer.`
                                : bygg.slag === 'katedral'
                                  ? 'Hvert trinn gjør kirken større.'
                                  : 'Et større bygg arbeider nesten dobbelt så fort.'}
                        </p>
                    )}
                </>
            ) : (
                <>
                    <div className="nv-tittel mb-1 text-2xl">
                        {p.tomt.bydel ? `Bygg ${p.tomt.bydel}` : 'Hva vil du bygge?'}
                    </div>
                    {!valg.length && p.tilKontor === null && (
                        <p className="text-base font-bold leading-snug">{p.tomt.ingenting}</p>
                    )}
                    {fare && (
                        <p className="-mt-1 mb-1.5 flex items-center gap-1 text-sm font-bold text-[#a01414]">
                            <Flame size={15} strokeWidth={2.6} aria-hidden />
                            Smia ved siden av kan sette fyr på det du bygger.
                        </p>
                    )}
                    <div
                        className={`clear-both ${smal && erStaaende() ? 'grid gap-1.5 sm:grid-cols-2' : 'flex flex-col gap-1.5'}`}
                    >
                        {valg.map(({ slag, pris, grunner }) => {
                            const b = BYGG[slag];
                            const raad = p.mark >= pris;
                            return (
                                <button
                                    key={slag}
                                    type="button"
                                    disabled={!raad}
                                    title={b.tekst}
                                    onClick={() => p.scene()?.bygg(slag)}
                                    className={`flex items-center gap-2 rounded-xl border-2 border-[#8a6535] px-2 text-left focus-visible:outline-4 focus-visible:outline-[#2a2833] ${raad ? 'bg-[#fffaf0] transition-transform hover:translate-x-1' : 'bg-[#dcc696]'}`}
                                    style={{ minHeight: rad }}
                                >
                                    <Vareikon bygg={slag} str={Math.min(54, rad - 6)} />
                                    <span className="flex-1">
                                        <span className="block text-lg font-extrabold leading-tight">
                                            {b.navn}
                                        </span>
                                        {b.ut ? (
                                            <Oppskrift slag={slag} />
                                        ) : (
                                            <span className="text-sm font-bold">
                                                {slag === 'lager'
                                                    ? `Plass til ${TALL.lagerhus} mer`
                                                    : slag === 'kontor'
                                                      ? 'Du slipper tollen her'
                                                      : slag === 'verft'
                                                        ? 'Av 3 ved og 3 klede'
                                                        : slag === 'katedral'
                                                          ? 'Bygges i tre trinn'
                                                          : slag === 'boder'
                                                            ? 'Folk handler oftere'
                                                            : 'Folk betaler mer'}
                                            </span>
                                        )}
                                        <Grunner g={synes(grunner)} kort />
                                    </span>
                                    <span className="text-right text-lg font-extrabold leading-none tabular-nums">
                                        {pris}
                                        <span className="block text-sm font-bold">mark</span>
                                    </span>
                                </button>
                            );
                        })}
                        {p.tilKontor !== null && (
                            <div
                                className="flex items-center gap-2 rounded-xl border-2 border-dashed border-[#8a6535] px-2"
                                style={{ height: rad }}
                            >
                                <span className="opacity-60">
                                    <Vareikon bygg="kontor" str={Math.min(54, rad - 6)} />
                                </span>
                                <span className="flex-1">
                                    <span className="block text-lg font-extrabold leading-tight">
                                        Kontor
                                    </span>
                                    <span className="text-sm font-bold">
                                        Selg {varer(p.tilKontor!)} til i byen først
                                    </span>
                                </span>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}

function Vei({ hud, scene }: { hud: SildHud; scene: () => SildScene | null }) {
    const v = hud.vei!;
    // Kortet kommer der eleven slapp, og ikke oppå veien
    const { left, top } = plasser(v, 270, 116 + v.valg.length * 94, 60, false, [
        v.fra,
        { x: (v.x + v.fra.x) / 2, y: (v.y + v.fra.y) / 2 },
    ]);
    return (
        <div
            className={erSmal() ? ark(v.x) : 'absolute'}
            style={erSmal() ? undefined : { left, top }}
        >
            <div
                className={`nv-papir rounded-2xl p-4 ${erSmal() ? '' : 'w-[270px]'}`}
                role="dialog"
                aria-label="Velg vei"
            >
                <div className="nv-tittel text-center text-2xl">
                    {v.navn[0]} - {v.navn[1]}
                </div>
                <div className="mt-2 flex flex-wrap justify-center gap-2">
                    {v.valg.map((x) => {
                        const rad = hud.mark >= x.pris;
                        return (
                            <button
                                key={x.slag}
                                type="button"
                                disabled={!rad}
                                onClick={() => scene()?.koble(x.slag)}
                                className={`w-full rounded-xl border-2 border-[#8a6535] px-4 py-2 text-left focus-visible:outline-4 focus-visible:outline-[#2a2833] ${rad ? 'bg-[#fffaf0] hover:brightness-105' : 'bg-[#dcc696]'}`}
                            >
                                <span className="flex justify-between text-lg font-extrabold">
                                    {x.slag === 'land' ? 'Landevei' : 'Sjøvei'}
                                    <span className="tabular-nums">{x.pris} mark</span>
                                </span>
                                <span className="block text-base leading-snug">
                                    {x.slag === 'land' ? 'Vogn' : 'Skip'} med plass til {x.last}{' '}
                                    varer. Turen tar {x.tid} sekunder.
                                </span>
                            </button>
                        );
                    })}
                    <button
                        type="button"
                        onClick={() => scene()?.avbryt()}
                        className="rounded-full px-4 py-2 text-base font-bold underline underline-offset-4"
                    >
                        Avbryt
                    </button>
                </div>
            </div>
        </div>
    );
}

const funnplass = (f: { x: number; y: number }) => plasser(f, 310, 250, 42, false);

function Ruta({ hud, scene }: { hud: SildHud; scene: () => SildScene | null }) {
    const r = hud.rute!;
    const navn = r.slag === 'land' ? (r.antall === 1 ? 'vogn' : 'vogner') : 'skip';
    const hoyde = 185 + Math.ceil(r.varer.length / 6) * 44 + (r.farlig.length || r.vakt ? 80 : 0);
    const { left, top } = plasser(r, 270, hoyde, 50, false);
    return (
        <div
            className={`nv-papir rounded-2xl p-3 ${erSmal() ? ark(r.x) : 'absolute w-[270px]'}`}
            style={erSmal() ? undefined : { left, top }}
            role="dialog"
            aria-label={`Veien ${r.navn.join(' - ')}`}
        >
            <Lukk scene={scene} />
            <div className="nv-tittel text-xl">{r.navn.join(' - ')}</div>
            <div className="mt-1 flex items-center gap-2">
                <button
                    type="button"
                    className={`${RUND} disabled:opacity-50`}
                    disabled={r.antall < 2}
                    onClick={() => scene()?.farkost(-1)}
                    aria-label="Selg én"
                >
                    <Minus size={20} />
                </button>
                <span className="flex-1 text-center text-lg font-extrabold tabular-nums">
                    {r.antall} {navn}
                </span>
                <button
                    type="button"
                    className={`${RUND} disabled:opacity-50`}
                    disabled={hud.mark < r.pris || r.antall >= 6}
                    onClick={() => scene()?.farkost(1)}
                    aria-label="Kjøp én til"
                >
                    <Plus size={20} />
                </button>
            </div>
            <p className="mt-1 text-center text-base font-bold">En til koster {r.pris} mark</p>
            {r.fylt !== null && (
                <p className="text-center text-sm font-bold">
                    {r.fylt > 85
                        ? 'De går fulle. Her trengs det flere.'
                        : r.fylt < 35
                          ? 'De går nesten tomme.'
                          : `De er ${r.fylt} % fulle i snitt.`}
                </p>
            )}
            {r.vakt ? (
                <p className="mt-2 flex items-center justify-center gap-1.5 text-base font-bold text-[#17653a]">
                    <Shield size={18} strokeWidth={2.5} aria-hidden />
                    Vaktskipet passer på
                </p>
            ) : (
                r.farlig.length > 0 && (
                    <button
                        type="button"
                        disabled={hud.mark < r.vaktpris}
                        onClick={() => scene()?.vakt()}
                        className={`mt-2 w-full rounded-xl border-2 border-[#8a6535] px-3 py-1.5 text-left focus-visible:outline-4 focus-visible:outline-[#2a2833] ${hud.mark < r.vaktpris ? 'bg-[#dcc696]' : 'bg-[#fffaf0] hover:brightness-105'}`}
                    >
                        <span className="flex items-center justify-between text-base font-extrabold">
                            <span className="flex items-center gap-1.5">
                                <Shield size={18} strokeWidth={2.5} aria-hidden />
                                Kjøp vaktskip
                            </span>
                            <span className="tabular-nums">
                                {r.vaktpris ? `${r.vaktpris} mark` : 'Gratis'}
                            </span>
                        </span>
                        <span className="block text-sm font-bold leading-snug">
                            Sjørøvere ved {r.farlig.join(', ').replace(/, ([^,]*)$/, ' og $1')}
                        </span>
                    </button>
                )
            )}
            {r.varer.length > 0 && (
                <>
                    <p className="mt-2 text-sm font-bold">Trykk på varene som ikke skal være med</p>
                    <div className="mt-1 flex flex-wrap gap-1">
                        {r.varer.map((x) => (
                            <button
                                key={x.vare}
                                type="button"
                                aria-pressed={!x.av}
                                aria-label={VARENAVN[x.vare]}
                                title={VARENAVN[x.vare]}
                                onClick={() => scene()?.veksle(x.vare)}
                                className={`relative rounded-lg border-2 p-1 focus-visible:outline-4 focus-visible:outline-[#2a2833] ${x.av ? 'border-[#b89a66] bg-[#dcc696]' : 'border-[#8a6535] bg-[#fffaf0]'}`}
                            >
                                <span className={x.av ? 'block opacity-40' : 'block'}>
                                    <Vareikon vare={x.vare} str={26} />
                                </span>
                                {x.av && (
                                    <X
                                        size={26}
                                        strokeWidth={3}
                                        className="absolute inset-1 text-[#a01414]"
                                        aria-hidden
                                    />
                                )}
                            </button>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}

function Musikknapp({ scene }: { scene: () => SildScene | null }) {
    const [paa, setPaa] = useState(() => scene()?.lyd.musikkPaa ?? true);
    return (
        <button
            type="button"
            className={`${RUND} relative`}
            aria-label={paa ? 'Slå av musikken' : 'Slå på musikken'}
            title="Musikk"
            onClick={() => {
                const m = scene()?.lyd;
                m?.byttMusikk();
                setPaa(m?.musikkPaa ?? true);
            }}
        >
            <Music size={20} className={paa ? '' : 'opacity-40'} />
            {!paa && <span className="absolute h-0.5 w-6 rotate-45 bg-current" aria-hidden />}
        </button>
    );
}

function Rapport({ tekst, lukk }: { tekst: string; lukk: () => void }) {
    return (
        <div
            className={`nv-papir nv-aar rounded-2xl px-4 py-3 ${erSmal() ? ark(0) : 'absolute bottom-20 right-3 w-[300px]'}`}
        >
            <div className="nv-tittel text-2xl leading-tight">Slik gikk det</div>
            <p className="mt-1 text-base font-bold leading-snug">{tekst}</p>
            <button
                type="button"
                onClick={lukk}
                className="mt-2 rounded-full bg-[#38220f] px-4 py-1.5 text-base font-bold text-[#fffdf6] hover:bg-[#54361b] focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#2a2833]"
            >
                Greit
            </button>
        </div>
    );
}

/** Sluttkortet for et kapittel. Etter det siste vises hele reisen. */
function Slutt({
    hud,
    neste,
    videre,
    onMeny,
}: {
    hud: SildHud;
    neste: () => void;
    videre: () => void;
    onMeny: () => void;
}) {
    const d = DELER[hud.kapittel - 1];
    const f = hud.ferdig!;
    return (
        <Kort>
            <div className="text-base font-bold">Kapittel {hud.kapittel} er ferdig</div>
            <h2 className="nv-tittel text-4xl leading-tight">{d.slutt.tittel}</h2>
            {f.siste ? (
                <ol className="mx-auto mt-3 grid max-w-md grid-cols-2 gap-x-6 gap-y-1 text-left max-sm:grid-cols-1">
                    {DELER.map((x, i) => (
                        <li
                            key={x.id}
                            className="flex items-baseline justify-between text-base font-bold"
                        >
                            {x.tittel} <Stjerner antall={hud.stjerner[i] ?? 0} />
                        </li>
                    ))}
                </ol>
            ) : (
                <p className="nv-stjerner mt-1 text-5xl">
                    <Stjerner antall={f.stjerner} />
                </p>
            )}
            <p className="mt-1 text-lg font-bold">
                {f.siste
                    ? `Fra én skog til en hel handelsverden på ${hud.aar} år. Du har solgt ${f.solgt} varer.`
                    : `Det tok ${f.aar} år.`}
            </p>
            <Vennerad venner={hud.folk.venner} />
            <p className="mt-3 rounded-2xl bg-[#e6dfcc] p-4 text-left text-base leading-relaxed">
                {d.slutt.fakta}
            </p>
            {d.slutt.videre && (
                <p className="mt-3 text-lg font-bold leading-snug">{d.slutt.videre}</p>
            )}
            <div className="mt-4 flex flex-wrap justify-center gap-3">
                {!f.siste && (
                    <button type="button" className={HOVED} onClick={neste}>
                        Seil videre
                    </button>
                )}
                <button type="button" className={f.siste ? HOVED : BI} onClick={videre}>
                    {f.siste ? 'Bygg videre' : 'Bli her litt til'}
                </button>
                <button type="button" className={BI} onClick={onMeny}>
                    Til startsiden
                </button>
            </div>
        </Kort>
    );
}

export function Stjerner({ antall }: { antall: number }) {
    return (
        <span role="img" aria-label={`${antall} av 3 stjerner`} className="whitespace-nowrap">
            <span className="text-[#b9770a]">{'★'.repeat(antall)}</span>
            <span className="text-[#cdb27a]">{'★'.repeat(3 - antall)}</span>
        </span>
    );
}

/** Navnet på kapittelet, mens kameraet glir ut over det nye kartet. */
function Kapitteltittel({ nr, tittel }: { nr: number; tittel: string }) {
    return (
        <div className="pointer-events-none absolute inset-x-0 top-[24%] flex justify-center">
            <div
                key={nr}
                className="nv-kapittel nv-papir mx-3 rounded-2xl px-12 py-5 text-center max-sm:px-6"
            >
                <div className="text-lg font-bold">{nr ? `Kapittel ${nr}` : 'Året er 1340'}</div>
                <div className="nv-tittel text-6xl leading-none max-sm:text-4xl">{tittel}</div>
            </div>
        </div>
    );
}

/** Merker på rad under oppdraget på en liten skjerm. Trykk på ett, så kommer kortet det står for. */
function Merker({ hud, scene }: { hud: SildHud; scene: () => SildScene | null }) {
    const [vis, setVis] = useState<string | null>(null);
    const { best, venner, brev } = hud.folk;
    const klare = hud.bragder.filter((b) => b.klar).length;
    const merker = [
        hud.kongen &&
            !hud.kongen.fred && { id: 'kongen', ikon: Crown, tekst: `Kongen ${hud.kongen.makt}` },
        !!hud.rovere?.farvann.length && {
            id: 'rovere',
            ikon: Skull,
            tekst: `Sjørøvere ${hud.rovere.farvann.reduce((n, f) => n + f.skip, 0)}`,
        },
        best.length > 0 && {
            id: 'best',
            ikon: Package,
            tekst: best.map((b) => `${b.naa}/${b.maal}`).join(' · '),
            navn: 'Bestillinger',
        },
        (venner.length > 0 || brev || best.length > 0 || hud.funnet.length > 0) && {
            id: 'bok',
            ikon: BookOpen,
            tekst: `${venner.length + hud.funnet.length}`,
            navn: 'Reiseboka',
        },
        hud.antallVeier > 1 && {
            id: 'veier',
            ikon: Route,
            tekst: `${hud.antallVeier}`,
            navn: 'Alle veier',
        },
        !hud.verden && {
            id: 'maal',
            ikon: Star,
            tekst: `${klare}/${hud.bragder.length}`,
            navn: 'Ekstramål',
        },
        hud.verden &&
            !hud.oppdrag && {
                id: 'hus',
                ikon: House,
                tekst: `${hud.verden.byer[0]}/${hud.verden.byer[1]}`,
                navn: 'Handelshuset, byer funnet',
            },
    ].filter((x) => !!x);
    return (
        <>
            <div className="flex flex-wrap justify-end gap-1.5">
                {merker.map(({ id, ikon: Ikon, tekst, navn }) => (
                    <button
                        key={id}
                        type="button"
                        aria-expanded={id === 'bok' || id === 'veier' ? undefined : vis === id}
                        aria-label={navn && `${navn} ${tekst}`}
                        onClick={() => {
                            if (id === 'bok') scene()?.bok(true);
                            else if (id === 'veier') scene()?.veiliste(true);
                            else if (id === 'hus') (scene() as VerdenScene | null)?.hus(true);
                            else setVis(vis === id ? null : id);
                        }}
                        className={`flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-bold tabular-nums focus-visible:outline-4 focus-visible:outline-[#2a2833] ${vis === id ? 'nv-valgt' : 'nv-papir'}`}
                    >
                        <Ikon size={18} className="text-[#8a5510]" aria-hidden />
                        {tekst}
                    </button>
                ))}
                <button
                    type="button"
                    onClick={() => scene()?.oversikt()}
                    aria-label={hud.oversikt ? 'Vis kartet nærmere' : 'Vis hele kartet'}
                    className="nv-papir flex h-10 w-10 items-center justify-center rounded-full focus-visible:outline-4 focus-visible:outline-[#2a2833]"
                >
                    {hud.oversikt ? <ZoomIn size={20} /> : <ZoomOut size={20} />}
                </button>
            </div>
            <div className="flex max-h-[calc(100dvh-142px)] flex-col items-end gap-1.5 overflow-y-auto">
                {hud.verden?.hendelse && !vis && <Virker h={hud.verden.hendelse} />}
                {vis === 'kongen' && hud.kongen && <Kongen k={hud.kongen} />}
                {vis === 'rovere' && hud.rovere && (
                    <Sjorovere
                        v={hud.rovere}
                        mark={hud.mark}
                        send={(id) => scene()?.sendVakt(id)}
                    />
                )}
                {vis === 'best' && (
                    <Bestillinger hud={hud} avbestill={(id) => scene()?.avbestill(id)} />
                )}
                {vis === 'maal' && <Bragder hud={hud} neste={() => {}} bare />}
            </div>
        </>
    );
}

export function SildKapittel({
    onFerdig,
    onMeny,
    verden,
}: {
    /** Plassen den åpne verdenen lagres på. Uten den er det reisen med kapitler. */
    verden?: { plass: number; hopp: boolean };
    onFerdig?: (id: string, tittel: string, stjerner: number) => void;
    onMeny: () => void;
}) {
    const lerret = useRef<HTMLCanvasElement>(null);
    const scene = useRef<SildScene | VerdenScene | null>(null);
    const [iVerden] = useState(verden);
    const [hentVerden] = useState(
        () => () => (scene.current instanceof VerdenScene ? scene.current : null)
    );
    const [hud, setHud] = useState<SildHud | null>(null);
    const [hent] = useState(() => () => scene.current as SildScene | null);
    const meld = useRef(onFerdig);
    useEffect(() => {
        meld.current = onFerdig;
    });

    useEffect(() => {
        const l = lerret.current;
        if (!l) return;
        let av = false;
        let rydd = () => {};
        const begynn = () => {
            if (av) return;
            let s: SildScene | VerdenScene;
            if (iVerden) {
                const { plass, hopp } = iVerden;
                const lagre = (t: Tilstand) => {
                    if (!av) lagreVerden(plass, t);
                };
                const fro = Math.floor(Math.random() * 1e9);
                const v = new VerdenScene(l, aapneVerden(plass), setHud, lagre, { fro, hopp });
                v.paaNaadd = (id, tittel, trinn) => meld.current?.(`verden-${id}`, tittel, trinn);
                s = v;
            } else
                s = new SildScene(l, lesReise(), setHud, (t: Tilstand) => {
                    if (!av) lagreReise(t);
                });
            scene.current = s;
            if (import.meta.env.DEV) (window as unknown as { __nettverk?: unknown }).__nettverk = s;
            s.start();
            const tast = (e: KeyboardEvent) => {
                if (e.ctrlKey || e.metaKey) return;
                if (e.code === 'Escape') s.avbryt();
                else if (e.key === '+') s.zoomMed(1.4);
                else if (e.key === '-') s.zoomMed(1 / 1.4);
                else if (e.key === '0') s.visAlt();
            };
            window.addEventListener('keydown', tast);
            rydd = () => {
                window.removeEventListener('keydown', tast);
                s.dispose();
            };
        };
        // Kartet males i ett strekk. Vent på skrifta, og la ventebeskjeden vises først.
        const skrift = document.fonts?.load(`30px ${KARTSKRIFT}`) ?? Promise.resolve();
        const frist = new Promise((r) => setTimeout(r, 1500));
        void Promise.race([skrift, frist])
            .catch(() => {})
            .then(() => requestAnimationFrame(() => setTimeout(begynn)));
        return () => {
            rydd();
            av = true;
        };
    }, [iVerden]);
    const d = DELER[(hud?.kapittel || 1) - 1];
    const v = hud?.verden;
    const neste = () => scene.current?.neste();
    // Kapittelet teller i «Min læring» når sluttkortet kommer
    const stjerner = hud?.ferdig?.stjerner;
    useEffect(() => {
        if (stjerner) meld.current?.(d.id, d.tittel, stjerner);
    }, [stjerner, d]);

    const skjerm = useSkjerm();
    const smal = skjerm !== 'stor';
    const staaende = skjerm === 'staaende';
    const arkBrev = !!hud && (!!hud.folk.svar || !!hud.folk.brev?.aapent);
    /** På en liten skjerm er det plass til ett kort om gangen. */
    const iVeien =
        !!hud &&
        (arkBrev ||
            !!hud.tomt ||
            !!hud.vei ||
            !!hud.verden?.speid ||
            !!hud.verden?.pris ||
            (!hud.by && (!!hud.rute || !!hud.funn || !!hud.rapport)));
    const lager = hud?.by && (
        <Lager
            by={hud.by}
            mark={hud.mark}
            voks={() => scene.current?.voks()}
            pris={v && !hud.oppdrag ? (x) => hentVerden()?.visPris(x) : undefined}
            ut={() => scene.current?.gaaUt()}
        />
    );
    const post = hud && !hud.ferdig && !hud.vei && !hud.tomt && !(hud.tur && smal) && !hud.funn && (
        <Post
            hud={hud}
            ark={smal ? ark(0, true) : undefined}
            aapne={() => scene.current?.aapneBrev()}
            leggBort={() => scene.current?.aapneBrev(false)}
            lukk={() => scene.current?.lukkSvar()}
            lov={() => scene.current?.lov()}
            avslaa={() => scene.current?.avslaa()}
            velg={(nr) => scene.current?.velg(nr)}
        />
    );
    const tur = hud?.tur && !hud.ferdig && <Turkort tur={hud.tur} scene={hent} />;
    const melding = hud?.melding && (
        <p
            className="nv-beskjed mx-auto rounded-2xl px-4 py-2 text-center text-base font-bold leading-snug text-[#fffdf6]"
            aria-live="polite"
        >
            {hud.melding}
        </p>
    );

    return (
        <div className="nv-hansa absolute inset-0">
            <canvas
                ref={lerret}
                className="absolute inset-0 h-full w-full touch-none"
                aria-label={`Kart over ${hud ? Object.values(hud.bynavn).join(', ') : 'byene'}. Trykk på en by for å bygge der. Dra mellom byer for å lage en vei.`}
            />
            {!hud && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#d9bd84]">
                    <p className="nv-papir nv-tittel rounded-2xl px-8 py-4 text-3xl" role="status">
                        Tegner kartet ...
                    </p>
                </div>
            )}
            {hud?.tittel && !hud.ferdig && (
                <Kapitteltittel
                    nr={hud.kapittel}
                    tittel={v ? `Familien ${v.slekt.navn}` : hud.tittel}
                />
            )}
            {hud && !hud.bytter && (
                <>
                    {smal ? (
                        !hud.ferdig && (
                            <div className="pointer-events-none absolute inset-x-2 top-2 z-[1] flex flex-col gap-1.5 [&_button]:pointer-events-auto">
                                <div className="flex flex-wrap items-start justify-between gap-1.5">
                                    <Topp hud={hud} />
                                    {hud.oppdrag && (
                                        <Oppdrag o={hud.oppdrag} kapittel={hud.kapittel} />
                                    )}
                                    {v?.ambisjon && !hud.oppdrag && (
                                        <Ambisjon a={v.ambisjon} scene={hentVerden} />
                                    )}
                                    <Knapper scene={hent} onMeny={onMeny} smal>
                                        <Musikknapp scene={hent} />
                                    </Knapper>
                                </div>
                                {!v &&
                                    !hud.oppdrag &&
                                    !hud.ferdig &&
                                    hud.kapittel < DELER.length && (
                                        <button
                                            type="button"
                                            onClick={neste}
                                            className="nv-valgt flex items-center gap-2 self-end rounded-full px-4 py-2 text-base font-extrabold"
                                        >
                                            Videre til kapittel {hud.kapittel + 1}
                                            <ArrowRight size={20} aria-hidden />
                                        </button>
                                    )}
                                {!hud.by && !hud.ferdig && !iVeien && (
                                    <Merker hud={hud} scene={hent} />
                                )}
                            </div>
                        )
                    ) : (
                        <>
                            <Topp hud={hud} />
                            <Knapper scene={hent} onMeny={onMeny}>
                                <Musikknapp scene={hent} />
                            </Knapper>
                            <div className="absolute right-3 top-[68px] flex flex-col items-end gap-2">
                                {hud.oppdrag && <Oppdrag o={hud.oppdrag} kapittel={hud.kapittel} />}
                                {v?.ambisjon && !hud.oppdrag && (
                                    <Ambisjon a={v.ambisjon} scene={hentVerden} />
                                )}
                                {!hud.ferdig &&
                                    !hud.vei &&
                                    !(hud.by && (hud.folk.brev || hud.folk.svar)) && (
                                        <>
                                            <Bestillinger
                                                hud={hud}
                                                avbestill={(id) => scene.current?.avbestill(id)}
                                            />
                                            {hud.antallVeier > 1 && (
                                                <Veiknapp
                                                    hud={hud}
                                                    aapne={() => scene.current?.veiliste(true)}
                                                />
                                            )}
                                            {(hud.folk.venner.length > 0 ||
                                                hud.folk.brev ||
                                                hud.funnet.length > 0 ||
                                                hud.folk.best.length > 0) && (
                                                <Bokknapp
                                                    hud={hud}
                                                    aapne={() => scene.current?.bok(true)}
                                                />
                                            )}
                                            {!v && <Bragder hud={hud} neste={neste} />}
                                        </>
                                    )}
                            </div>
                            {v && !hud.oppdrag && !hud.by && (
                                <div className="absolute left-3 top-[104px] flex flex-col gap-2">
                                    <Husknapp v={v} scene={hentVerden} />
                                    {v.hendelse && <Virker h={v.hendelse} />}
                                    {!!hud.rovere?.farvann.length && (
                                        <Sjorovere
                                            v={hud.rovere}
                                            mark={hud.mark}
                                            send={(id) => scene.current?.sendVakt(id)}
                                        />
                                    )}
                                </div>
                            )}
                            {!v && hud.rovere && !hud.ferdig && !hud.by && (
                                <div className="absolute left-3 top-[104px]">
                                    <Sjorovere
                                        v={hud.rovere}
                                        mark={hud.mark}
                                        send={(id) => scene.current?.sendVakt(id)}
                                    />
                                </div>
                            )}
                            {hud.kongen && !hud.ferdig && !hud.by && (
                                <div className="absolute left-3 top-[104px]">
                                    <Kongen k={hud.kongen} />
                                </div>
                            )}
                            {lager}
                        </>
                    )}
                    {hud.rapport &&
                        !hud.by &&
                        !hud.vei &&
                        !hud.ferdig &&
                        !(smal && hud.rute) &&
                        !hud.folk.svar &&
                        !hud.folk.brev?.aapent && (
                            <Rapport
                                tekst={hud.rapport}
                                lukk={() => scene.current?.lukkRapport()}
                            />
                        )}
                    {(!smal || arkBrev) && post}
                    {hud.tomt && v?.rival && (
                        <Rivalkort
                            r={v.rival}
                            mark={hud.mark}
                            scene={hentVerden}
                            klasse={funnklasse(ark(v.rival.x))}
                            stil={smal ? undefined : plasser(v.rival, 320, 340, 90, true)}
                        />
                    )}
                    {hud.tomt && !v?.rival && (
                        <Tomt
                            key={hud.tomt.nr}
                            tomt={hud.tomt}
                            mark={hud.mark}
                            tilKontor={hud.by?.tilKontor ?? null}
                            scene={hent}
                        />
                    )}
                    {hud.vei && <Vei hud={hud} scene={hent} />}
                    {hud.rute && !hud.by && <Ruta hud={hud} scene={hent} />}
                    {smal ? (
                        !hud.ferdig &&
                        !iVeien && (
                            <div
                                className={`pointer-events-none absolute bottom-2 right-2 flex flex-col gap-1.5 [&_button]:pointer-events-auto ${hud.by && !staaende ? 'left-[236px]' : 'left-2'}`}
                            >
                                {post}
                                {melding}
                                {tur}
                                {staaende && lager}
                            </div>
                        )
                    ) : (
                        <>
                            {tur && (
                                <div className="absolute inset-x-0 bottom-4 flex justify-center px-4">
                                    {tur}
                                </div>
                            )}
                            {hud.melding && !hud.ferdig && !(hud.tomt && !hud.tomt.bygg) && (
                                <div
                                    className={`pointer-events-none absolute inset-x-0 flex justify-center px-4 ${tur ? 'bottom-24' : 'bottom-4'}`}
                                    aria-live="polite"
                                >
                                    <p className="nv-beskjed max-w-[820px] rounded-2xl px-5 py-2.5 text-center text-lg font-bold text-[#fffdf6]">
                                        {hud.melding}
                                    </p>
                                </div>
                            )}
                        </>
                    )}
                    {smal && !staaende && !hud.ferdig && !hud.tomt && !arkBrev && lager}
                    {hud.funn && !hud.by && !hud.ferdig && (
                        <Funnkort
                            f={hud.funn}
                            antall={hud.funnet.length}
                            alle={funnI(!!hud.verden).length}
                            lukk={() => scene.current?.lukkFunn()}
                            klasse={funnklasse(ark(hud.funn.x))}
                            stil={smal ? undefined : funnplass(hud.funn)}
                        />
                    )}
                    {v?.speid && !hud.by && (
                        <Speid
                            s={v.speid}
                            mark={hud.mark}
                            scene={hentVerden}
                            klasse={funnklasse(ark(v.speid.x))}
                            stil={smal ? undefined : plasser(v.speid, 310, 230, 42, false)}
                        />
                    )}
                    {v?.verk && !hud.tomt && (
                        <Byggverk
                            v={v.verk}
                            mark={hud.mark}
                            scene={hentVerden}
                            klasse={funnklasse(ark(v.verk.x))}
                            stil={smal ? undefined : plasser(v.verk, 310, 400, 100, true)}
                        />
                    )}
                    {v?.pris && hud.by && !hud.tomt && (
                        <Prisliste
                            p={v.pris}
                            by={hud.by}
                            scene={hentVerden}
                            klasse={
                                smal ? ark(0) : 'absolute left-[260px] top-[150px] z-[2] w-[300px]'
                            }
                        />
                    )}
                    {hud.folk.bok && <Reisebok hud={hud} scene={hent} />}
                    {hud.veier && <Veiliste hud={hud} scene={hent} />}
                    {v?.kort ? (
                        <Hendelse k={v.kort} scene={hentVerden} />
                    ) : v?.svar ? (
                        <Svar s={v.svar} scene={hentVerden} />
                    ) : v?.velg ? (
                        <Velg v={v.velg} scene={hentVerden} />
                    ) : (
                        v?.hus && <Handelshus v={v} mark={hud.mark} scene={hentVerden} />
                    )}
                    <p className="sr-only" aria-live="polite">
                        {hud.sagt}
                    </p>
                    {hud.ferdig && (
                        <Slutt
                            hud={hud}
                            neste={neste}
                            videre={() => scene.current?.spillVidere()}
                            onMeny={onMeny}
                        />
                    )}
                </>
            )}
        </div>
    );
}
