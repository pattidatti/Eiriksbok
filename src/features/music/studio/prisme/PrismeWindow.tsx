import { useEffect, useState, type PointerEvent, type ReactNode } from 'react';
import { Check, ChevronLeft, ChevronRight, Dices, Plus, RotateCcw, X } from 'lucide-react';
import { allUp } from '../keyboard';
import { drag } from '../hooks';
import { prismeOf } from '../engine';
import { TRACK_COLORS, type Project, type Track } from '../model';
import { useBackCloses, useLayoutKind } from '../screen';
import { findInstrument } from '../sounds';
import { get, set, useStudio } from '../store';
import { helpFor, SOURCE_HELP } from './help';
import { chooseSound, listen, madePatch, surpriseMe } from './play';
import { HeadButton, Unsafe } from './PrismeBox';
import { EnvView, FilterView, LfoView, WaveView } from './PrismeGraphs';
import { PrismeKeys } from './PrismeKeys';
import { PrismeKnob } from './PrismeKnob';
import { INK, sourceName } from './sources';
import { PRISME_GROUPS, PRISME_SOUNDS } from './presets';
import { LFO_SHAPES, longName, paramOf, PARAMS, type PrismePatch, type SourceId } from './spec';
import { link, load, nameMacro, put, setPrismeView, setShape, usePrisme, useWatch } from './state';

const SELECT =
    'focus-ring h-7 min-w-0 rounded-lg border-2 border-linje bg-side px-1 text-[max(var(--minst,13px),0.8125rem)] font-bold text-blekk pointer-coarse:h-10';

const close = () => setPrismeView({ open: null, armed: null });

/** Hele synthen i ett vindu over låta. Toppen av Studio er synlig, så låta kan gå imens. */
export function PrismeWindow({ project }: { project: Project }) {
    const open = usePrisme((s) => s.open);
    const track = project.tracks.find(({ id }) => id === open);
    const patch = track ? prismeOf(track) : null;
    useBackCloses(Boolean(patch), close);
    // Et spor som er slettet eller har fått en annen lyd, har ikke noe vindu.
    useEffect(() => {
        if (open && !patch) close();
    }, [open, patch]);
    return track && patch ? <Window project={project} track={track} patch={patch} /> : null;
}

interface PartProps {
    track: Track;
    patch: PrismePatch;
}

function Window({ project, track, patch }: PartProps & { project: Project }) {
    const layout = useLayoutKind();
    const wide = layout === 'bred';
    useWatch(track.id);
    // Bokstavene på tastaturet er tangenter så lenge vinduet er åpent.
    useEffect(() => {
        const before = get().keys;
        set({ keys: true, octave: findInstrument(track.sound).octave });
        const esc = (e: KeyboardEvent) => {
            if (e.key !== 'Escape' || get().menu) return;
            e.stopPropagation();
            if (usePrisme.getState().armed) setPrismeView({ armed: null });
            else close();
        };
        window.addEventListener('keydown', esc, true);
        return () => {
            window.removeEventListener('keydown', esc, true);
            allUp();
            set({ keys: before });
        };
        // Bare når vinduet åpnes for et spor.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [track.id]);
    // Går eleven videre til noe annet i Studio, er vinduet i veien.
    useEffect(
        () =>
            useStudio.subscribe((now, old) => {
                const same = (['view', 'panel', 'browser', 'trackId'] as const).every(
                    (id) => now[id] === old[id]
                );
                if (!same) close();
            }),
        []
    );
    const part = { track, patch };
    const { octave } = findInstrument(track.sound);
    const fold = layout === 'fold';

    return (
        <section
            aria-label="Prisme, hele synthen"
            data-prisme
            className="absolute inset-0 z-40 flex flex-col bg-side"
        >
            <Header {...part} />
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
                <div
                    className={`grid gap-2 ${wide ? 'grid-cols-[1fr_1fr_minmax(19rem,0.8fr)]' : layout === 'mobil' ? 'grid-cols-1' : 'grid-cols-2'}`}
                >
                    <div className="col-span-full empty:hidden">
                        <Unsafe />
                    </div>
                    <OscBox {...part} x="a" />
                    <OscBox {...part} x="b" />
                    <FilterBox {...part} />
                    <div
                        className={
                            wide ? 'col-span-2' : `col-span-full ${fold ? 'order-last' : ''}`
                        }
                    >
                        <MoveBox {...part} />
                    </div>
                    <EndBox {...part} />
                </div>
            </div>
            <footer className="shrink-0 border-t-2 border-linje bg-band">
                {!wide && <Help patch={patch} />}
                <div
                    className={`flex px-2 pb-1.5 ${layout === 'mobil' ? 'flex-col gap-1' : 'gap-3 pt-1.5'}`}
                >
                    <Macros {...part} />
                    <div className={`flex min-w-0 flex-1 ${layout === 'liggende' ? 'hidden' : ''}`}>
                        <PrismeKeys
                            project={project}
                            from={12 * (octave + 1) - (wide ? 12 : 0)}
                            octaves={wide ? 3 : layout === 'fold' ? 2 : 1}
                        />
                    </div>
                </div>
            </footer>
        </section>
    );
}

function Header({ track, patch }: PartProps) {
    const layout = useLayoutKind();
    const [mobile, wide] = [layout === 'mobil', layout === 'bred'];
    const at = PRISME_SOUNDS.findIndex(({ id }) => id === track.sound);
    const step = (by: number) => {
        const next = PRISME_SOUNDS[(at + by + PRISME_SOUNDS.length) % PRISME_SOUNDS.length];
        chooseSound(track.id, next.id);
    };
    const arrow =
        'pressable focus-ring grid size-8 shrink-0 place-items-center rounded-full bg-side text-blekk pointer-coarse:size-11';
    return (
        <header
            className={`flex min-h-11 shrink-0 items-center gap-1.5 py-1 ${mobile ? 'px-1.5' : 'px-3'} ${TRACK_COLORS[track.color]}`}
        >
            <h2 className={mobile ? 'sr-only' : 'mr-2 text-lg font-extrabold text-blekk'}>
                Prisme
            </h2>
            <button
                type="button"
                aria-label="Forrige lyd"
                onClick={() => step(-1)}
                className={arrow}
            >
                <ChevronLeft className="size-5" />
            </button>
            <select
                aria-label="Lyd"
                value={track.sound}
                onChange={(e) => chooseSound(track.id, e.target.value)}
                className={`${SELECT} h-8 border-side ${mobile ? 'flex-1' : 'w-44'}`}
            >
                {PRISME_GROUPS.map((group) => (
                    <optgroup key={group} label={group.replace('Prisme: ', '').toUpperCase()}>
                        {PRISME_SOUNDS.filter((s) => s.group === group).map(({ id, name }) => (
                            <option key={id} value={id}>
                                {name}
                            </option>
                        ))}
                    </optgroup>
                ))}
            </select>
            <button type="button" aria-label="Neste lyd" onClick={() => step(1)} className={arrow}>
                <ChevronRight className="size-5" />
            </button>
            <HeadButton
                onClick={() => surpriseMe(track)}
                title="Lag en tilfeldig lyd av samme slag"
            >
                <Dices className="size-4" /> {!mobile && 'Overrask meg'}
            </HeadButton>
            <HeadButton
                disabled={!track.prisme}
                onClick={() => {
                    load(track.id, undefined);
                    listen(track.id);
                }}
                title="Tilbake til slik lyden var"
            >
                <RotateCcw className="size-3.5" /> {!mobile && 'Nullstill'}
            </HeadButton>
            {wide && <Help patch={patch} />}
            <button
                type="button"
                aria-label="Lukk synthen"
                title="Lukk (Escape)"
                onClick={close}
                className="pressable focus-ring ml-auto grid size-8 shrink-0 place-items-center rounded-full bg-blekk text-white pointer-coarse:size-11"
            >
                <X className="size-5" />
            </button>
        </header>
    );
}

/** Knotten til en verdi, med det den trenger fra sporet. */
function K({ track, patch, id, label }: PartProps & { id: string; label?: string }) {
    return (
        <PrismeKnob
            id={id}
            trackId={track.id}
            patch={patch}
            rest={madePatch(track).values[id]}
            label={label}
            curved={Boolean(track.curves[`prisme.${id}`])}
        />
    );
}

/** Et valg med navn, til bølger, filtre og slikt. */
function Pick({
    track,
    patch,
    id,
    className = '',
}: PartProps & { id: string; className?: string }) {
    const p = paramOf(id);
    return (
        <select
            aria-label={longName(id)}
            value={Math.round(patch.values[id])}
            onFocus={() => setPrismeView({ at: id })}
            onPointerEnter={() => setPrismeView({ at: id })}
            onChange={(e) => put(track.id, id, Number(e.target.value))}
            className={`${SELECT} ${className}`}
        >
            {p.choices!.map((text, i) => (
                <option key={text} value={p.min + i}>
                    {text}
                </option>
            ))}
        </select>
    );
}

function Toggle({ track, patch, id, children }: PartProps & { id: string; children: ReactNode }) {
    const on = patch.values[id] > 0.5;
    return (
        <button
            type="button"
            aria-pressed={on}
            onClick={() => put(track.id, id, on ? 0 : 1)}
            className={`pressable focus-ring h-7 shrink-0 rounded-full px-3 text-[max(var(--minst,13px),0.8125rem)] font-extrabold pointer-coarse:h-10 ${on ? 'bg-aksent text-white' : 'bg-pille text-dempet'}`}
        >
            {children}
        </button>
    );
}

function Box({
    title,
    head,
    children,
}: {
    title?: ReactNode;
    head?: ReactNode;
    children: ReactNode;
}) {
    return (
        <section className="flex min-w-0 flex-col gap-1.5 rounded-rad bg-band p-2">
            <div className="flex min-h-7 items-center gap-2">
                {title}
                {head}
            </div>
            {children}
        </section>
    );
}
const Knobs = ({ children }: { children: ReactNode }) => (
    <div className="flex flex-wrap justify-between gap-y-1.5">{children}</div>
);

function OscBox({ track, patch, x }: PartProps & { x: 'a' | 'b' }) {
    const part = { track, patch };
    const off = patch.values[`${x}_pa`] < 0.5;
    return (
        <Box
            title={
                <Toggle {...part} id={`${x}_pa`}>
                    Bølge {x.toUpperCase()}
                </Toggle>
            }
            head={
                <>
                    <Pick {...part} id={`${x}_bolge`} className="flex-1" />
                    <Pick {...part} id={`${x}_boytype`} className="flex-1" />
                </>
            }
        >
            <div className={`flex flex-col gap-1.5 transition-opacity ${off ? 'opacity-45' : ''}`}>
                <WaveView patch={patch} x={x} className="h-24 [@media(max-height:700px)]:h-16" />
                <div className="grid grid-cols-5 justify-items-center gap-y-1">
                    {[
                        'form',
                        'boy',
                        'stem',
                        'spred',
                        'bred',
                        'niva',
                        'okt',
                        'halv',
                        'fin',
                        'side',
                    ].map((id) => (
                        <K key={id} {...part} id={`${x}_${id}`} />
                    ))}
                </div>
            </div>
        </Box>
    );
}

function FilterBox(part: PartProps) {
    return (
        <Box
            title={
                <Toggle {...part} id="f_pa">
                    Filter
                </Toggle>
            }
            head={
                <>
                    <Pick {...part} id="f_type" className="flex-1" />
                    <span className="flex gap-1" title="Hva som går gjennom filteret">
                        {(['a', 'b', 's', 'n'] as const).map((x) => (
                            <Route key={x} {...part} x={x} />
                        ))}
                    </span>
                </>
            }
        >
            <FilterView trackId={part.track.id} patch={part.patch} />
            <Knobs>
                {['f_apning', 'f_spiss', 'f_driv', 'f_miks'].map((id) => (
                    <K key={id} {...part} id={id} />
                ))}
            </Knobs>
            <Knobs>
                <span className="flex flex-col items-center gap-1">
                    <K {...part} id="sub_niva" />
                </span>
                <span className="flex flex-col justify-center gap-1">
                    <Pick {...part} id="sub_form" />
                    <Pick {...part} id="sub_okt" />
                </span>
                <K {...part} id="stoy_niva" />
                <span className="flex flex-col justify-center gap-1">
                    <Pick {...part} id="stoy_type" />
                </span>
            </Knobs>
        </Box>
    );
}

const ROUTES = { a: 'Bølge A', b: 'Bølge B', s: 'Subben', n: 'Støyen' };
function Route({ track, patch, x }: PartProps & { x: keyof typeof ROUTES }) {
    const on = patch.values[`f_${x}`] > 0.5;
    return (
        <button
            type="button"
            aria-pressed={on}
            title={`${ROUTES[x]} går ${on ? '' : 'ikke '}gjennom filteret`}
            aria-label={`${ROUTES[x]} gjennom filteret`}
            onClick={() => put(track.id, `f_${x}`, on ? 0 : 1)}
            className={`pressable focus-ring size-7 rounded-full text-[max(var(--minst,13px),0.8125rem)] font-extrabold pointer-coarse:size-9 ${on ? 'bg-blekk text-white' : 'bg-pille text-dempet'}`}
        >
            {{ a: 'A', b: 'B', s: 'S', n: 'N' }[x]}
        </button>
    );
}

/* --- Det som beveger knottene ------------------------------------------------------ */

/** En brikke eleven kan trykke på og koble, eller dra rett til en knott. */
function Chip({ track, patch, id, small }: PartProps & { id: SourceId; small?: boolean }) {
    const armed = usePrisme((s) => s.armed === id);
    const [at, setAt] = useState<{ x: number; y: number } | null>(null);
    const name = sourceName(id, patch.macros);
    const grab = (event: PointerEvent) => {
        event.preventDefault();
        event.stopPropagation();
        let goal: string | null = null;
        const light = (el: HTMLElement | null) => {
            document
                .querySelectorAll('[data-knott][data-over]')
                .forEach((k) => k.removeAttribute('data-over'));
            el?.setAttribute('data-over', '');
            goal = el?.dataset.knott ?? null;
        };
        drag(
            event,
            (_, __, e) => {
                setAt({ x: e.clientX, y: e.clientY });
                light(
                    document
                        .elementsFromPoint(e.clientX, e.clientY)
                        .map((el) => el.closest<HTMLElement>('[data-kan]'))
                        .find((el) => el && el.dataset.knott !== id) ?? null
                );
            },
            (moved) => {
                setAt(null);
                if (moved && goal) link(track.id, id, goal, 0.3);
                else if (!moved) setPrismeView({ armed: armed ? null : id });
                light(null);
            }
        );
    };
    return (
        <>
            <button
                type="button"
                aria-pressed={armed}
                onPointerDown={grab}
                onKeyDown={(e) => {
                    if (e.key !== 'Enter') return;
                    e.preventDefault();
                    setPrismeView({ armed: armed ? null : id });
                }}
                title={`Trykk her, og så på knottene ${name} skal bevege. Eller dra den dit.`}
                className={`studio-kilde pressable focus-ring flex h-7 shrink-0 cursor-grab touch-none items-center gap-1.5 rounded-full border-2 text-[max(var(--minst,13px),0.8125rem)] font-bold pointer-coarse:h-10 ${small ? 'w-7 justify-center pointer-coarse:w-10' : 'px-2.5'} ${armed ? 'text-white' : 'bg-side text-blekk'}`}
                style={{ borderColor: INK[id], ...(armed && { backgroundColor: INK[id] }) }}
            >
                {armed ? <Check className="size-3.5" /> : <Plus className="size-3.5" />}
                <span className={small ? 'sr-only' : ''}>
                    {armed ? 'Ferdig' : small ? `Koble ${name} til en knott` : 'Koble til'}
                </span>
            </button>
            {at && (
                <span
                    style={{ left: at.x, top: at.y, backgroundColor: INK[id] }}
                    className="studio-kilde pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-[130%] rounded-full px-3 py-1.5 font-bold whitespace-nowrap text-white shadow-lg"
                >
                    {name}
                </span>
            )}
        </>
    );
}

const TABS: (SourceId | 'e1')[] = ['e1', 'e2', 'e3', 'l1', 'l2', 'l3', 'slag', 'hoyde', 'slump'];
/** På mobil er det ikke plass til plusstegnet ved siden av makroene. Da får de hver sin fane. */
const MOBILE_TABS: typeof TABS = [...TABS, 'm1', 'm2', 'm3', 'm4'];

function MoveBox({ track, patch }: PartProps) {
    const part = { track, patch };
    const layout = useLayoutKind();
    const tab = usePrisme((s) => s.tab);
    const n = Number(tab[1]);
    const env = tab[0] === 'e';
    const lfo = tab[0] === 'l';
    const links = patch.links.filter((l) => l.from === tab);
    const count = (id: string) => patch.links.filter((l) => l.from === id).length;
    const shape = lfo
        ? LFO_SHAPES.findIndex(({ points }) => points.join() === patch.shapes[n - 1].join())
        : -1;
    return (
        <section className="flex min-w-0 flex-col gap-1.5 rounded-rad bg-band p-2">
            <div role="tablist" aria-label="Det som beveger lyden" className="flex flex-wrap gap-1">
                {(layout === 'mobil' ? MOBILE_TABS : TABS).map((id) => (
                    <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={tab === id}
                        onClick={() => setPrismeView({ tab: id, armed: null })}
                        className={`focus-ring flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[max(var(--minst,13px),0.8125rem)] font-bold whitespace-nowrap pointer-coarse:h-10 ${tab === id ? 'bg-blekk text-white' : 'bg-pille text-blekk hover:bg-valgt'}`}
                    >
                        <span
                            className="size-2.5 rounded-full ring-1 ring-white"
                            style={{ backgroundColor: INK[id] }}
                        />
                        {id === 'e1' ? 'Volumkurve' : sourceName(id, patch.macros)}
                        {count(id) > 0 && <span className="tabular-nums">{count(id)}</span>}
                    </button>
                ))}
            </div>
            <div
                className={`grid min-h-32 gap-2 ${layout === 'mobil' ? 'grid-cols-1' : 'grid-cols-[1.35fr_1fr]'}`}
            >
                <div className="flex min-w-0 flex-col gap-1.5">
                    {env && (
                        <>
                            <div className="min-h-24 flex-1">
                                <EnvView trackId={track.id} patch={patch} n={n} />
                            </div>
                            <Knobs>
                                {['a', 'd', 's', 'r'].map((x) => (
                                    <K key={x} {...part} id={`e${n}_${x}`} />
                                ))}
                            </Knobs>
                        </>
                    )}
                    {lfo && (
                        <>
                            <div className="min-h-24 flex-1">
                                <LfoView trackId={track.id} patch={patch} n={n} />
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                                <select
                                    aria-label={`Form på puls ${n}`}
                                    value={shape}
                                    onChange={(e) =>
                                        setShape(
                                            track.id,
                                            n - 1,
                                            LFO_SHAPES[+e.target.value].points
                                        )
                                    }
                                    className={SELECT}
                                >
                                    <option value={-1} disabled>
                                        Egen form
                                    </option>
                                    {LFO_SHAPES.map(({ name }, i) => (
                                        <option key={name} value={i}>
                                            {name}
                                        </option>
                                    ))}
                                </select>
                                <Pick {...part} id={`l${n}_fart`} />
                                <Pick {...part} id={`l${n}_modus`} />
                            </div>
                        </>
                    )}
                    {!env && !lfo && (
                        <p className="m-auto max-w-80 text-center text-blekk">{SOURCE_HELP[tab]}</p>
                    )}
                </div>
                <div className="flex min-w-0 flex-col gap-1">
                    {tab === 'e1' ? (
                        <p className="m-auto max-w-72 text-center text-under text-dempet">
                            {SOURCE_HELP.e1}
                        </p>
                    ) : (
                        <>
                            <div className="flex items-center gap-2">
                                <span className="text-[max(var(--minst,13px),0.8125rem)] font-extrabold text-blekk">
                                    Beveger
                                </span>
                                <Chip {...part} id={tab} />
                            </div>
                            {links.length === 0 && (
                                <p className="text-under text-dempet">
                                    Ingenting ennå. Trykk «Koble til», og så på en knott.
                                </p>
                            )}
                            <ul className="flex flex-col gap-0.5">
                                {links.map(({ to, size }) => (
                                    <LinkRow key={to} {...part} from={tab} to={to} size={size} />
                                ))}
                            </ul>
                        </>
                    )}
                </div>
            </div>
        </section>
    );
}

function LinkRow(props: PartProps & { from: SourceId; to: string; size: number }) {
    const { track, patch, from, to, size } = props;
    const targets = PARAMS.filter((p) => p.moves);
    return (
        <li className="flex items-center gap-2 text-[max(var(--minst,13px),0.8125rem)]">
            <select
                aria-label="Knotten som beveges"
                value={to}
                onChange={(e) => {
                    link(track.id, from, to, null);
                    link(track.id, from, e.target.value, size);
                }}
                className={`${SELECT} w-36 shrink-0`}
            >
                {targets.map(({ id }) => (
                    <option key={id} value={id}>
                        {longName(id, patch.macros)}
                    </option>
                ))}
            </select>
            <input
                type="range"
                aria-label={`Hvor mye ${longName(to, patch.macros)} beveges`}
                min={-1}
                max={1}
                step={0.01}
                value={size}
                onChange={(e) => link(track.id, from, to, Number(e.target.value))}
                className="h-5 min-w-0 flex-1 cursor-pointer pointer-coarse:h-9"
                style={{ accentColor: INK[from] }}
            />
            <span className="w-12 shrink-0 text-right text-dempet tabular-nums">
                {size > 0 ? '+' : ''}
                {Math.round(size * 100)} %
            </span>
            <button
                type="button"
                aria-label={`Koble fra ${longName(to, patch.macros)}`}
                onClick={() => link(track.id, from, to, null)}
                className="focus-ring grid size-7 shrink-0 place-items-center rounded-full text-blekk hover:bg-valgt pointer-coarse:size-10"
            >
                <X className="size-4" />
            </button>
        </li>
    );
}

/** Effektene og måten synthen spiller på. */
function EndBox(part: PartProps) {
    const [tab, setTab] = useState<'fx' | 'spill'>('fx');
    const button = (id: typeof tab, text: string) => (
        <button
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`focus-ring h-7 rounded-full px-3 text-[max(var(--minst,13px),0.8125rem)] font-bold pointer-coarse:h-10 ${tab === id ? 'bg-blekk text-white' : 'bg-pille text-blekk hover:bg-valgt'}`}
        >
            {text}
        </button>
    );
    return (
        <section className="flex min-w-0 flex-col gap-1.5 rounded-rad bg-band p-2">
            <div role="tablist" className="flex items-center gap-1">
                {button('fx', 'Effekter')}
                {button('spill', 'Spill')}
                {tab === 'fx' && (
                    <span className="ml-auto flex gap-1">
                        <Pick {...part} id="x_vrengtype" />
                        <Pick {...part} id="x_ekkotid" />
                    </span>
                )}
            </div>
            {tab === 'fx' ? (
                <div className="grid grid-cols-4 justify-items-center gap-y-1.5">
                    {[
                        'x_vreng',
                        'x_press',
                        'x_kor',
                        'x_ekko',
                        'x_ekkoigjen',
                        'x_rom',
                        'x_romstr',
                        'ut',
                    ].map((id) => (
                        <K key={id} {...part} id={id} />
                    ))}
                </div>
            ) : (
                <>
                    <Pick {...part} id="mono" />
                    <Knobs>
                        {['glid', 'tone', 'volum', 'f_folg'].map((id) => (
                            <K key={id} {...part} id={id} />
                        ))}
                    </Knobs>
                </>
            )}
        </section>
    );
}

function Macros({ track, patch }: PartProps) {
    const [naming, setNaming] = useState<number | null>(null);
    const layout = useLayoutKind();
    return (
        <div className="flex shrink-0 justify-between gap-1.5">
            {[0, 1, 2, 3].map((n) => {
                const id = `m${n + 1}` as SourceId;
                const name = patch.macros[n];
                return (
                    <div key={id} className="relative flex items-end">
                        {naming === n ? (
                            <input
                                autoFocus
                                aria-label={`Navn på makro ${n + 1}`}
                                defaultValue={name}
                                maxLength={20}
                                onBlur={(e) => {
                                    nameMacro(track.id, n, e.target.value.trim());
                                    setNaming(null);
                                }}
                                onKeyDown={(e) => {
                                    e.stopPropagation();
                                    if (e.key === 'Enter') e.currentTarget.blur();
                                }}
                                className="focus-ring absolute -top-0.5 left-0 z-10 h-6 w-24 rounded border border-linje bg-side px-1 text-[max(var(--minst,13px),0.8125rem)]"
                            />
                        ) : null}
                        <div
                            onDoubleClick={(e) =>
                                e.target instanceof HTMLSpanElement && setNaming(n)
                            }
                        >
                            <PrismeKnob
                                id={id}
                                trackId={track.id}
                                patch={patch}
                                rest={madePatch(track).values[id]}
                                label={name || `Makro ${n + 1}`}
                                size={48}
                                curved={Boolean(track.curves[`prisme.${id}`])}
                            />
                        </div>
                        {layout !== 'mobil' && <Chip track={track} patch={patch} id={id} small />}
                    </div>
                );
            })}
        </div>
    );
}

/** Hjelpelinja: hva knotten under pekeren gjør, eller hva eleven kan gjøre nå. */
function Help({ patch }: { patch: PrismePatch }) {
    const at = usePrisme((s) => s.at);
    const armed = usePrisme((s) => s.armed);
    const compact = useLayoutKind() !== 'bred';
    if (armed) {
        return (
            <p
                className="studio-kilde min-w-0 flex-1 truncate rounded-full px-3 py-1 text-under font-bold text-white"
                style={{ backgroundColor: INK[armed] }}
            >
                Trykk på en knott, så beveger {sourceName(armed, patch.macros)} den. Dra opp eller
                ned for å bestemme hvor mye.
            </p>
        );
    }
    return (
        <p className="min-h-7 min-w-0 flex-1 truncate px-3 py-1 text-under text-blekk">
            {at && paramOf(at) ? (
                <>
                    <b className="text-blekk">{longName(at, patch.macros)}:</b> {helpFor(at)}
                </>
            ) : compact ? (
                'Trykk på en knott for å se hva den gjør.'
            ) : (
                'Spill på tastaturet (A til L) eller tangentene. Hold pekeren over en knott for å se hva den gjør.'
            )}
        </p>
    );
}
